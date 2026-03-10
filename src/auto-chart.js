import { PALETTE, glassTooltip, axisStyle, chartText } from './chart-theme.js'
import { ISO_TO_NAME } from './iso-countries.js'
import { isMapReady } from './world-map.js'
import { get } from 'svelte/store'
import { theme } from './theme.js'

// ISO codes set para detección rápida
const ISO_CODES = new Set(Object.keys(ISO_TO_NAME))

// Nombres de país invertidos para búsqueda
const NAME_TO_ISO = Object.fromEntries(
  Object.entries(ISO_TO_NAME).map(([k, v]) => [v.toLowerCase(), k])
)

/**
 * Analiza un array de objetos y genera automáticamente
 * la configuración de ECharts más adecuada.
 */
export function autoChart(data) {
  if (!data || data.length === 0) return null

  const t = get(theme)
  const keys = Object.keys(data[0])
  const { labels, numerics } = classifyColumns(data, keys)

  // Detectar si hay columna de países → mapa
  if (isMapReady() && data.length > 1) {
    const countryCol = detectCountryColumn(data, keys)
    if (countryCol) {
      const valueCol = numerics.length >= 1 ? numerics[0] : null
      return mapOption(data, countryCol.key, valueCol, countryCol.type, t)
    }
  }

  // Sin columnas numéricas → no se puede graficar
  if (numerics.length === 0) return null

  // Resultado escalar (1 fila, 1 numérico, 0 labels) → gauge
  if (data.length === 1 && numerics.length === 1 && labels.length === 0) {
    return gaugeOption(data[0], numerics[0], undefined, t)
  }

  // 1 fila con label + numérico → gauge con título
  if (data.length === 1 && numerics.length >= 1) {
    return gaugeOption(data[0], numerics[0], labels[0], t)
  }

  // 0 labels + 1 numérico + múltiples filas → barras indexadas
  if (labels.length === 0 && numerics.length === 1 && data.length > 1) {
    return indexedBarOption(data, numerics[0], t)
  }

  // 1 label + 1 numérico → bar o pie según cardinalidad
  if (labels.length >= 1 && numerics.length === 1) {
    const label = labels[0]
    const value = numerics[0]
    if (data.length <= 8) return pieOption(data, label, value, t)
    return barOption(data, label, value, t)
  }

  // 1 label + múltiples numéricos → barras agrupadas
  if (labels.length >= 1 && numerics.length > 1) {
    return groupedBarOption(data, labels[0], numerics, t)
  }

  // Solo numéricos (2+) → scatter
  if (labels.length === 0 && numerics.length >= 2) {
    return scatterOption(data, numerics[0], numerics[1], t)
  }

  // Fallback: barras con el primer numérico
  if (labels.length >= 1) {
    return barOption(data, labels[0], numerics[0], t)
  }

  return null
}

function classifyColumns(data, keys) {
  const labels = []
  const numerics = []

  for (const key of keys) {
    const sample = data.slice(0, 20)
    const numCount = sample.filter(r => r[key] !== null && !isNaN(Number(r[key]))).length
    if (numCount / sample.length > 0.7) {
      numerics.push(key)
    } else {
      labels.push(key)
    }
  }
  return { labels, numerics }
}

function barOption(data, labelKey, valueKey, t) {
  const ct = chartText(t)
  const top = data.slice(0, 25)
  const reversed = [...top].reverse()
  return {
    tooltip: {
      ...glassTooltip(t),
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: { left: 130, right: 40, top: 20, bottom: 30 },
    xAxis: { type: 'value', ...axisStyle(t) },
    yAxis: {
      type: 'category',
      data: reversed.map(d => String(d[labelKey])),
      ...axisStyle(t),
      axisLabel: {
        color: ct.secondary,
        fontSize: 12,
        width: 110,
        overflow: 'truncate',
      },
    },
    series: [{
      type: 'bar',
      data: reversed.map(d => Number(d[valueKey])),
      itemStyle: {
        borderRadius: [0, 6, 6, 0],
        color: {
          type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
          colorStops: [
            { offset: 0, color: '#6366f1' },
            { offset: 1, color: '#a78bfa' },
          ]
        }
      },
      barMaxWidth: 26,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
    }],
    _chartType: 'bar',
  }
}

function pieOption(data, labelKey, valueKey, t) {
  const ct = chartText(t)
  return {
    tooltip: {
      ...glassTooltip(t),
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)',
    },
    series: [{
      type: 'pie',
      radius: ['38%', '68%'],
      itemStyle: {
        borderRadius: 8,
        borderColor: ct.pieBorder,
        borderWidth: 2,
      },
      label: {
        color: ct.label,
        fontSize: 12,
        formatter: '{b}\n{d}%',
      },
      labelLine: { lineStyle: { color: ct.labelLine } },
      emphasis: {
        label: { fontSize: 15, fontWeight: 'bold', color: ct.primary },
        itemStyle: { shadowBlur: 20, shadowColor: 'rgba(96,165,250,0.4)' },
      },
      data: data.map((d, i) => ({
        name: String(d[labelKey]),
        value: Number(d[valueKey]),
        itemStyle: { color: PALETTE[i % PALETTE.length] },
      })),
      animationType: 'scale',
      animationDuration: 1000,
      animationEasing: 'elasticOut',
    }],
    _chartType: 'pie',
  }
}

