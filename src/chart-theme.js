/**
 * Paleta y helpers compartidos para las gráficas.
 */
export const PALETTE = [
  '#60a5fa', '#a78bfa', '#34d399', '#fbbf24', '#f472b6',
  '#38bdf8', '#c084fc', '#4ade80', '#fb923c', '#e879f9',
  '#2dd4bf', '#facc15', '#f87171', '#818cf8', '#22d3ee',
]

export function glassTooltip(t) {
  if (t === 'light') return {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderColor: '#e0e0e0',
    borderWidth: 1,
    textStyle: { color: '#1a1a2e', fontSize: 13 },
    padding: [10, 14],
  }
  return {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    textStyle: { color: '#e2e8f0', fontSize: 13 },
    padding: [10, 14],
  }
}

export function glassLegend(t) {
  if (t === 'light') return {
    textStyle: { color: '#5f6368', fontSize: 12 },
    pageTextStyle: { color: '#9aa0a6' },
  }
  return {
    textStyle: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
    pageTextStyle: { color: 'rgba(255,255,255,0.5)' },
  }
}

export function axisStyle(t) {
  if (t === 'light') return {
    axisLine:  { lineStyle: { color: '#dadce0' } },
    axisLabel: { color: '#5f6368', fontSize: 12 },
    splitLine: { lineStyle: { color: '#eeeeee' } },
  }
  return {
    axisLine:  { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
    axisLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 12 },
    splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
  }
}

/** Text colors for labels inside chart options */
export function chartText(t) {
  if (t === 'light') return {
    primary: '#1a1a2e',
    secondary: '#5f6368',
    muted: '#9aa0a6',
    label: '#5f6368',
    labelLine: '#dadce0',
    pieBorder: 'rgba(255,255,255,0.8)',
    mapArea: '#e8eaed',
    mapBorder: '#dadce0',
  }
  return {
    primary: '#fff',
    secondary: 'rgba(255,255,255,0.65)',
    muted: 'rgba(255,255,255,0.5)',
    label: 'rgba(255,255,255,0.7)',
    labelLine: 'rgba(255,255,255,0.2)',
    pieBorder: 'rgba(0,0,0,0.3)',
    mapArea: 'rgba(255,255,255,0.04)',
    mapBorder: 'rgba(255,255,255,0.1)',
  }
}
