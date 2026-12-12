/**
 * Execution Orchestrator - Main Entry Point
 * Starts the orchestration service with HTTP and WebSocket servers
 */
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { parse } from "url";
import { ExecutionOrchestrator } from "./ExecutionOrchestrator";
import { OrchestratorConfig } from "./types";

interface ServerConfig {
  port: number;
  host: string;
  orchestrator: Partial<OrchestratorConfig>;
}

const config: ServerConfig = {
  port: parseInt(process.env.PORT || "8080", 10),
  host: process.env.HOST || "0.0.0.0",
  orchestrator: {
    redis: {
      url: process.env.REDIS_URL || "redis://localhost:6379/0",
    },
    traceStreaming: {
      enabled: true,
      websocketPort: parseInt(process.env.WS_PORT || "8081", 10),
    },
  },
};

async function startServer(): Promise<void> {
  console.log("Starting AlgoVerse Execution Orchestrator...");

  // Create orchestrator
  const orchestrator = new ExecutionOrchestrator(config.orchestrator);
  await orchestrator.start();

  // Create HTTP server
  const server = createServer(async (req, res) => {
    // Enable CORS
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    const parsedUrl = parse(req.url || "", true);
    const path = parsedUrl.pathname || "/";

    try {
      if (path === "/health") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: "ok", timestamp: new Date().toISOString() }));
        return;
      }

      if (path === "/api/v1/jobs" && req.method === "POST") {
        let body = "";
        for await (const chunk of req) {
          body += chunk;
        }
        const jobData = JSON.parse(body);

        const traceId = await orchestrator.submitJob({
          code: jobData.code,
          language: jobData.language,
          input: jobData.input,
          traceConfig: jobData.traceConfig,
          resourceLimits: jobData.resourceLimits,
        });

        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ traceId, jobId: traceId }));
        return;
      }

      if (path.startsWith("/api/v1/traces/") && req.method === "GET") {
        const traceId = path.split("/").pop();
        if (traceId) {
          const result = await orchestrator.getJobResult(traceId);
          if (result) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify(result));
          } else {
            res.writeHead(404, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Trace not found" }));
          }
          return;
        }
      }

      if (path.startsWith("/api/v1/jobs/") && path.endsWith("/cancel") && req.method === "POST") {
        const traceId = path.split("/")[3];
        const cancelled = await orchestrator.cancelJob(traceId);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ cancelled }));
        return;
      }

      if (path === "/api/v1/stats" && req.method === "GET") {
        const stats = await orchestrator.getStats();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(stats));
        return;
      }

      if (path === "/api/v1/workers" && req.method === "POST") {
        let body = "";
        for await (const chunk of req) {
          body += chunk;
        }
        const workerData = JSON.parse(body);
        const worker = await orchestrator.registerWorker(workerData.capabilities, workerData.metadata);
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(worker));
        return;
      }

      if (path.startsWith("/api/v1/workers/") && req.method === "POST") {
        // Worker heartbeat
        const workerId = path.split("/")[3];
        let body = "";
        for await (const chunk of req) {
          body += chunk;
        }
        await orchestrator.workerHeartbeat(workerId, JSON.parse(body));
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
        return;
      }

      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Not found" }));
    } catch (err) {
      console.error("Request error:", err);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Internal server error" }));
    }
  });

  // Create WebSocket server for trace streaming
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws: WebSocket, req) => {
    const parsedUrl = parse(req.url || "", true);
    const traceId = parsedUrl.query.traceId as string;

    if (!traceId) {
      ws.close(4000, "traceId required");
      return;
    }

    // Subscribe to trace events
    const traceStreamer = orchestrator.getTraceStreamer();
    // The traceStreamer handles its own WebSocket connections on a different port
    // This is for direct orchestrator WebSocket connections

    ws.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === "subscribe" && message.traceId) {
          // Handle subscription
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    });

    ws.on("close", () => {
      // Handle disconnect
    });
  });

  server.listen(config.port, config.host, () => {
    console.log(`Execution Orchestrator HTTP server listening on ${config.host}:${config.port}`);
    console.log(`Trace Streaming WebSocket server available on ws://${config.host}:${config.orchestrator.traceStreaming?.websocketPort}/ws`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}, shutting down...`);
    server.close();
    await orchestrator.stop(true);
    process.exit(0);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

// Start the server
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