function groupedBarOption(data, labelKey, valueKeys, t) {
  const ct = chartText(t)
  const top = data.slice(0, 20)
  return {
    tooltip: {
      ...glassTooltip(t),
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    legend: {
      top: 0,
      textStyle: { color: ct.secondary, fontSize: 12 },
    },
    grid: { left: 130, right: 30, top: 36, bottom: 30 },
    xAxis: { type: 'value', ...axisStyle(t) },
    yAxis: {
      type: 'category',
      data: [...top].reverse().map(d => String(d[labelKey])),
      ...axisStyle(t),
      axisLabel: { color: ct.secondary, fontSize: 12, width: 110, overflow: 'truncate' },
    },
    series: valueKeys.map((vk, i) => ({
      name: vk,
      type: 'bar',
      data: [...top].reverse().map(d => Number(d[vk])),
      itemStyle: {
        borderRadius: [0, 4, 4, 0],
        color: PALETTE[i % PALETTE.length],
      },
      barMaxWidth: 18,
      animationDuration: 1000 + i * 200,
      animationEasing: 'cubicOut',
    })),
    _chartType: 'grouped-bar',
  }
}

function scatterOption(data, xKey, yKey, t) {
  const ct = chartText(t)
  return {
    tooltip: {
      ...glassTooltip(t),
      trigger: 'item',
      formatter: (p) => `${xKey}: ${p.value[0]}<br/>${yKey}: ${p.value[1]}`,
    },
    grid: { left: 70, right: 30, top: 20, bottom: 50 },
    xAxis: {
      type: 'value',
      name: xKey,
      nameTextStyle: { color: ct.muted, fontSize: 12 },
      ...axisStyle(t),
    },
    yAxis: {
      type: 'value',
      name: yKey,
      nameTextStyle: { color: ct.muted, fontSize: 12 },
      ...axisStyle(t),
    },
    series: [{
      type: 'scatter',
      symbolSize: 10,
      data: data.map(d => [Number(d[xKey]), Number(d[yKey])]),
      itemStyle: {
        color: {
          type: 'radial', x: 0.5, y: 0.5, r: 0.5,
          colorStops: [
            { offset: 0, color: 'rgba(96, 165, 250, 0.9)' },
            { offset: 1, color: 'rgba(139, 92, 246, 0.4)' },
          ]
        },
        borderColor: 'rgba(255,255,255,0.15)',
        borderWidth: 1,
      },
      animationDuration: 1200,
    }],
    _chartType: 'scatter',
  }
}

function gaugeOption(row, valueKey, labelKey, t) {
  const ct = chartText(t)
  const value = Number(row[valueKey])
  const title = labelKey ? String(row[labelKey]) : valueKey

  return {
    series: [{
      type: 'gauge',
      startAngle: 200,
      endAngle: -20,
      min: 0,
      max: Math.max(value * 1.5, 100),
      pointer: { show: false },
      progress: {
        show: true,
        overlap: false,
        roundCap: true,
        clip: false,
        itemStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
            colorStops: [
              { offset: 0, color: '#6366f1' },
              { offset: 1, color: '#60a5fa' },
            ]
          }
        }
      },
      axisLine: {
        lineStyle: {
          width: 28,
          color: [[1, t === 'light' ? '#e8eaed' : 'rgba(255,255,255,0.06)']],
        }
      },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      title: {
        fontSize: 14,
        color: ct.muted,
        offsetCenter: [0, '30%'],
      },
      detail: {
        fontSize: 42,
        fontWeight: 700,
        color: ct.primary,
        offsetCenter: [0, '-10%'],
        formatter: (v) => v.toLocaleString(),
      },
      data: [{ value, name: title }],
      animationDuration: 1500,
      animationEasing: 'cubicOut',
    }],
    _chartType: 'gauge',
  }
}

