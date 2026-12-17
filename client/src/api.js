export async function api(path = '', method = 'GET', body) {
  const res = await fetch(`/api/jobs${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Cannot reach the server');
  return res.status === 204 ? null : res.json();
}
