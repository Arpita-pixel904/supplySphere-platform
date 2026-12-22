import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SupplySphere — Procurement & MRP Console',
  description: 'Supply chain, warehouse reservations, purchase orders, and AI replenishment planning.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}