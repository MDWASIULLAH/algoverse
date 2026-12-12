/**
 * Execution Orchestrator - Main orchestration service
 * Coordinates job queue, worker pool, and trace streaming
 */
import { EventEmitter } from 'events';
import { createClient, RedisClientType } from 'redis';
import {
  Job,
  JobPayload,
  JobResult,
  JobError,
  JobType,
  JobPriority,
  JobStatus,
  TraceConfig,
  ResourceLimits,
  OrchestratorConfig,
  RedisConfig,
  JobQueueConfig,
  WorkerPoolConfig,
  TraceStreamingConfig,
  DefaultConfig,
  Worker,
  WorkerCapabilities,
  QueueStats,
  TraceDocument,
  TraceEvent,
  TraceFrame,
  TraceMetadata,
  TraceSummary,
  TraceError,
} from './types';
import { JobQueue } from './JobQueue';
import { WorkerManager } from './WorkerManager';
import { TraceStreamer } from './TraceStreamer';

export class ExecutionOrchestrator extends EventEmitter {
  private config: OrchestratorConfig;
  private redis: RedisClientType;
  private jobQueue: JobQueue;
  private workerManager: WorkerManager;
  private traceStreamer: TraceStreamer;
  private running = false;
  private jobProcessorInterval?: NodeJS.Timeout;
  private statsInterval?: NodeJS.Timeout;

  constructor(config: Partial<OrchestratorConfig> = {}) {
    super();
    this.config = this.mergeConfig(config);
    this.redis = createClient({ url: this.config.redis.url });
    this.jobQueue = new JobQueue(this.config.redis, this.config.jobQueue);
    this.workerManager = new WorkerManager(this.jobQueue, this.config.workerPool);
    this.traceStreamer = new TraceStreamer(this.config.traceStreaming);

    this.setupEventHandlers();
  }

  private mergeConfig(config: Partial<OrchestratorConfig>): OrchestratorConfig {
    const defaultConfig: OrchestratorConfig = {
      redis: {
        url: 'redis://localhost:6379/0',
        maxRetries: 3,
        retryDelayMs: 1000,
        connectionTimeoutMs: 5000,
        commandTimeoutMs: 10000,
        poolSize: 10,
      },
      jobQueue: {
        maxConcurrentJobs: 100,
        defaultJobTimeoutMs: 30000,
        maxRetries: 3,
        retryDelayMs: 5000,
        priorityLevels: 4,
        deadLetterQueueEnabled: true,
        deadLetterMaxSize: 10000,
      },
      workerPool: {
        minWorkers: 2,
        maxWorkers: 20,
        scaleUpThreshold: 2,
        scaleDownThreshold: 5,
        scaleUpCooldownMs: 30000,
        scaleDownCooldownMs: 60000,
        healthCheckIntervalMs: 10000,
        workerTimeoutMs: 60000,
        gracefulShutdownTimeoutMs: 30000,
      },
      traceStreaming: {
        enabled: true,
        websocketPort: 8081,
        maxConnections: 1000,
        bufferSize: 10000,
        flushIntervalMs: 100,
        compressionEnabled: true,
      },
      defaults: {
        traceConfig: {
          maxSteps: 100000,
          maxTimeMs: 30000,
          maxMemoryBytes: 512 * 1024 * 1024,
          captureMemory: true,
          captureVariables: true,
          captureCallStack: true,
          samplingRate: 1.0,
          visualizeStructures: true,
        },
        resourceLimits: {
          maxMemoryBytes: 1024 * 1024 * 1024,
          maxWallTimeMs: 60000,
          maxCpuTimeMs: 30000,
        },
        languageVersion: {
          python: '3.11',
          javascript: 'ES2023',
          typescript: '5.4',
          cpp: 'C++20',
          java: '17',
          rust: '1.79',
          go: '1.22',
        },
      },
    };

    return this.deepMerge(defaultConfig, config);
  }

