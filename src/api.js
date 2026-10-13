import { ENDPOINTS } from './config.js'

/**
 * Llama a un endpoint GET y devuelve el JSON.
 */
export async function fetchReport(endpoint, params = {}) {
  // El segundo argumento es la base para resolver rutas relativas como
  // /api/reports/type: sin el, new URL() lanza TypeError ("Invalid URL") ahora
  // que la API se sirve desde el mismo origen. Si el endpoint ya es absoluto
  // (VITE_API_BASE_URL en desarrollo), la base se ignora.
  const url = new URL(endpoint, window.location.origin)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))

  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`)
  return res.json()
}

/**
 * Envía una pregunta al endpoint /api/ask.
 */
export async function askQuestion(question) {
  const res = await fetch(ENDPOINTS.ask, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  })
  if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`)
  return res.json()
}

/**
 * Refresca el caché de datos en la API.
 */
export async function refreshData() {
  const res = await fetch(ENDPOINTS.refresh, { method: 'POST' })
  if (!res.ok) throw new Error(`Error ${res.status}: ${res.statusText}`)
  return res.json()
}
