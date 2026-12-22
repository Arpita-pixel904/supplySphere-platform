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

test('SupplySphere Assessment 05 PO state machine and SLA scores', async () => {
  memoryStore.reset();
  const server = app.listen(0);

  try {
    const scores = await requestJson(
      server,
      'GET',
      '/api/v1/approvals/supplier-scores',
      null,
      { 'x-role': 'manager' }
    );
    assert.equal(scores.status, 200);
    assert.equal(scores.json.count, 2);

    const created = await requestJson(server, 'POST', '/api/v1/orders', {
      supplierId: 'SUP-101',
      items: [{ sku: 'SKU-BRG-01', qty: 5 }]
    });
    const poId = created.json.data.id;

    const invalid = await requestJson(
      server,
      'POST',
      `/api/v1/approvals/orders/${poId}/transition`,
      { nextStatus: 'RECEIVED' },
      { 'x-role': 'manager' }
    );
    assert.equal(invalid.status, 409);

    const approved = await requestJson(
      server,
      'POST',
      `/api/v1/approvals/orders/${poId}/transition`,
      { nextStatus: 'APPROVED' },
      { 'x-role': 'manager' }
    );
    assert.equal(approved.status, 200);
    assert.equal(approved.json.data.status, 'APPROVED');
  } finally {
    server.close();
  }
});