import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../app.js';
import { memoryStore } from '../store/memoryStore.js';

function requestJson(server, method, path) {
  return new Promise((resolve, reject) => {
    const address = server.address();
    const req = http.request(
      { hostname: '127.0.0.1', port: address.port, path, method },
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
    req.end();
  });
}

test('SupplySphere Assessment 06 MRP summary and KPI endpoints', async () => {
  memoryStore.reset();
  memoryStore.reservations = [
    { id: 'RSV-3001', sku: 'SKU-BRG-01', warehouseCode: 'WH-PNQ-01', qty: 350, status: 'RESERVED' }
  ];
  const server = app.listen(0);

  try {
    const mrp = await requestJson(server, 'GET', '/api/v1/analytics/mrp-summary');
    assert.equal(mrp.status, 200);
    assert.equal(mrp.json.data.summary.replenishCount, 2);

    const kpis = await requestJson(server, 'GET', '/api/v1/analytics/kpis');
    assert.equal(kpis.status, 200);
    assert.equal(kpis.json.data.replenishAlerts, 2);
  } finally {
    server.close();
  }
});