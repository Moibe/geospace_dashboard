<script>
  import { onMount, onDestroy } from 'svelte'
  import * as echarts from 'echarts'
  import Card from '../components/Card.svelte'
  import Loader from '../components/Loader.svelte'
  import { fetchReport } from '../api.js'
  import { ENDPOINTS } from '../config.js'
  import { glassTooltip, axisStyle, chartText } from '../chart-theme.js'
  import { ISO_TO_NAME } from '../iso-countries.js'
  import { ensureWorldMap } from '../world-map.js'
  import { theme } from '../theme.js'

  let data = null
  let total = 0
  let error = null
  let mapReady = false

  let mapContainer
  let barContainer
  let mapChart
  let barChart

  function toMapData(rows) {
    return rows.map(r => ({
      name: ISO_TO_NAME[r.country_iso] || r.country_iso,
      value: r.interactions,
      iso: r.country_iso,
      pct: r.pct,
    }))
  }

  function renderCharts() {
    if (!data) return
    const t = $theme

    const mapData = toMapData(data)
    const maxVal = Math.max(...data.map(d => d.interactions))
    const ct = chartText(t)

    // ─── Mapa ──────────────────────────
    if (mapReady && mapContainer) {
      if (mapChart) mapChart.dispose()
      mapChart = echarts.init(mapContainer, null, { renderer: 'canvas' })
      mapChart.setOption({
        tooltip: {
          ...glassTooltip(t),
          trigger: 'item',
          formatter: (p) => {
            if (p.value === undefined || isNaN(p.value)) return `<b>${p.name}</b><br/>Sin datos`
            return `<b>${p.name}</b> (${p.data?.iso || ''})<br/>Interacciones: <b>${p.value.toLocaleString()}</b><br/>${p.data?.pct ?? 0}%`
          }
        },
        visualMap: {
          min: 0,
          max: maxVal,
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
          handleStyle: { borderColor: ct.muted },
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
      })
    }

    // ─── Barras top 10 ──────────────────
    if (barContainer) {
      if (barChart) barChart.dispose()
      barChart = echarts.init(barContainer, null, { renderer: 'canvas' })
      const top10 = data.slice(0, 10)
      const reversed = [...top10].reverse()
      barChart.setOption({
        tooltip: {
          ...glassTooltip(t),
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: (params) => {
            const d = params[0]
            const row = top10.find(r => r.country_iso === d.name)
            return `<b>${ISO_TO_NAME[d.name] || d.name}</b> (${d.name})<br/>Interacciones: ${d.value.toLocaleString()}<br/>${row?.pct ?? 0}%`
          }
        },
        grid: { left: 55, right: 50, top: 10, bottom: 20 },
        xAxis: { type: 'value', ...axisStyle(t), show: false },
        yAxis: {
          type: 'category',
          data: reversed.map(d => d.country_iso),
          ...axisStyle(t),
          axisLabel: { color: ct.secondary, fontSize: 13, fontWeight: 600 },
        },
        series: [{
          type: 'bar',
          data: reversed.map((d, i) => ({
            value: d.interactions,
            itemStyle: {
              borderRadius: [0, 6, 6, 0],
              color: {
                type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
                colorStops: [
                  { offset: 0, color: '#3b82f6' },
                  { offset: 1, color: '#60a5fa' },
                ]
              }
            },
          })),
          barMaxWidth: 20,
          label: {
            show: true,
            position: 'right',
            color: ct.muted,
            fontSize: 12,
            formatter: (p) => {
              const row = top10.find(r => r.country_iso === reversed[p.dataIndex]?.country_iso)
              return `${p.value.toLocaleString()} (${row?.pct ?? 0}%)`
            }
          },
          animationDuration: 1200,
          animationEasing: 'cubicOut',
        }]
      })
    }
  }

  $: if (data && (mapReady || !mapReady) && $theme) {
    // Svelte reactivity: re-render cuando data o mapReady cambien
    setTimeout(renderCharts, 50)
  }

  onMount(async () => {
    try {
      const [mapOk, reportRes] = await Promise.all([
        ensureWorldMap(),
        fetchReport(ENDPOINTS.country),
      ])
      mapReady = mapOk
      data = reportRes.data
      total = reportRes.total_countries
    } catch (e) {
      error = e.message
    }
  })

  onDestroy(() => {
    mapChart?.dispose()
    barChart?.dispose()
  })

  function handleResize() {
    mapChart?.resize()
    barChart?.resize()
  }
</script>

<svelte:window on:resize={handleResize} />

<div class="page">
  {#if error}
    <Card title="Interacciones por País">
      <p class="error">{error}</p>
    </Card>
  {:else if !data}
    <Card title="Interacciones por País">
      <Loader />
    </Card>
  {:else}
    <Card title="Mapa de Interacciones" subtitle="{total} países detectados · Zoom y arrastre habilitados">
      <div class="map-container" bind:this={mapContainer}></div>
    </Card>
    <Card title="Top 10 Países" subtitle="Ranking por interacciones">
      <div class="bar-container" bind:this={barContainer}></div>
    </Card>
  {/if}
</div>

<style>
  .page { display: flex; flex-direction: column; gap: 20px; }
  .error { color: var(--error); font-size: 14px; }
  .map-container { width: 100%; height: 440px; }
  .bar-container { width: 100%; height: 360px; }
</style>
