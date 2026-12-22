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

test('SupplySphere Assessment 08 signed ERP webhook dispatch and audit log', async () => {
  memoryStore.reset();
  memoryStore.webhookLogs = [];
  const server = app.listen(0);

  try {
    const bad = await requestJson(
      server,
      'POST',
      '/api/v1/integrations/webhooks/dispatch',
      {},
      { 'x-role': 'manager' }
    );
    assert.equal(bad.status, 400);

    const dispatched = await requestJson(
      server,
      'POST',
      '/api/v1/integrations/webhooks/dispatch',
      { eventType: 'po.approved', data: { poId: 'PO-9001', supplierId: 'SUP-101' } },
      { 'x-role': 'manager' }
    );
    assert.equal(dispatched.status, 202);
    assert.ok(dispatched.json.data.log.signature.length === 64);

    const logs = await requestJson(
      server,
      'GET',
      '/api/v1/integrations/webhooks',
      null,
      { 'x-role': 'manager' }
    );
    assert.equal(logs.status, 200);
    assert.equal(logs.json.count, 1);
  } finally {
    server.close();
  }
});