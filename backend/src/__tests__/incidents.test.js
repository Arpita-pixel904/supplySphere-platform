import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../app.js';
import { memoryStore } from '../store/memoryStore.js';

function requestJson(server, method, path, payload, headers = {}) {
  return new Promise((resolve, reject) => {
    const body = payload ? JSON.stringify(payload) : null;
    const address = server.address();
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
          ...headers
        }
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode, json: JSON.parse(raw) });
        });
      }
    );
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

test('SupplySphere Assessment 14 incident simulation and drill history', async () => {
  memoryStore.reset();
  memoryStore.incidentDrills = [];
  const server = app.listen(0);

  try {
    const scenarios = await requestJson(
      server,
      'GET',
      '/api/v1/incidents/scenarios',
      null,
      { 'x-role': 'manager' }
    );
    assert.equal(scenarios.status, 200);
    assert.equal(scenarios.json.count, 3);

    const invalid = await requestJson(
      server,
      'POST',
      '/api/v1/incidents/simulate',
      { scenario: 'unknown_drill' },
      { 'x-role': 'manager' }
    );
    assert.equal(invalid.status, 400);

    const sim = await requestJson(
      server,
      'POST',
      '/api/v1/incidents/simulate',
      { scenario: 'webhook_timeout', context: { warehouse: 'WH-PNQ-01' } },
      { 'x-role': 'manager' }
    );
    assert.equal(sim.status, 201);
    assert.equal(sim.json.data.status, 'MITIGATED_IN_DRILL');
  } finally {
    server.close();
  }
});