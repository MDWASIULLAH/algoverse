/**
 * Trace Streamer - WebSocket-based real-time trace streaming
 */
import { WebSocketServer, WebSocket } from 'ws';
import { EventEmitter } from 'events';
import {
  TraceEvent,
  TraceFrame,
  TraceMetadata,
  SourceLocation,
  TraceStreamingConfig,
} from './types';

export interface TraceStreamClient {
  id: string;
  ws: WebSocket;
  traceId?: string;
  connectedAt: Date;
  lastActivity: Date;
  subscriptions: Set<string>;
  buffer: TraceEvent[];
  authenticated: boolean;
}

export interface StreamMessage {
  type: StreamMessageType;
  traceId?: string;
  payload?: any;
  timestamp: string;
  sequence: number;
}

export type StreamMessageType =
  | 'subscribe'
  | 'unsubscribe'
  | 'trace_event'
  | 'trace_frame'
  | 'trace_metadata'
  | 'trace_complete'
  | 'trace_error'
  | 'heartbeat'
  | 'ack'
  | 'error'
  | 'auth';

export class TraceStreamer extends EventEmitter {
  private wss: WebSocketServer;
  private config: TraceStreamingConfig;
  private clients = new Map<string, TraceStreamClient>();
  private traceBuffers = new Map<string, TraceEvent[]>();
  private frameBuffers = new Map<string, TraceFrame[]>();
  private metadataCache = new Map<string, TraceMetadata>();
  private messageSequence = 0;
  private heartbeatInterval?: NodeJS.Timeout;
  private flushInterval?: NodeJS.Timeout;

  constructor(config: TraceStreamingConfig) {
    super();
    this.config = config;
    this.wss = new WebSocketServer({ port: config.websocketPort });

    this.wss.on('connection', (ws, req) => this.handleConnection(ws, req));
    this.wss.on('error', (err) => this.emit('error', err));

    this.startHeartbeat();
    this.startFlush();
  }

  private handleConnection(ws: WebSocket, req: any): void {
    if (this.clients.size >= this.config.maxConnections) {
      ws.close(1013, 'Max connections reached');
      return;
    }

    const clientId = this.generateClientId();
    const client: TraceStreamClient = {
      id: clientId,
      ws,
      connectedAt: new Date(),
      lastActivity: new Date(),
      subscriptions: new Set(),
      buffer: [],
      authenticated: !this.config.enabled, // If streaming disabled, consider authenticated
    };

    this.clients.set(clientId, client);

    ws.on('message', (data) => this.handleMessage(clientId, data));
    ws.on('close', () => this.handleDisconnect(clientId));
    ws.on('error', (err) => this.emit('clientError', clientId, err));

    // Send welcome message
    this.send(clientId, {
      type: 'ack',
      payload: { clientId, message: 'Connected to AlgoVerse Trace Streamer' },
      timestamp: new Date().toISOString(),
      sequence: this.nextSequence(),
    });
  }

  private handleMessage(clientId: string, data: WebSocket.Data): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    client.lastActivity = new Date();

