import * as echarts from 'echarts'

let _loaded = false
let _loading = null

/**
 * Registra el mapa mundial en ECharts (se ejecuta solo una vez).
 * Devuelve true si se registró correctamente.
 */
export async function ensureWorldMap() {
  if (_loaded) return true
  if (_loading) return _loading

  _loading = (async () => {
    const urls = [
      'https://raw.githubusercontent.com/apache/echarts-website/asf-site/examples/data/asset/geo/world.json',
      'https://cdn.jsdelivr.net/npm/echarts@4.9.0/map/json/world.json',
    ]
    for (const url of urls) {
      try {
        const res = await fetch(url)
        if (!res.ok) continue
        const worldJson = await res.json()
        echarts.registerMap('world', worldJson)
        _loaded = true
        return true
      } catch (_) { /* intenta siguiente */ }
    }
    return false
  })()

  return _loading
}

export function isMapReady() {
  return _loaded
}
