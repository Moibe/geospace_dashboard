<script>
  import { onMount } from 'svelte'
  import Card from '../components/Card.svelte'
  import Chart from '../components/Chart.svelte'
  import Loader from '../components/Loader.svelte'
  import { fetchReport } from '../api.js'
  import { ENDPOINTS } from '../config.js'
  import { glassTooltip, axisStyle, chartText } from '../chart-theme.js'
  import { theme } from '../theme.js'

  let data = null
  let totalUsers = 0
  let error = null

  onMount(async () => {
    try {
      const res = await fetchReport(ENDPOINTS.time)
      data = res.data
      totalUsers = res.total_users_with_gaps
    } catch (e) {
      error = e.message
    }
  })

  $: t = $theme
  $: ct = chartText(t)
  $: scatterOption = data ? {
    tooltip: {
      ...glassTooltip(t),
      trigger: 'item',
      formatter: (p) => {
        const d = data[p.dataIndex]
        return `<b>${d.ga_client_id.slice(0, 12)}…</b><br/>
          Gaps: ${d.n_gaps}<br/>
          Media: ${d.avg_s.toFixed(1)}s<br/>
          Mediana: ${d.median_s.toFixed(1)}s<br/>
          Máx: ${d.max_s.toFixed(1)}s`
      }
    },
    grid: { left: 70, right: 30, top: 30, bottom: 50 },
    xAxis: {
      type: 'value',
      name: 'Tiempo medio (s)',
      nameTextStyle: { color: ct.muted, fontSize: 12 },
      ...axisStyle(t),
    },
    yAxis: {
      type: 'value',
      name: 'Gaps por usuario',
      nameTextStyle: { color: ct.muted, fontSize: 12 },
      ...axisStyle(t),
    },
    series: [{
      type: 'scatter',
      symbolSize: (val) => Math.min(Math.max(val[2] / 20, 6), 40),
      data: data.map(d => [d.avg_s, d.n_gaps, d.max_s]),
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
      emphasis: {
        itemStyle: { shadowBlur: 16, shadowColor: 'rgba(96,165,250,0.5)' }
      },
      animationDuration: 1500,
      animationEasing: 'cubicOut',
    }],
    visualMap: {
      show: false,
      dimension: 2,
      min: 0,
      max: data.reduce((m, d) => Math.max(m, d.max_s), 0),
      inRange: {
        color: ['#60a5fa', '#a78bfa', '#f472b6'],
      },
    },
  } : {}
</script>

<div class="page">
  <Card title="Análisis de Tiempos" subtitle="{totalUsers} usuarios con actividad entre interacciones">
    {#if error}
      <p class="error">{error}</p>
    {:else if !data}
      <Loader />
    {:else}
      <Chart option={scatterOption} height="480px" />
      <p class="hint">Tamaño = tiempo máximo · Color = intensidad del gap</p>
    {/if}
  </Card>
</div>

<style>
  .page { display: flex; flex-direction: column; gap: 20px; }
  .error { color: var(--error); font-size: 14px; }
  .hint {
    text-align: center;
    font-size: 12px;
    color: var(--text-muted);
    margin: 4px 0 0;
  }
</style>
