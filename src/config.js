// La API se sirve desde el MISMO origen que el dashboard: nginx proxea /api/
// hacia la API de nucleo en el vhost del dashboard. Asi un unico usuario y
// contrasena (HTTP Basic en nginx) protege el dashboard y los datos, y el
// navegador reenvia las credenciales solo en cada llamada — algo que NO hace en
// peticiones cross-origin, que es como estaba antes (api.geoservices.space).
//
// Cadena vacia = mismo origen. Se usa `??` y no `||` a proposito: con `||`, una
// cadena vacia contaria como "no definida" y volveria al dominio publico viejo.
// VITE_API_BASE_URL sigue sirviendo para apuntar a otra API en desarrollo local.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

console.log('🔧 API_BASE_URL:', API_BASE_URL)
console.log('🌍 NODE_ENV:', import.meta.env.MODE)

export const ENDPOINTS = {
  root:    `${API_BASE_URL}/`,
  refresh: `${API_BASE_URL}/api/reports/refresh`,
  recent:  `${API_BASE_URL}/api/reports/recent`,
  country: `${API_BASE_URL}/api/reports/country`,
  type:    `${API_BASE_URL}/api/reports/type`,
  time:    `${API_BASE_URL}/api/reports/time`,
  journey: `${API_BASE_URL}/api/reports/journey`,
  traffic: `${API_BASE_URL}/api/reports/traffic`,
  ask:     `${API_BASE_URL}/api/ask`,
}
