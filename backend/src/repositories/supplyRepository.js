import { memoryStore } from '../store/memoryStore.js';
import { isPostgresEnabled, pool } from '../db/pool.js';

if (!memoryStore.reservations) {
  memoryStore.reservations = [];
}

export async function listReservations() {
  if (isPostgresEnabled()) {
    const { rows } = await pool.query(
      'SELECT id, sku, warehouse_code AS "warehouseCode", qty, status, created_at AS "createdAt" FROM stock_reservations ORDER BY id DESC'
    );
    return rows;
  }
  return memoryStore.reservations;
}

export async function createReservation({ sku, warehouseCode, qty }) {
  const item = memoryStore.catalog.find((c) => c.sku === sku);
  if (!item) {
    return { error: 'SKU_NOT_FOUND', status: 404, message: `SKU ${sku} not found` };
  }

  const available = item.stockQty - reservedQtyForSku(sku);
  if (available < qty) {
    return {
      error: 'INSUFFICIENT_STOCK',
      status: 409,
      message: `Only ${Math.max(0, available)} units available for ${sku}`
    };
  }

  if (isPostgresEnabled()) {
    const { rows } = await pool.query(
      `INSERT INTO stock_reservations (sku, warehouse_code, qty, status)
       VALUES ($1, $2, $3, 'RESERVED')
       RETURNING id, sku, warehouse_code AS "warehouseCode", qty, status, created_at AS "createdAt"`,
      [sku, warehouseCode, qty]
    );
    return { data: rows[0], status: 201 };
  }

  const record = {
    id: `RSV-${3000 + memoryStore.reservations.length + 1}`,
    sku,
    warehouseCode,
    qty,
    status: 'RESERVED',
    createdAt: new Date().toISOString()
  };
  memoryStore.reservations.push(record);
  return { data: record, status: 201 };
}

export async function releaseReservation(id) {
  const idx = memoryStore.reservations.findIndex((r) => r.id === id);
  if (idx === -1) {
    return { error: 'NOT_FOUND', status: 404, message: 'Reservation not found' };
  }
  const existing = memoryStore.reservations[idx];
  existing.status = 'RELEASED';
  return { data: existing, status: 200 };
}

function reservedQtyForSku(sku) {
  return memoryStore.reservations
    .filter((r) => r.sku === sku && r.status === 'RESERVED')
    .reduce((sum, r) => sum + Number(r.qty), 0);
}