async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const cuerpo = await res.json().catch(() => ({}));
  if (!res.ok || cuerpo.ok === false) {
    throw new Error(cuerpo.mensaje || `Error ${res.status}`);
  }
  return cuerpo.data;
}
