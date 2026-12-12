/**
 * Worker Manager - Manages worker lifecycle, scaling, and health
 */
import { EventEmitter } from 'events';
import {
  Worker,
  WorkerStatus,
  WorkerCapabilities,
  WorkerRegistration,
  WorkerPoolConfig,
  Job,
  JobType,
  ResourceLimits,
} from './types';
import { JobQueue } from './JobQueue';

export interface WorkerProcess {
  worker: Worker;
  process?: ChildProcess;
  lastHeartbeat: number;
  currentJob?: Job;
  jobsProcessed: number;
  errors: number;
}

export interface ChildProcess {
  pid: number;
  kill: (signal?: string) => void;
  on: (event: string, listener: (...args: any[]) => void) => void;
}

export class WorkerManager extends EventEmitter {
  private jobQueue: JobQueue;
  private config: WorkerPoolConfig;
  private workers = new Map<string, WorkerProcess>();
  private workerCounter = 0;
  private scalingInterval?: NodeJS.Timeout;
  private healthCheckInterval?: NodeJS.Timeout;
  private running = false;

  constructor(jobQueue: JobQueue, config: WorkerPoolConfig) {
    super();
    this.jobQueue = jobQueue;
    this.config = config;
  }

  async start(): Promise<void> {
    if (this.running) return;
    this.running = true;

    // Start minimum workers
    for (let i = 0; i < this.config.minWorkers; i++) {
      await this.spawnWorker();
    }

    // Start scaling loop
    this.scalingInterval = setInterval(
      () => this.checkScaling(),
      Math.min(this.config.scaleUpCooldownMs, this.config.scaleDownCooldownMs)
    );

    // Start health check loop
    this.healthCheckInterval = setInterval(
      () => this.checkHealth(),
      this.config.healthCheckIntervalMs
    );

    this.emit('started');
  }

