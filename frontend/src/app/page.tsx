import { SupplyBoard } from '@/components/SupplyBoard';
import { fetchSupplySnapshot } from '@/lib/apiClient';

export default async function HomePage() {
  const snapshot = await fetchSupplySnapshot();
  return (
    <SupplyBoard
      suppliers={snapshot.suppliers}
      catalog={snapshot.catalog}
      orders={snapshot.orders}
      apiBase={snapshot.apiBase}
    />
  );
}