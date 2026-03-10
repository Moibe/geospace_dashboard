<script>
  import { onMount } from 'svelte'
  import Card from '../components/Card.svelte'
  import Chart from '../components/Chart.svelte'
  import Loader from '../components/Loader.svelte'
  import { fetchReport } from '../api.js'
  import { ENDPOINTS } from '../config.js'
  import { PALETTE, glassTooltip, chartText } from '../chart-theme.js'
  import { theme } from '../theme.js'

  let data = null
  let error = null

  onMount(async () => {
    try {
      const res = await fetchReport(ENDPOINTS.type)
      data = res.data
    } catch (e) {
      error = e.message
    }
  })

  $: t = $theme
  $: ct = chartText(t)
  $: donutOption = data ? {
    tooltip: {
      ...glassTooltip(t),
      trigger: 'item',
      formatter: '{b}<br/>{c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 20,
      top: 'center',
      textStyle: { color: ct.secondary, fontSize: 13 },
    },
    series: [{
      type: 'pie',
      radius: ['42%', '72%'],
      center: ['40%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: {
        borderRadius: 8,
        borderColor: ct.pieBorder,
        borderWidth: 2,
      },
      label: {
        show: true,
        color: ct.label,
        fontSize: 12,
        formatter: '{b}\n{d}%',
      },
      labelLine: {
        lineStyle: { color: ct.labelLine }
      },
      emphasis: {
        label: { fontSize: 15, fontWeight: 'bold', color: ct.primary },
        itemStyle: { shadowBlur: 20, shadowColor: 'rgba(96,165,250,0.4)' },
      },
      data: data.map((d, i) => ({
        name: d.type,
        value: d.interactions,
        itemStyle: { color: PALETTE[i % PALETTE.length] },
      })),
      animationType: 'scale',
      animationDuration: 1000,
      animationEasing: 'elasticOut',
    }]
  } : {}
</script>

<div class="page">
  <Card title="Interacciones por Tipo" subtitle="Distribución de eventos">
    {#if error}
      <p class="error">{error}</p>
    {:else if !data}
      <Loader />
    {:else}
      <Chart option={donutOption} height="440px" />
    {/if}
  </Card>
</div>

<style>
  .page { display: flex; flex-direction: column; gap: 20px; }
  .error { color: var(--error); font-size: 14px; }
</style>
