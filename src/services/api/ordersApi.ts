export async function createTransactionalOrder(apiBase: string, payload: any) {
  if (!apiBase) throw new Error('Missing apiBase');
  const res = await fetch(`${apiBase.replace(/\/$/, '')}/admin/orders/transactional`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Failed to create order: ${res.status} ${txt}`);
  }
  return res.json();
}