  private deepMerge(target: any, source: any): any {
    const result = { ...target };
    for (const key of Object.keys(source)) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.deepMerge(target[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }
    return result;
  }

  private setupEventHandlers(): void {
    this.workerManager.on('jobAssigned', ({ workerId, job }) => {
      this.emit('jobAssigned', { workerId, job });
      this.traceStreamer.publishEvent(job.traceId, {
        type: 'log',
        frameId: 0,
        timestamp: Date.now(),
        wallTime: new Date().toISOString(),
        level: 'info',
        message: `Job assigned to worker ${workerId}`,
      });
    });

    this.workerManager.on('workerRegistered', (worker: Worker) => {
      this.emit('workerRegistered', worker);
    });

    this.workerManager.on('workerUnregistered', (workerId: string) => {
      this.emit('workerUnregistered', workerId);
    });

    this.workerManager.on('workerUnhealthy', (workerId: string) => {
      this.emit('workerUnhealthy', workerId);
    });

    this.workerManager.on('scaledUp', (data) => {
      this.emit('scaledUp', data);
    });

    this.workerManager.on('scaledDown', (data) => {
      this.emit('scaledDown', data);
    });

    this.jobQueue.on('jobCompleted', (job: Job) => {
      this.handleJobComplete(job);
    });

    this.jobQueue.on('jobFailed', (job: Job, error: JobError) => {
      this.handleJobFailed(job, error);
    });
  }

  async start(): Promise<void> {
    if (this.running) return;

    // Connect to Redis
    await this.redis.connect();

    // Connect job queue
    await this.jobQueue.connect();

    // Start worker manager
    await this.workerManager.start();

    // Start job processor
    this.startJobProcessor();

    // Start stats collector
    this.startStatsCollector();

    this.running = true;
    this.emit('started');
  }

  async stop(graceful: boolean = true): Promise<void> {
    if (!this.running) return;

    this.running = false;

    if (this.jobProcessorInterval) {
      clearInterval(this.jobProcessorInterval);
    }
    if (this.statsInterval) {
      clearInterval(this.statsInterval);
    }

    await this.workerManager.stop(graceful);
    await this.jobQueue.disconnect();
    await this.redis.quit();
    await this.traceStreamer.shutdown();

    this.emit('stopped');
  }

  private startJobProcessor(): void {
    this.jobProcessorInterval = setInterval(async () => {
      if (!this.running) return;

      try {
        await this.processPendingJobs();
        await this.jobQueue.requeueStaleJobs();
      } catch (err) {
        this.emit('error', err);
      }
    }, 1000); // Check every second
  }

  private startStatsCollector(): void {
    this.statsInterval = setInterval(async () => {
      const stats = await this.getStats();
      this.emit('stats', stats);
    }, 10000); // Every 10 seconds
  }

  private async processPendingJobs(): Promise<void> {
    const stats = await this.jobQueue.getQueueStats();
    const idleWorkers = this.workerManager.getIdleWorkerCount();

    // The worker manager handles job assignment via heartbeats
    // This is just for monitoring
  }

  private async handleJobComplete(job: Job): Promise<void> {
    if (job.result?.trace) {
      const trace = job.result.trace;
      this.traceStreamer.publishMetadata(job.traceId, trace.metadata);

      for (const event of trace.events) {
        this.traceStreamer.publishEvent(job.traceId, event);
      }

      if (trace.frames) {
        for (const frame of trace.frames) {
          this.traceStreamer.publishFrame(job.traceId, frame);
        }
      }

      this.traceStreamer.publishComplete(job.traceId, {
        traceId: job.traceId,
        totalEvents: trace.events.length,
        totalFrames: trace.frames?.length || 0,
        durationMs: job.result.durationMs,
        status: 'completed',
      });
    }

    await this.jobQueue.recordExecutionTime(job.id, job.result?.durationMs || 0);
    this.emit('jobCompleted', job);
  }

  private async handleJobFailed(job: Job, error: JobError): Promise<void> {
    this.traceStreamer.publishError(job.traceId, {
      traceId: job.traceId,
      code: error.code,
      message: error.message,
      timestamp: new Date().toISOString(),
    });

    this.traceStreamer.publishComplete(job.traceId, {
      traceId: job.traceId,
      totalEvents: 0,
      totalFrames: 0,
      durationMs: 0,
      status: 'failed',
      error: error.message,
    });

    this.emit('jobFailed', { job, error });
  }

  // Public API

  async submitJob(payload: JobPayload, options?: SubmitOptions): Promise<string> {
    const traceId = crypto.randomUUID();
    const jobId = crypto.randomUUID();

    const job: Omit<Job, 'id' | 'createdAt' | 'updatedAt' | 'retries'> = {
      traceId,
      type: options?.type || 'trace',
      priority: options?.priority || 'normal',
      status: 'pending',
      payload: {
        ...payload,
        traceConfig: payload.traceConfig || this.config.defaults.traceConfig,
        resourceLimits: payload.resourceLimits || this.config.defaults.resourceLimits,
      },
      maxRetries: options?.maxRetries || this.config.jobQueue.maxRetries,
      tags: options?.tags,
      metadata: options?.metadata,
    };

    await this.jobQueue.enqueue(job);
    return traceId;
  }

  async submitExecution(
    code: string,
    language: string,
    input?: unknown,
    options?: SubmitOptions
  ): Promise<string> {
    return this.submitJob(
      {
        code,
        language,
        input,
        algorithmName: options?.algorithmName,
        algorithmCategory: options?.algorithmCategory,
        trace: options?.trace ?? true,
        traceConfig: options?.traceConfig,
        resourceLimits: options?.resourceLimits,
      },
      options
    );
  }

  async getJobResult(traceId: string): Promise<JobResult | null> {
    // Check Redis for completed job
    const data = await this.redis.get(`algoverse:traces:${traceId}`);
    if (data) {
      return JSON.parse(data) as JobResult;
    }
    return null;
  }

  async getJobStatus(traceId: string): Promise<JobStatus | null> {
    // Find job by traceId
    // This would require a reverse index in production
    return null;
  }

  async cancelJob(traceId: string): Promise<boolean> {
    // Would need traceId -> jobId mapping
    return false;
  }

  async getQueueStats(): Promise<QueueStats> {
    return this.jobQueue.getQueueStats();
  }

  async getWorkerStats() {
    return this.workerManager.getStats();
  }

  async getStats() {
    const [queueStats, workerStats] = await Promise.all([
      this.getQueueStats(),
      this.getWorkerStats(),
    ]);

    return {
      queue: queueStats,
      workers: workerStats,
      traceStreaming: {
        connectedClients: this.traceStreamer.getConnectedClients(),
        activeTraces: this.traceStreamer.getSubscribers(''), // Would need to track per trace
      },
      timestamp: new Date().toISOString(),
    };
  }

  // Trace streaming access
  getTraceStreamer(): TraceStreamer {
    return this.traceStreamer;
  }

  // Worker management
  async registerWorker(capabilities: WorkerCapabilities, metadata?: Record<string, unknown>): Promise<Worker> {
    return this.workerManager.registerWorker({
      name: `worker-${Date.now()}`,
      capabilities,
      metadata,
    });
  }

  async workerHeartbeat(workerId: string, status?: any): Promise<void> {
    await this.workerManager.heartbeat(workerId, status);
  }

  async workerJobComplete(workerId: string, jobId: string, success: boolean, durationMs: number): Promise<void> {
    await this.workerManager.reportJobComplete(workerId, jobId, success, durationMs);
  }

  isRunning(): boolean {
    return this.running;
  }

  getConfig(): OrchestratorConfig {
    return this.config;
  }
}

export interface SubmitOptions {
  type?: JobType;
  priority?: JobPriority;
  maxRetries?: number;
  tags?: string[];
  metadata?: Record<string, unknown>;
  algorithmName?: string;
  algorithmCategory?: string;
  trace?: boolean;
  traceConfig?: TraceConfig;
  resourceLimits?: ResourceLimits;
}

// Factory function for easy instantiation
export async function createOrchestrator(config?: Partial<OrchestratorConfig>): Promise<ExecutionOrchestrator> {
  const orchestrator = new ExecutionOrchestrator(config);
  await orchestrator.start();
  return orchestrator;
}
