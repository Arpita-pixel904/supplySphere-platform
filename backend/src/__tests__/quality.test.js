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

test('SupplySphere Assessment 07 quality gates and quarantine disposition', async () => {
  memoryStore.reset();
  memoryStore.qualityInspections = [];
  const server = app.listen(0);

  try {
    const passLot = await requestJson(server, 'POST', '/api/v1/quality/inspections', {
      lotId: 'LOT-2026-01',
      sku: 'SKU-BRG-01',
      sampleSize: 100,
      defectsFound: 1
    });
    assert.equal(passLot.status, 201);
    assert.equal(passLot.json.data.disposition, 'ACCEPT');

    const failLot = await requestJson(server, 'POST', '/api/v1/quality/inspections', {
      lotId: 'LOT-2026-02',
      sku: 'SKU-VLV-02',
      sampleSize: 50,
      defectsFound: 4
    });
    assert.equal(failLot.status, 201);
    assert.equal(failLot.json.data.disposition, 'QUARANTINE');
  } finally {
    server.close();
  }
});