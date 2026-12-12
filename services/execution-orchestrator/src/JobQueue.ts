/**
 * Job Queue - Redis-based job queue with BullMQ
 * Handles job scheduling, prioritization, and persistence
 */
import { createClient, RedisClientType } from 'redis';
import {
  Job,
  JobStatus,
  JobType,
  JobPriority,
  JobPayload,
  JobResult,
  JobError,
  QueueStats,
  JobQueueConfig,
  RedisConfig,
} from './types';

export interface QueuedJob extends Job {
  score: number; // For priority queue ordering
}

export class JobQueue {
  private redis: RedisClientType;
  private config: JobQueueConfig;
  private redisConfig: RedisConfig;
  private connected = false;

  private readonly QUEUE_KEY = 'algoverse:jobs:queue';
  private readonly PROCESSING_KEY = 'algoverse:jobs:processing';
  private readonly COMPLETED_KEY = 'algoverse:jobs:completed';
  private readonly FAILED_KEY = 'algoverse:jobs:failed';
  private readonly DEAD_LETTER_KEY = 'algoverse:jobs:dead-letter';
  private readonly JOB_PREFIX = 'algoverse:job:';
  private readonly STATS_KEY = 'algoverse:jobs:stats';

  constructor(redisConfig: RedisConfig, config: JobQueueConfig) {
    this.redisConfig = redisConfig;
    this.config = config;
    this.redis = createClient({
      url: redisConfig.url,
      socket: {
        connectTimeout: redisConfig.connectionTimeoutMs,
        commandTimeout: redisConfig.commandTimeoutMs,
      },
      retryStrategy: (times) => {
        if (times > redisConfig.maxRetries) {
          return new Error('Max retries exceeded');
        }
        return Math.min(times * redisConfig.retryDelayMs, 5000);
      },
    });

    this.redis.on('error', (err) => {
      console.error('Redis connection error:', err);
      this.connected = false;
    });

    this.redis.on('connect', () => {
      this.connected = true;
    });

    this.redis.on('ready', () => {
      this.connected = true;
    });
  }

  async connect(): Promise<void> {
    if (!this.connected) {
      await this.redis.connect();
      this.connected = true;
      await this._initLuaScripts();
    }
  }

  async disconnect(): Promise<void> {
    if (this.connected) {
      await this.redis.quit();
      this.connected = false;
    }
  }

  private async _initLuaScripts(): Promise<void> {
    // Atomic job claim script
    await this.redis.scriptLoad(`
      local job = redis.call('ZPOPMIN', KEYS[1], 1)
      if #job > 0 then
        local jobData = job[2]
        redis.call('HSET', KEYS[2], jobData, '1')
        redis.call('EXPIRE', KEYS[2], 3600)
        return jobData
      end
      return nil
    `);

    // Atomic job requeue script
    await this.redis.scriptLoad(`
      local jobData = ARGV[1]
      redis.call('ZREM', KEYS[2], jobData)
      redis.call('ZADD', KEYS[1], ARGV[2], jobData)
      return 1
    `);
  }

  async enqueue(job: Omit<Job, 'id' | 'createdAt' | 'updatedAt' | 'retries'>): Promise<string> {
    const jobId = crypto.randomUUID();
    const now = new Date().toISOString();

    const fullJob: Job = {
      ...job,
      id: jobId,
      createdAt: now,
      updatedAt: now,
      retries: 0,
      status: 'queued',
    };

    const score = this._calculateScore(job.priority, job.createdAt);

    const multi = this.redis.multi();
    multi.zAdd(this.QUEUE_KEY, { score, value: JSON.stringify(fullJob) });
    multi.hSet(`${this.JOB_PREFIX}${jobId}`, {
      data: JSON.stringify(fullJob),
      status: 'queued',
    });
    multi.expire(`${this.JOB_PREFIX}${jobId}`, 86400); // 24 hours
    await multi.exec();

    await this._incrementStat('queued');
    return jobId;
  }

  async dequeue(workerId: string): Promise<Job | null> {
    const claimed = await this.redis.zPopMin(this.QUEUE_KEY, 1);
    if (!claimed || claimed.length === 0) {
      return null;
    }

    const jobData = JSON.parse(claimed[0].value) as Job;
    jobData.status = 'assigned';
    jobData.assignedWorkerId = workerId;
    jobData.startedAt = new Date().toISOString();
    jobData.updatedAt = new Date().toISOString();

    const multi = this.redis.multi();
    multi.hSet(this.PROCESSING_KEY, jobData.id, JSON.stringify(jobData));
    multi.hSet(`${this.JOB_PREFIX}${jobData.id}`, {
      data: JSON.stringify(jobData),
      status: 'assigned',
      workerId,
    });
    await multi.exec();

    await this._decrementStat('queued');
    await this._incrementStat('running');

    return jobData;
  }