function indexedBarOption(data, valueKey, t) {
  return {
    tooltip: {
      ...glassTooltip(t),
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: { left: 50, right: 30, top: 20, bottom: 30 },
    xAxis: {
      type: 'category',
      data: data.map((_, i) => `#${i + 1}`),
      ...axisStyle(t),
    },
    yAxis: { type: 'value', ...axisStyle(t) },
    series: [{
      type: 'bar',
      data: data.map((d, i) => ({
        value: Number(d[valueKey]),
        itemStyle: { color: PALETTE[i % PALETTE.length] },
      })),
      itemStyle: { borderRadius: [6, 6, 0, 0] },
      barMaxWidth: 40,
      animationDuration: 1000,
      animationEasing: 'cubicOut',
    }],
    _chartType: 'indexed-bar',
  }
}

/**
 * Detecta si alguna columna contiene códigos ISO o nombres de país.
 * Devuelve { key, type: 'iso' | 'name' } o null.
 */
function detectCountryColumn(data, keys) {
  const sample = data.slice(0, 30)

  for (const key of keys) {
    const values = sample.map(r => r[key]).filter(v => v != null)
    if (values.length === 0) continue

    // ¿Son códigos ISO?
    const isoMatches = values.filter(v => ISO_CODES.has(String(v).toUpperCase().trim()))
    if (isoMatches.length / values.length > 0.5) {
      return { key, type: 'iso' }
    }

    // ¿Son nombres de país?
    const nameMatches = values.filter(v => NAME_TO_ISO[String(v).toLowerCase().trim()])
    if (nameMatches.length / values.length > 0.5) {
      return { key, type: 'name' }
    }

    // Detección flexible: nombres comunes
    const commonCountries = new Set([
      'mexico', 'brazil', 'india', 'argentina', 'egypt', 'colombia', 'france',
      'germany', 'spain', 'italy', 'china', 'japan', 'canada', 'australia',
      'united states', 'usa', 'uk', 'united kingdom', 'russia', 'pakistan',
      'nigeria', 'south africa', 'turkey', 'indonesia', 'thailand', 'vietnam',
      'philippines', 'malaysia', 'peru', 'chile', 'ecuador', 'morocco',
      'méxico', 'brasil', 'alemania', 'españa', 'francia', 'estados unidos',
    ])
    const flexMatches = values.filter(v => commonCountries.has(String(v).toLowerCase().trim()))
    if (flexMatches.length / values.length > 0.4) {
      return { key, type: 'name' }
    }
  }
  return null
}

/**
 * Convierte un valor a nombre de país ECharts.
 */
function toEChartsName(val, type) {
  const str = String(val).trim()
  if (type === 'iso') {
    return ISO_TO_NAME[str.toUpperCase()] || str
  }
  // Ya es nombre, intentar match directo
  const lower = str.toLowerCase()
  if (NAME_TO_ISO[lower]) {
    return ISO_TO_NAME[NAME_TO_ISO[lower]]
  }
  // Capitalizar
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function mapOption(data, countryKey, valueKey, colType, t) {
  const ct = chartText(t)
  const isPresenceMap = !valueKey
  const maxVal = isPresenceMap ? 1 : Math.max(...data.map(d => Number(d[valueKey]) || 0))

  const mapData = data.map(d => ({
    name: toEChartsName(d[countryKey], colType),
    value: isPresenceMap ? 1 : (Number(d[valueKey]) || 0),
    raw: d[countryKey],
  }))

  return {
    tooltip: {
      ...glassTooltip(t),
      trigger: 'item',
      formatter: (p) => {
        if (p.value === undefined || isNaN(p.value))
          return `<b>${p.name}</b><br/>Sin datos`
        if (isPresenceMap)
          return `<b>${p.name}</b> (${p.data?.raw || ''})`
        return `<b>${p.name}</b> (${p.data?.raw || ''})<br/>${valueKey}: <b>${p.value.toLocaleString()}</b>`
      }
    },
    visualMap: isPresenceMap ? {
      show: false,
      min: 0,
      max: 1,
      inRange: { color: ['#60a5fa'] },
    } : {
      min: 0,
      max: maxVal || 100,
      left: 20,
      bottom: 20,
      text: ['Alto', 'Bajo'],
      textStyle: { color: ct.muted, fontSize: 11 },
      inRange: {
        color: ['#0f2b52', '#1e4a7a', '#3b82f6', '#60a5fa', '#93c5fd'],
      },
      calculable: true,
      orient: 'vertical',
      itemWidth: 12,
      itemHeight: 100,
    },
    series: [{
      type: 'map',
      map: 'world',
      roam: true,
      scaleLimit: { min: 1, max: 8 },
      emphasis: {
        label: { show: true, color: ct.primary, fontSize: 12 },
        itemStyle: { areaColor: '#a78bfa', borderColor: '#c4b5fd', borderWidth: 1.5 },
      },
      itemStyle: {
        areaColor: ct.mapArea,
        borderColor: ct.mapBorder,
        borderWidth: 0.5,
      },
      label: { show: false },
      data: mapData,
      animationDurationUpdate: 800,
      animationEasing: 'cubicOut',
    }],
    _chartType: 'map',
  }
}
