import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../app.js';
import { memoryStore } from '../store/memoryStore.js';

function requestJson(server, method, path, headers = {}) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            json: JSON.parse(raw)
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

test('SupplySphere Assessment 09 security headers and RBAC enforcement', async () => {
  memoryStore.reset();
  const server = app.listen(0);

  try {
    const health = await requestJson(server, 'GET', '/health');
    assert.equal(health.status, 200);
    assert.equal(health.headers['x-content-type-options'], 'nosniff');
    assert.equal(health.headers['x-frame-options'], 'DENY');

    const forbidden = await requestJson(server, 'GET', '/api/v1/approvals/supplier-scores', {
      'x-role': 'viewer'
    });
    assert.equal(forbidden.status, 403);

    const allowed = await requestJson(server, 'GET', '/api/v1/approvals/supplier-scores', {
      'x-role': 'manager'
    });
    assert.equal(allowed.status, 200);
  } finally {
    server.close();
  }
});