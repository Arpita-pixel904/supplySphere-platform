const ALLOWED_ORDER_STATUSES = ['DRAFT', 'APPROVED', 'DISPATCHED', 'RECEIVED', 'CANCELLED'];

export function validateSupplierPayload(body) {
  const errors = [];
  if (!body || typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push('name must be at least 2 characters');
  }
  if (!body || typeof body.city !== 'string' || body.city.trim().length < 2) {
    errors.push('city is required');
  }
  const leadTimeDays = Number(body?.leadTimeDays ?? 5);
  if (!Number.isFinite(leadTimeDays) || leadTimeDays < 1) {
    errors.push('leadTimeDays must be >= 1');
  }
  return { valid: errors.length === 0, errors, value: { leadTimeDays } };
}

export function validateCatalogItem(body) {
  const errors = [];
  if (!body?.sku || typeof body.sku !== 'string') errors.push('sku is required');
  if (!body?.name || typeof body.name !== 'string') errors.push('name is required');
  const stockQty = Number(body?.stockQty);
  const unitPrice = Number(body?.unitPrice);
  if (!Number.isFinite(stockQty) || stockQty < 0) errors.push('stockQty must be >= 0');
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) errors.push('unitPrice must be > 0');
  return { valid: errors.length === 0, errors };
}

export function validateOrderPayload(body) {
  const errors = [];
  if (!body?.supplierId || typeof body.supplierId !== 'string') {
    errors.push('supplierId is required');
  }
  if (!Array.isArray(body?.items) || body.items.length === 0) {
    errors.push('items must be a non-empty array');
  } else {
    body.items.forEach((item, idx) => {
      if (!item?.sku || typeof item.sku !== 'string') errors.push(`items[${idx}].sku is required`);
      if (!Number.isFinite(Number(item?.qty)) || Number(item.qty) <= 0) {
        errors.push(`items[${idx}].qty must be > 0`);
      }
    });
  }
  return { valid: errors.length === 0, errors };
}

export function isValidOrderStatus(status) {
  return ALLOWED_ORDER_STATUSES.includes(status);
}