  async complete(jobId: string, result: JobResult): Promise<void> {
    const job = await this.getJob(jobId);
    if (!job) return;

    job.status = 'completed';
    job.completedAt = new Date().toISOString();
    job.updatedAt = new Date().toISOString();
    job.result = result;

    const multi = this.redis.multi();
    multi.hDel(this.PROCESSING_KEY, jobId);
    multi.zAdd(this.COMPLETED_KEY, { score: Date.now(), value: jobId });
    multi.hSet(`${this.JOB_PREFIX}${jobId}`, {
      data: JSON.stringify(job),
      status: 'completed',
    });
    multi.expire(`${this.JOB_PREFIX}${jobId}`, 604800); // 7 days
    await multi.exec();

    await this._decrementStat('running');
    await this._incrementStat('completed');
  }

  async fail(jobId: string, error: JobError, retry: boolean = true): Promise<void> {
    const job = await this.getJob(jobId);
    if (!job) return;

    if (retry && job.retries < job.maxRetries) {
      job.retries++;
      job.status = 'queued';
      job.updatedAt = new Date().toISOString();
      job.error = error;

      const score = this._calculateScore(job.priority, job.createdAt, job.retries);

      const multi = this.redis.multi();
      multi.hDel(this.PROCESSING_KEY, jobId);
      multi.zAdd(this.QUEUE_KEY, { score, value: JSON.stringify(job) });
      multi.hSet(`${this.JOB_PREFIX}${jobId}`, {
        data: JSON.stringify(job),
        status: 'queued',
      });
      await multi.exec();

      await this._decrementStat('running');
      await this._incrementStat('queued');
    } else {
      job.status = 'failed';
      job.completedAt = new Date().toISOString();
      job.updatedAt = new Date().toISOString();
      job.error = error;

      const multi = this.redis.multi();
      multi.hDel(this.PROCESSING_KEY, jobId);
      if (this.config.deadLetterQueueEnabled && job.retries >= job.maxRetries) {
        multi.zAdd(this.DEAD_LETTER_KEY, { score: Date.now(), value: jobId });
      } else {
        multi.zAdd(this.FAILED_KEY, { score: Date.now(), value: jobId });
      }
      multi.hSet(`${this.JOB_PREFIX}${jobId}`, {
        data: JSON.stringify(job),
        status: 'failed',
      });
      multi.expire(`${this.JOB_PREFIX}${jobId}`, 604800);
      await multi.exec();

      await this._decrementStat('running');
      await this._incrementStat('failed');
    }
  }

  async cancel(jobId: string): Promise<boolean> {
    const job = await this.getJob(jobId);
    if (!job) return false;

    if (job.status === 'queued') {
      await this.redis.zRem(this.QUEUE_KEY, JSON.stringify(job));
    } else if (job.status === 'assigned' || job.status === 'running') {
      await this.redis.hDel(this.PROCESSING_KEY, jobId);
    } else {
      return false;
    }

    job.status = 'cancelled';
    job.completedAt = new Date().toISOString();
    job.updatedAt = new Date().toISOString();

    await this.redis.hSet(`${this.JOB_PREFIX}${jobId}`, {
      data: JSON.stringify(job),
      status: 'cancelled',
    });

    await this._decrementStat(job.status === 'queued' ? 'queued' : 'running');
    await this._incrementStat('cancelled');

    return true;
  }

  async getJob(jobId: string): Promise<Job | null> {
    const data = await this.redis.hGet(`${this.JOB_PREFIX}${jobId}`, 'data');
    if (!data) return null;
    return JSON.parse(data) as Job;
  }

  async getJobStatus(jobId: string): Promise<JobStatus | null> {
    const status = await this.redis.hGet(`${this.JOB_PREFIX}${jobId}`, 'status');
    return status as JobStatus | null;
  }

  async updateJobProgress(jobId: string, progress: Partial<Job>): Promise<void> {
    const job = await this.getJob(jobId);
    if (!job) return;

    Object.assign(job, progress, { updatedAt: new Date().toISOString() });
    await this.redis.hSet(`${this.JOB_PREFIX}${jobId}`, 'data', JSON.stringify(job));
  }

