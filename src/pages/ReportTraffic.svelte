<script>
  import { onMount } from 'svelte'
  import Card from '../components/Card.svelte'
  import Chart from '../components/Chart.svelte'
  import Loader from '../components/Loader.svelte'
  import { fetchReport } from '../api.js'
  import { ENDPOINTS } from '../config.js'
  import { PALETTE, glassTooltip, axisStyle, chartText } from '../chart-theme.js'
  import { theme } from '../theme.js'

  let trafficData = null
  let error = null

  onMount(async () => {
    try {
      trafficData = await fetchReport(ENDPOINTS.traffic)
    } catch (e) {
      error = e.message
    }
  })

  $: t = $theme
  $: ct = chartText(t)

  function makeBarOption(items, labelKey, color1, color2) {
    const reversed = [...items].reverse()
    return {
      tooltip: {
        ...glassTooltip(t),
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
      },
      grid: { left: 120, right: 30, top: 10, bottom: 20 },
      xAxis: { type: 'value', ...axisStyle(t) },
      yAxis: {
        type: 'category',
        data: reversed.map(d => d[labelKey]),
        ...axisStyle(t),
        axisLabel: { color: ct.secondary, fontSize: 12 },
      },
      series: [{
        type: 'bar',
        data: reversed.map(d => d.interactions),
        itemStyle: {
          borderRadius: [0, 6, 6, 0],
          color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
            colorStops: [
              { offset: 0, color: color1 },
              { offset: 1, color: color2 },
            ]
          }
        },
        barMaxWidth: 22,
        animationDuration: 1000,
        animationEasing: 'cubicOut',
      }]
    }
  }

  function makePieOption(items, labelKey) {
    return {
      tooltip: {
        ...glassTooltip(t),
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)'
      },
      series: [{
        type: 'pie',
        radius: ['35%', '65%'],
        itemStyle: {
          borderRadius: 6,
          borderColor: ct.pieBorder,
          borderWidth: 2,
        },
        label: { color: ct.label, fontSize: 12 },
        labelLine: { lineStyle: { color: ct.labelLine } },
        emphasis: {
          itemStyle: { shadowBlur: 16, shadowColor: 'rgba(96,165,250,0.4)' }
        },
        data: items.map((d, i) => ({
          name: d[labelKey],
          value: d.interactions,
          itemStyle: { color: PALETTE[i % PALETTE.length] },
        })),
        animationType: 'scale',
        animationDuration: 1000,
      }]
    }
  }

  $: sourceOption  = trafficData && t ? makeBarOption(trafficData.source,  'utm_source',  '#f59e0b', '#fbbf24') : {}
  $: mediumOption  = trafficData && t ? makeBarOption(trafficData.medium,  'utm_medium',  '#8b5cf6', '#a78bfa') : {}
  $: campaignOption = trafficData && t ? makeBarOption(trafficData.campaign, 'utm_campaign', '#ec4899', '#f472b6') : {}
  $: platformOption = trafficData && t ? makePieOption(trafficData.ad_platform, 'ad_platform') : {}
</script>

<div class="page">
  {#if error}
    <Card title="Fuentes de Tráfico">
      <p class="error">{error}</p>
    </Card>
  {:else if !trafficData}
    <Card title="Fuentes de Tráfico"><Loader /></Card>
  {:else}
    <div class="grid">
      <Card title="UTM Source">
        <Chart option={sourceOption} height="320px" />
      </Card>
      <Card title="UTM Medium">
        <Chart option={mediumOption} height="320px" />
      </Card>
      <Card title="UTM Campaign">
        <Chart option={campaignOption} height="320px" />
      </Card>
      <Card title="Plataforma de Anuncio">
        <Chart option={platformOption} height="320px" />
      </Card>
    </div>
  {/if}
</div>

<style>
  .page { display: flex; flex-direction: column; gap: 20px; }
  .grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
  .error { color: var(--error); font-size: 14px; }
</style>
