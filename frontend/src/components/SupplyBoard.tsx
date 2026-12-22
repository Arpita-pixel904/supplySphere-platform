'use client';

import { useState } from 'react';
import {
  CatalogItem,
  PurchaseOrder,
  Recommendation,
  Supplier,
  requestRecommendation
} from '@/lib/apiClient';

interface SupplyBoardProps {
  suppliers: Supplier[];
  catalog: CatalogItem[];
  orders: PurchaseOrder[];
  apiBase: string;
}

export function SupplyBoard({ suppliers, catalog, orders, apiBase }: SupplyBoardProps) {
  const [prompt, setPrompt] = useState('Evaluate low-stock valves and MRP reorder priority');
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(false);

  const lowStockCount = catalog.filter((item) => item.stockQty <= item.reorderPoint).length;
  const openPoValue = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  async function handleRecommend(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const rec = await requestRecommendation(prompt);
      setRecommendation(rec);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">SupplySphere MRP Console</h1>
          <p className="text-sm text-slate-600">
            Assessment 04 — Suppliers, SKU Inventory, Purchase Orders & AI Replenishment
          </p>
        </div>
        <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-800">
          API: {apiBase}
        </span>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase text-slate-500">Active Suppliers</p>
          <p className="mt-1 text-2xl font-semibold">{suppliers.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase text-slate-500">SKUs at / Below Reorder</p>
          <p className="mt-1 text-2xl font-semibold text-amber-700">{lowStockCount}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs uppercase text-slate-500">Open PO Value (INR)</p>
          <p className="mt-1 text-2xl font-semibold">₹{openPoValue.toLocaleString('en-IN')}</p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-base font-semibold">SKU Catalog & Reorder Thresholds</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2">SKU</th>
                  <th className="py-2">Item</th>
                  <th className="py-2">Stock</th>
                  <th className="py-2">Reorder</th>
                </tr>
              </thead>
              <tbody>
                {catalog.map((item) => (
                  <tr key={item.sku} className="border-b last:border-0">
                    <td className="py-2 font-mono text-xs">{item.sku}</td>
                    <td className="py-2">{item.name}</td>
                    <td className="py-2">{item.stockQty}</td>
                    <td className="py-2">{item.reorderPoint}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-base font-semibold">AI Replenishment Advisor</h2>
          <form onSubmit={handleRecommend} className="space-y-3">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              placeholder="Enter MRP planning prompt..."
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {loading ? 'Analyzing...' : 'Generate Recommendation'}
            </button>
          </form>

          {recommendation && (
            <div className="mt-4 rounded-md bg-slate-50 p-3 text-sm">
              <p className="font-medium text-slate-900">{recommendation.recommendation}</p>
              <p className="mt-1 text-xs text-slate-500">
                Provider: {recommendation.provider} | Low-stock SKUs:{' '}
                {recommendation.lowStockSkus.join(', ') || 'None'}
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}