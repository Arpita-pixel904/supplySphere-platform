export interface Supplier {
  id: string;
  name: string;
  city: string;
  rating: number;
  leadTimeDays: number;
}

export interface CatalogItem {
  sku: string;
  name: string;
  supplierId: string;
  stockQty: number;
  reorderPoint: number;
  unitPrice: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  items: { sku: string; qty: number; unitPrice: number }[];
  status: string;
  totalAmount: number;
}

export interface Recommendation {
  provider: string;
  prompt: string;
  lowStockSkus: string[];
  activeOrderCount: number;
  recommendation: string;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:4000';

export const fallbackSuppliers: Supplier[] = [
  { id: 'SUP-101', name: 'Deccan Precision Forgings', city: 'Pune', rating: 4.8, leadTimeDays: 5 },
  { id: 'SUP-102', name: 'Kaveri Polymers & Seals', city: 'Bengaluru', rating: 4.6, leadTimeDays: 7 }
];

export const fallbackCatalog: CatalogItem[] = [
  {
    sku: 'SKU-BRG-01',
    name: 'Heavy Duty Bearing Assembly',
    supplierId: 'SUP-101',
    stockQty: 420,
    reorderPoint: 120,
    unitPrice: 1450
  },
  {
    sku: 'SKU-VLV-02',
    name: 'Industrial Relief Valve',
    supplierId: 'SUP-102',
    stockQty: 95,
    reorderPoint: 100,
    unitPrice: 2890
  }
];

export const fallbackOrders: PurchaseOrder[] = [
  {
    id: 'PO-9001',
    supplierId: 'SUP-101',
    items: [{ sku: 'SKU-BRG-01', qty: 60, unitPrice: 1450 }],
    status: 'APPROVED',
    totalAmount: 87000
  }
];

async function safeJson<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, { cache: 'no-store' });
    if (!res.ok) return fallback;
    const payload = await res.json();
    return (payload.data ?? fallback) as T;
  } catch {
    return fallback;
  }
}

export async function fetchSupplySnapshot() {
  const [suppliers, catalog, orders] = await Promise.all([
    safeJson<Supplier[]>('/api/v1/sellers', fallbackSuppliers),
    safeJson<CatalogItem[]>('/api/v1/catalog', fallbackCatalog),
    safeJson<PurchaseOrder[]>('/api/v1/orders', fallbackOrders)
  ]);
  return { suppliers, catalog, orders, apiBase: API_BASE };
}

export async function requestRecommendation(prompt: string): Promise<Recommendation> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/ai/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    if (!res.ok) throw new Error('Request failed');
    const json = await res.json();
    return json.data as Recommendation;
  } catch {
    const lowStockSkus = fallbackCatalog
      .filter((i) => i.stockQty <= i.reorderPoint)
      .map((i) => i.sku);
    return {
      provider: 'local-fallback',
      prompt,
      lowStockSkus,
      activeOrderCount: fallbackOrders.length,
      recommendation: `Replenish ${lowStockSkus.join(', ') || 'critical SKUs'} and confirm Pune/Bengaluru dispatch SLAs.`
    };
  }
}