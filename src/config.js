export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.geoservices.space'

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
