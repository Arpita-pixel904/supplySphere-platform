import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../app.js';
import { memoryStore } from '../store/memoryStore.js';

function requestJson(server, method, path, payload) {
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
          ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {})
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

test('SupplySphere Assessment 02 API lifecycle', async () => {
  memoryStore.reset();
  const server = app.listen(0);

  try {
    const health = await requestJson(server, 'GET', '/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.status, 'ok');

    const sellers = await requestJson(server, 'GET', '/api/v1/sellers');
    assert.equal(sellers.status, 200);
    assert.ok(sellers.json.count >= 2);

    const badOrder = await requestJson(server, 'POST', '/api/v1/orders', { supplierId: '' });
    assert.equal(badOrder.status, 400);

    const createdOrder = await requestJson(server, 'POST', '/api/v1/orders', {
      supplierId: 'SUP-102',
      items: [{ sku: 'SKU-VLV-02', qty: 10 }]
    });
    assert.equal(createdOrder.status, 201);
    assert.equal(createdOrder.json.data.status, 'DRAFT');

    const rec = await requestJson(server, 'POST', '/api/v1/ai/recommend', {
      prompt: 'Check low stock valves'
    });
    assert.equal(rec.status, 200);
    assert.ok(rec.json.data.lowStockSkus.includes('SKU-VLV-02'));
  } finally {
    server.close();
  }
});