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

test('SupplySphere Assessment 03 stock reservations and conflict guard', async () => {
  memoryStore.reset();
  memoryStore.reservations = [];
  const server = app.listen(0);

  try {
    const ok = await requestJson(server, 'POST', '/api/v1/reservations', {
      sku: 'SKU-VLV-02',
      warehouseCode: 'WH-PNQ-01',
      qty: 50
    });
    assert.equal(ok.status, 201);
    assert.equal(ok.json.data.status, 'RESERVED');

    const conflict = await requestJson(server, 'POST', '/api/v1/reservations', {
      sku: 'SKU-VLV-02',
      warehouseCode: 'WH-PNQ-01',
      qty: 80
    });
    assert.equal(conflict.status, 409);

    const released = await requestJson(
      server,
      'PATCH',
      `/api/v1/reservations/${ok.json.data.id}/release`
    );
    assert.equal(released.status, 200);
    assert.equal(released.json.data.status, 'RELEASED');
  } finally {
    server.close();
  }
});