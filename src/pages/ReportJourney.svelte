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
  let totalJourneys = 0
  let error = null

  onMount(async () => {
    try {
      const res = await fetchReport(ENDPOINTS.journey)
      data = res.data
      totalJourneys = res.total_unique_journeys
    } catch (e) {
      error = e.message
    }
  })

  function truncate(str, len = 50) {
    return str.length > len ? str.slice(0, len - 3) + '…' : str
  }

  $: t = $theme
  $: ct = chartText(t)
  $: chartOption = data ? {
    tooltip: {
      ...glassTooltip(t),
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params) => {
        const d = params[0]
        const row = data.find(r => truncate(r.journey) === d.name) || data[[...data].reverse().indexOf(d.dataIndex)]
        return `<b>${d.name}</b><br/>Usuarios: ${d.value}<br/>${row?.pct ?? ''}%`
      }
    },
    grid: { left: 200, right: 40, top: 20, bottom: 30 },
    xAxis: {
      type: 'value',
      ...axisStyle(t),
    },
    yAxis: {
      type: 'category',
      data: [...data].reverse().map(d => truncate(d.journey)),
      ...axisStyle(t),
      axisLabel: {
        color: ct.secondary,
        fontSize: 11,
        width: 180,
        overflow: 'truncate',
      },
    },
    series: [{
      type: 'bar',
      data: [...data].reverse().map(d => d.users),
      itemStyle: {
        borderRadius: [0, 6, 6, 0],
        color: {
          type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
          colorStops: [
            { offset: 0, color: '#34d399' },
            { offset: 1, color: '#6ee7b7' },
          ]
        }
      },
      emphasis: {
        itemStyle: { color: '#a7f3d0' }
      },
      barMaxWidth: 24,
      animationDuration: 1200,
      animationEasing: 'cubicOut',
    }]
  } : {}
</script>

<div class="page">
  <Card title="Caminos de Usuario" subtitle="{totalJourneys} patrones de navegación únicos">
    {#if error}
      <p class="error">{error}</p>
    {:else if !data}
      <Loader />
    {:else}
      <Chart option={chartOption} height="520px" />
    {/if}
  </Card>
</div>

<style>
  .page { display: flex; flex-direction: column; gap: 20px; }
  .error { color: var(--error); font-size: 14px; }
</style>
