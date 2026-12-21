const initialSuppliers = [
  { id: 'SUP-101', name: 'Deccan Precision Forgings', city: 'Pune', rating: 4.8, leadTimeDays: 5 },
  { id: 'SUP-102', name: 'Kaveri Polymers & Seals', city: 'Bengaluru', rating: 4.6, leadTimeDays: 7 }
];

const initialCatalog = [
  { sku: 'SKU-BRG-01', name: 'Heavy Duty Bearing Assembly', supplierId: 'SUP-101', stockQty: 420, reorderPoint: 120, unitPrice: 1450 },
  { sku: 'SKU-VLV-02', name: 'Industrial Relief Valve', supplierId: 'SUP-102', stockQty: 95, reorderPoint: 100, unitPrice: 2890 }
];

const initialOrders = [
  {
    id: 'PO-9001',
    supplierId: 'SUP-101',
    items: [{ sku: 'SKU-BRG-01', qty: 60, unitPrice: 1450 }],
    status: 'APPROVED',
    totalAmount: 87000
  }
];

export const memoryStore = {
  suppliers: structuredClone(initialSuppliers),
  catalog: structuredClone(initialCatalog),
  orders: structuredClone(initialOrders),
  reset() {
    this.suppliers = structuredClone(initialSuppliers);
    this.catalog = structuredClone(initialCatalog);
    this.orders = structuredClone(initialOrders);
  }
};