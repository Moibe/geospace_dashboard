import { ENDPOINTS } from './config.js'

/**
 * Llama a un endpoint GET y devuelve el JSON.
 */
export async function fetchReport(endpoint, params = {}) {
  const url = new URL(endpoint)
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
