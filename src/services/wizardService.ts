export async function compilePackageRemote(apiBase: string, params: { packageId: string; startDate?: string; idempotencyKey?: string; createdBy?: string; context?: any }) {
  if (!apiBase) throw new Error('Missing apiBase');
  const body = { ...params };
  const res = await fetch(`${apiBase.replace(/\/$/, '')}/admin/wizard/compile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Failed to compile package: ${res.status} ${txt}`);
  }
  return res.json();
}