    try {
      const message = JSON.parse(data.toString()) as StreamMessage;

      switch (message.type) {
        case 'subscribe':
          this.handleSubscribe(clientId, message);
          break;
        case 'unsubscribe':
          this.handleUnsubscribe(clientId, message);
          break;
        case 'heartbeat':
          this.send(clientId, {
            type: 'heartbeat',
            timestamp: new Date().toISOString(),
            sequence: this.nextSequence(),
          });
          break;
        case 'auth':
          this.handleAuth(clientId, message);
          break;
        default:
          this.sendError(clientId, `Unknown message type: ${message.type}`);
      }
    } catch (err) {
      this.sendError(clientId, 'Invalid message format');
    }
  }

  private handleSubscribe(clientId: string, message: StreamMessage): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    const traceId = message.payload?.traceId;
    if (!traceId) {
      this.sendError(clientId, 'traceId required for subscription');
      return;
    }

    client.subscriptions.add(traceId);

    // Send buffered events for this trace
    const bufferedEvents = this.traceBuffers.get(traceId) || [];
    for (const event of bufferedEvents.slice(-100)) {
      this.send(clientId, {
        type: 'trace_event',
        traceId,
        payload: event,
        timestamp: new Date().toISOString(),
        sequence: this.nextSequence(),
      });
    }

    // Send metadata if available
    const metadata = this.metadataCache.get(traceId);
    if (metadata) {
      this.send(clientId, {
        type: 'trace_metadata',
        traceId,
        payload: metadata,
        timestamp: new Date().toISOString(),
        sequence: this.nextSequence(),
      });
    }

    this.send(clientId, {
      type: 'ack',
      payload: { subscribed: traceId },
      timestamp: new Date().toISOString(),
      sequence: this.nextSequence(),
    });
  }

  private handleUnsubscribe(clientId: string, message: StreamMessage): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    const traceId = message.payload?.traceId;
    if (traceId) {
      client.subscriptions.delete(traceId);
    }

    this.send(clientId, {
      type: 'ack',
      payload: { unsubscribed: traceId },
      timestamp: new Date().toISOString(),
      sequence: this.nextSequence(),
    });
  }

  private handleAuth(clientId: string, message: StreamMessage): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    // In production, validate token here
    const token = message.payload?.token;
    if (token) {
      client.authenticated = true;
      this.send(clientId, {
        type: 'ack',
        payload: { authenticated: true },
        timestamp: new Date().toISOString(),
        sequence: this.nextSequence(),
      });
    } else {
      this.sendError(clientId, 'Authentication required');
    }
  }

  private handleDisconnect(clientId: string): void {
    const client = this.clients.get(clientId);
    if (client) {
      this.clients.delete(clientId);
      this.emit('clientDisconnected', clientId);
    }
  }

  // Public API for publishing trace data
  publishEvent(traceId: string, event: TraceEvent): void {
    // Buffer event
    let buffer = this.traceBuffers.get(traceId);
    if (!buffer) {
      buffer = [];
      this.traceBuffers.set(traceId, buffer);
    }
    buffer.push(event);

    // Trim buffer
    if (buffer.length > this.config.bufferSize) {
      buffer.shift();
    }

    // Send to subscribed clients
    this.broadcastToSubscribers(traceId, {
      type: 'trace_event',
      traceId,
      payload: event,
      timestamp: new Date().toISOString(),
      sequence: this.nextSequence(),
    });
  }

  publishFrame(traceId: string, frame: TraceFrame): void {
    let buffer = this.frameBuffers.get(traceId);
    if (!buffer) {
      buffer = [];
      this.frameBuffers.set(traceId, buffer);
    }
    buffer.push(frame);

    if (buffer.length > 1000) {
      buffer.shift();
    }

    this.broadcastToSubscribers(traceId, {
      type: 'trace_frame',
      traceId,
      payload: frame,
      timestamp: new Date().toISOString(),
      sequence: this.nextSequence(),
    });
  }

  publishMetadata(traceId: string, metadata: TraceMetadata): void {
    this.metadataCache.set(traceId, metadata);

    this.broadcastToSubscribers(traceId, {
      type: 'trace_metadata',
      traceId,
      payload: metadata,
      timestamp: new Date().toISOString(),
      sequence: this.nextSequence(),
    });
  }

  publishComplete(traceId: string, summary: TraceSummary): void {
    this.broadcastToSubscribers(traceId, {
      type: 'trace_complete',
      traceId,
      payload: summary,
      timestamp: new Date().toISOString(),
      sequence: this.nextSequence(),
    });

    // Clean up buffers after a delay
    setTimeout(() => {
      this.traceBuffers.delete(traceId);
      this.frameBuffers.delete(traceId);
      this.metadataCache.delete(traceId);
    }, 60000); // Keep for 1 minute after completion
  }

  publishError(traceId: string, error: TraceError): void {
    this.broadcastToSubscribers(traceId, {
      type: 'trace_error',
      traceId,
      payload: error,
      timestamp: new Date().toISOString(),
      sequence: this.nextSequence(),
    });
  }

  private broadcastToSubscribers(traceId: string, message: StreamMessage): void {
    for (const [clientId, client] of this.clients) {
      if (client.subscriptions.has(traceId) && client.ws.readyState === WebSocket.OPEN) {
        this.send(clientId, message);
      }
    }
  }

  private send(clientId: string, message: StreamMessage): void {
    const client = this.clients.get(clientId);
    if (!client || client.ws.readyState !== WebSocket.OPEN) return;

    try {
      client.ws.send(JSON.stringify(message));
    } catch (err) {
      this.emit('sendError', clientId, err);
    }
  }

  private sendError(clientId: string, error: string): void {
    this.send(clientId, {
      type: 'error',
      payload: { message: error },
      timestamp: new Date().toISOString(),
      sequence: this.nextSequence(),
    });
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      const now = Date.now();
      for (const [clientId, client] of this.clients) {
        if (client.ws.readyState !== WebSocket.OPEN) {
          this.handleDisconnect(clientId);
          continue;
        }

        if (now - client.lastActivity.getTime() > 60000) {
          // 60 seconds without activity
          client.ws.close(1008, 'Heartbeat timeout');
          continue;
        }

        this.send(clientId, {
          type: 'heartbeat',
          timestamp: new Date().toISOString(),
          sequence: this.nextSequence(),
        });
      }
    }, 30000); // Every 30 seconds
  }

  private startFlush(): void {
    this.flushInterval = setInterval(() => {
      // Flush any pending buffers
      this.emit('flush');
    }, this.config.flushIntervalMs);
  }

  private nextSequence(): number {
    return ++this.messageSequence;
  }

  private generateClientId(): string {
    return `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  getConnectedClients(): number {
    return this.clients.size;
  }

  getSubscribers(traceId: string): number {
    let count = 0;
    for (const client of this.clients.values()) {
      if (client.subscriptions.has(traceId)) count++;
    }
    return count;
  }

  async shutdown(): Promise<void> {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    if (this.flushInterval) clearInterval(this.flushInterval);

    for (const client of this.clients.values()) {
      client.ws.close(1001, 'Server shutting down');
    }
    this.clients.clear();

    await new Promise<void>((resolve) => {
      this.wss.close(() => resolve());
    });
  }
}

export interface TraceSummary {
  traceId: string;
  totalEvents: number;
  totalFrames: number;
  durationMs: number;
  status: 'completed' | 'failed' | 'cancelled';
  error?: string;
}

export interface TraceError {
  traceId: string;
  code: string;
  message: string;
  frameId?: number;
  timestamp: string;
}
