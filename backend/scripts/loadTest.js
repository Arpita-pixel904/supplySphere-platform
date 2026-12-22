import http from 'node:http';
import app from '../src/app.js';
import { memoryStore } from '../src/store/memoryStore.js';
import { resetTelemetry } from '../src/observability/telemetry.js';

const CONCURRENCY = Number(process.env.LOAD_CONCURRENCY || 20);
const TOTAL_REQUESTS = Number(process.env.LOAD_TOTAL_REQUESTS || 200);

function sendGet(port, path) {
  return new Promise((resolve, reject) => {
    const start = process.hrtime.bigint();
    const req = http.request(
      { hostname: '127.0.0.1', port, path, method: 'GET' },
      (res) => {
        res.on('data', () => {});
        res.on('end', () => {
          const ms = Number(process.hrtime.bigint() - start) / 1_000_000;
          resolve({ status: res.statusCode, ms });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  memoryStore.reset();
  resetTelemetry();

  const server = app.listen(0);
  const { port } = server.address();
  const paths = ['/health', '/api/v1/sellers', '/api/v1/catalog', '/api/v1/analytics/mrp-summary'];
  const latencies = [];
  let failures = 0;
  let nextIndex = 0;

  const wallStart = process.hrtime.bigint();

  async function worker() {
    while (nextIndex < TOTAL_REQUESTS) {
      const idx = nextIndex++;
      const path = paths[idx % paths.length];
      const result = await sendGet(port, path);
      latencies.push(result.ms);
      if (result.status !== 200) failures += 1;
    }
  }

  try {
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    const totalMs = Number(process.hrtime.bigint() - wallStart) / 1_000_000;
    latencies.sort((a, b) => a - b);

    const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;
    const avg = latencies.reduce((sum, v) => sum + v, 0) / (latencies.length || 1);
    const rps = (TOTAL_REQUESTS / totalMs) * 1000;

    console.log(
      JSON.stringify(
        {
          assessment: 13,
          totalRequests: TOTAL_REQUESTS,
          concurrency: CONCURRENCY,
          failures,
          durationMs: Math.round(totalMs * 100) / 100,
          rps: Math.round(rps * 100) / 100,
          avgLatencyMs: Math.round(avg * 100) / 100,
          p95LatencyMs: Math.round(p95 * 100) / 100
        },
        null,
        2
      )
    );

    if (failures > 0) {
      process.exitCode = 1;
    }
  } finally {
    server.close();
  }
}

run();