  async stop(graceful: boolean = true, timeoutMs?: number): Promise<void> {
    if (!this.running) return;
    this.running = false;

    if (this.scalingInterval) {
      clearInterval(this.scalingInterval);
    }
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    const shutdownTimeout = timeoutMs || this.config.gracefulShutdownTimeoutMs;
    const startTime = Date.now();

    // Mark all workers as shutting down
    for (const [id, wp] of this.workers) {
      wp.worker.status = 'shutting_down';
    }

    if (graceful) {
      // Wait for workers to finish current jobs
      while (this.workers.size > 0) {
        if (Date.now() - startTime > shutdownTimeout) {
          break;
        }
        const allIdle = Array.from(this.workers.values()).every(
          (wp) => wp.worker.status !== 'busy'
        );
        if (allIdle) break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }

    // Force terminate remaining workers
    for (const [id, wp] of this.workers) {
      if (wp.process) {
        try {
          wp.process.kill('SIGTERM');
        } catch {
          // Ignore
        }
      }
      this.workers.delete(id);
    }

    this.emit('stopped');
  }

  async registerWorker(registration: WorkerRegistration): Promise<Worker> {
    this.workerCounter++;
    const workerId = `worker-${this.workerCounter}-${Date.now()}`;

    const worker: Worker = {
      id: workerId,
      name: registration.name,
      status: 'idle',
      capabilities: registration.capabilities,
      startedAt: new Date().toISOString(),
      lastHeartbeat: new Date().toISOString(),
      jobsCompleted: 0,
      jobsFailed: 0,
      averageJobDurationMs: 0,
      metadata: registration.metadata,
    };

    const wp: WorkerProcess = {
      worker,
      lastHeartbeat: Date.now(),
      jobsProcessed: 0,
      errors: 0,
    };

    this.workers.set(workerId, wp);
    this.emit('workerRegistered', worker);

    // Try to assign a job immediately
    this.tryAssignJob(workerId);

    return worker;
  }

  async unregisterWorker(workerId: string): Promise<boolean> {
    const wp = this.workers.get(workerId);
    if (!wp) return false;

    // If worker has a job, requeue it
    if (wp.currentJob) {
      await this.jobQueue.fail(wp.currentJob.id, {
        code: 'WORKER_UNAVAILABLE',
        message: 'Worker unregistered during job execution',
        retryable: true,
      });
    }

    this.workers.delete(workerId);
    this.emit('workerUnregistered', workerId);
    return true;
  }

  async heartbeat(workerId: string, status?: WorkerStatus): Promise<void> {
    const wp = this.workers.get(workerId);
    if (!wp) return;

    wp.lastHeartbeat = Date.now();
    wp.worker.lastHeartbeat = new Date().toISOString();

    if (status) {
      wp.worker.status = status;
    }
  }

  async reportJobComplete(workerId: string, jobId: string, success: boolean, durationMs: number): Promise<void> {
    const wp = this.workers.get(workerId);
    if (!wp) return;

    wp.currentJob = undefined;
    wp.jobsProcessed++;
    wp.worker.jobsCompleted++;

    if (success) {
      wp.worker.jobsCompleted++;
    } else {
      wp.worker.jobsFailed++;
      wp.errors++;
    }

    // Update average duration
    const total = wp.worker.jobsCompleted + wp.worker.jobsFailed;
    wp.worker.averageJobDurationMs =
      (wp.worker.averageJobDurationMs * (total - 1) + durationMs) / total;

    wp.worker.status = 'idle';
    wp.worker.lastHeartbeat = new Date().toISOString();

    // Try to assign next job
    this.tryAssignJob(workerId);
  }

  getWorker(workerId: string): Worker | undefined {
    return this.workers.get(workerId)?.worker;
  }

  getAllWorkers(): Worker[] {
    return Array.from(this.workers.values()).map((wp) => wp.worker);
  }

  getIdleWorkers(): Worker[] {
    return Array.from(this.workers.values())
      .filter((wp) => wp.worker.status === 'idle')
      .map((wp) => wp.worker);
  }

  getBusyWorkers(): Worker[] {
    return Array.from(this.workers.values())
      .filter((wp) => wp.worker.status === 'busy')
      .map((wp) => wp.worker);
  }

  getWorkerCount(): number {
    return this.workers.size;
  }

  getIdleWorkerCount(): number {
    return this.getIdleWorkers().length;
  }

  private async tryAssignJob(workerId: string): Promise<void> {
    const wp = this.workers.get(workerId);
    if (!wp || wp.worker.status !== 'idle') return;

    const job = await this.jobQueue.dequeue(workerId);
    if (!job) return;

    // Check if worker can handle this job
    if (!this.canWorkerHandleJob(wp.worker, job)) {
      // Requeue for another worker
      await this.jobQueue.fail(job.id, {
        code: 'WORKER_INCOMPATIBLE',
        message: 'Worker cannot handle this job type',
        retryable: true,
      });
      return;
    }

    wp.currentJob = job;
    wp.worker.status = 'busy';
    wp.worker.currentJobId = job.id;
    wp.worker.lastHeartbeat = new Date().toISOString();

    this.emit('jobAssigned', { workerId, job });
  }

  private canWorkerHandleJob(worker: Worker, job: Job): boolean {
    // Check language support
    if (!worker.capabilities.languages.includes(job.payload.language)) {
      return false;
    }

    // Check job type support
    if (!worker.capabilities.supportedJobTypes.includes(job.type)) {
      return false;
    }

    // Check resource limits
    if (job.payload.resourceLimits) {
      const limits = job.payload.resourceLimits;
      const workerLimits = worker.capabilities.resourceLimits;

      if (limits.maxMemoryBytes && workerLimits.maxMemoryBytes) {
        if (limits.maxMemoryBytes > workerLimits.maxMemoryBytes) {
          return false;
        }
      }

      if (limits.maxWallTimeMs && workerLimits.maxWallTimeMs) {
        if (limits.maxWallTimeMs > workerLimits.maxWallTimeMs) {
          return false;
        }
      }
    }

    return true;
  }

  private async checkScaling(): Promise<void> {
    if (!this.running) return;

    const idleCount = this.getIdleWorkerCount();
    const totalCount = this.workers.size;
    const queueStats = await this.jobQueue.getQueueStats();

    // Scale up
    if (
      idleCount < this.config.scaleUpThreshold &&
      totalCount < this.config.maxWorkers &&
      queueStats.queued > idleCount
    ) {
      await this.spawnWorker();
      this.emit('scaledUp', { totalWorkers: this.workers.size });
    }

    // Scale down
    if (
      idleCount > this.config.scaleDownThreshold &&
      totalCount > this.config.minWorkers &&
      queueStats.queued === 0
    ) {
      const idleWorkers = this.getIdleWorkers();
      if (idleWorkers.length > this.config.scaleDownThreshold) {
        const workerToRemove = idleWorkers[0];
        await this.unregisterWorker(workerToRemove.id);
        this.emit('scaledDown', { totalWorkers: this.workers.size });
      }
    }
  }

  private async checkHealth(): Promise<void> {
    const now = Date.now();
    const timeout = this.config.workerTimeoutMs;

    for (const [workerId, wp] of this.workers) {
      if (now - wp.lastHeartbeat > timeout) {
        this.emit('workerUnhealthy', workerId);

        // Requeue current job if any
        if (wp.currentJob) {
          await this.jobQueue.fail(wp.currentJob.id, {
            code: 'WORKER_TIMEOUT',
            message: 'Worker heartbeat timeout',
            retryable: true,
          });
        }

        // Mark as unhealthy
        wp.worker.status = 'unhealthy';

        // Remove worker
        this.workers.delete(workerId);
        this.emit('workerRemoved', workerId);
      }
    }
  }

  private async spawnWorker(): Promise<Worker> {
    // In a real implementation, this would spawn a child process
    // For now, we create a worker that will be managed externally
    return this.registerWorker({
      name: `worker-${this.workerCounter + 1}`,
      capabilities: {
        languages: ['python', 'javascript', 'typescript'],
        maxConcurrentJobs: 1,
        supportedJobTypes: ['execute', 'trace', 'compile', 'analyze'],
        resourceLimits: {
          maxMemoryBytes: 1024 * 1024 * 1024,
          maxWallTimeMs: 60000,
          maxCpuTimeMs: 30000,
        },
        features: ['tracing', 'debugging', 'visualization'],
      },
    });
  }

  getStats(): WorkerPoolStats {
    const workers = Array.from(this.workers.values());
    return {
      totalWorkers: workers.length,
      idleWorkers: workers.filter((w) => w.worker.status === 'idle').length,
      busyWorkers: workers.filter((w) => w.worker.status === 'busy').length,
      unhealthyWorkers: workers.filter((w) => w.worker.status === 'unhealthy').length,
      totalJobsProcessed: workers.reduce((sum, w) => sum + w.jobsProcessed, 0),
      totalErrors: workers.reduce((sum, w) => sum + w.errors, 0),
      averageJobsPerWorker:
        workers.length > 0
          ? workers.reduce((sum, w) => sum + w.jobsProcessed, 0) / workers.length
          : 0,
    };
  }
}

export interface WorkerPoolStats {
  totalWorkers: number;
  idleWorkers: number;
  busyWorkers: number;
  unhealthyWorkers: number;
  totalJobsProcessed: number;
  totalErrors: number;
  averageJobsPerWorker: number;
}
