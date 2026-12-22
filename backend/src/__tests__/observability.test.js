import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../app.js';
import { memoryStore } from '../store/memoryStore.js';
import { resetTelemetry } from '../observability/telemetry.js';

function requestJson(server, method, path, headers = {}) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const req = http.request(
      { hostname: '127.0.0.1', port: address.port, path, method, headers },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode, headers: res.headers, json: JSON.parse(raw) });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

test('SupplySphere Assessment 10 correlation IDs, readiness and metrics', async () => {
  memoryStore.reset();
  resetTelemetry();
  const server = app.listen(0);

  try {
    const health = await requestJson(server, 'GET', '/health', {
      'x-request-id': 'req-supply-10'
    });
    assert.equal(health.status, 200);
    assert.equal(health.headers['x-request-id'], 'req-supply-10');

    const ready = await requestJson(server, 'GET', '/api/v1/observability/readiness');
    assert.equal(ready.status, 200);
    assert.equal(ready.json.status, 'ready');

    const metrics = await requestJson(server, 'GET', '/api/v1/observability/metrics');
    assert.equal(metrics.status, 200);
    assert.ok(metrics.json.data.totalRequests >= 2);
  } finally {
    server.close();
  }
});