  async getQueueStats(): Promise<QueueStats> {
    const [
      pending,
      queued,
      running,
      completed,
      failed,
      cancelled,
    ] = await Promise.all([
      this.redis.zCard(this.QUEUE_KEY),
      this.redis.zCard(this.QUEUE_KEY), // pending = queued in our model
      this.redis.hLen(this.PROCESSING_KEY),
      this.redis.zCard(this.COMPLETED_KEY),
      this.redis.zCard(this.FAILED_KEY),
      this.redis.zCard(this.DEAD_LETTER_KEY),
    ]);

    const statsData = await this.redis.hGetAll(this.STATS_KEY);
    const totalWaitTime = parseInt(statsData.totalWaitTimeMs || '0', 10);
    const totalExecutionTime = parseInt(statsData.totalExecutionTimeMs || '0', 10);
    const jobsCompleted = parseInt(statsData.jobsCompleted || '0', 10);

    return {
      pending,
      queued,
      running,
      completed,
      failed,
      cancelled,
      averageWaitTimeMs: jobsCompleted > 0 ? totalWaitTime / jobsCompleted : 0,
      averageExecutionTimeMs: jobsCompleted > 0 ? totalExecutionTime / jobsCompleted : 0,
      throughputPerMinute: 0, // Would need time-windowed calculation
    };
  }

  async getJobsByStatus(status: JobStatus, limit: number = 100, offset: number = 0): Promise<Job[]> {
    let key: string;
    switch (status) {
      case 'queued':
      case 'pending':
        key = this.QUEUE_KEY;
        break;
      case 'assigned':
      case 'running':
        key = this.PROCESSING_KEY;
        break;
      case 'completed':
        key = this.COMPLETED_KEY;
        break;
      case 'failed':
        key = this.FAILED_KEY;
        break;
      case 'cancelled':
        return []; // Not stored in sorted set
      default:
        return [];
    }

    if (key === this.PROCESSING_KEY) {
      const jobs = await this.redis.hGetAll(key);
      return Object.values(jobs).map((j) => JSON.parse(j) as Job).slice(offset, offset + limit);
    }

    const jobIds = await this.redis.zRange(key, offset, offset + limit - 1);
    const jobs: Job[] = [];
    for (const jobId of jobIds) {
      const job = await this.getJob(jobId);
      if (job) jobs.push(job);
    }
    return jobs;
  }

  async requeueStaleJobs(maxAgeMs: number = 300000): Promise<number> {
    const processing = await this.redis.hGetAll(this.PROCESSING_KEY);
    let requeued = 0;
    const now = Date.now();

    for (const [jobId, jobData] of Object.entries(processing)) {
      const job = JSON.parse(jobData) as Job;
      const startedAt = new Date(job.startedAt || job.createdAt).getTime();
      if (now - startedAt > maxAgeMs) {
        job.status = 'queued';
        job.assignedWorkerId = undefined;
        job.startedAt = undefined;
        job.updatedAt = new Date().toISOString();

        const score = this._calculateScore(job.priority, job.createdAt, job.retries);

        const multi = this.redis.multi();
        multi.hDel(this.PROCESSING_KEY, jobId);
        multi.zAdd(this.QUEUE_KEY, { score, value: JSON.stringify(job) });
        multi.hSet(`${this.JOB_PREFIX}${jobId}`, {
          data: JSON.stringify(job),
          status: 'queued',
        });
        await multi.exec();

        requeued++;
      }
    }

    if (requeued > 0) {
      await this._decrementStat('running', requeued);
      await this._incrementStat('queued', requeued);
    }

    return requeued;
  }

  private _calculateScore(priority: JobPriority, createdAt: string, retries: number = 0): number {
    const priorityWeight = { critical: 10000, high: 1000, normal: 100, low: 10 }[priority];
    const timeWeight = Date.now() - new Date(createdAt).getTime();
    const retryPenalty = retries * 1000;
    return priorityWeight * 1000000 - timeWeight - retryPenalty;
  }

  private async _incrementStat(key: string, count: number = 1): Promise<void> {
    await this.redis.hIncrBy(this.STATS_KEY, key, count);
    if (key === 'completed') {
      await this.redis.hIncrBy(this.STATS_KEY, 'jobsCompleted', count);
    }
  }

  private async _decrementStat(key: string, count: number = 1): Promise<void> {
    await this.redis.hIncrBy(this.STATS_KEY, key, -count);
  }

  async recordExecutionTime(jobId: string, durationMs: number): Promise<void> {
    await this.redis.hIncrBy(this.STATS_KEY, 'totalExecutionTimeMs', durationMs);
    const job = await this.getJob(jobId);
    if (job && job.startedAt) {
      const waitTime = new Date(job.startedAt).getTime() - new Date(job.createdAt).getTime();
      await this.redis.hIncrBy(this.STATS_KEY, 'totalWaitTimeMs', waitTime);
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.redis.ping();
      return true;
    } catch {
      return false;
    }
  }
}
