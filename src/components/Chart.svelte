<script>
  import { onMount, onDestroy } from 'svelte'
  import * as echarts from 'echarts'

  export let option = {}
  export let height = '400px'

  let container
  let chart

  function initChart() {
    if (!container) return
    chart = echarts.init(container, null, { renderer: 'canvas' })
    chart.setOption(option)
  }

  $: if (chart && option) {
    chart.setOption(option, true)
  }

  onMount(() => {
    initChart()
    const ro = new ResizeObserver(() => chart?.resize())
    ro.observe(container)
    return () => ro.disconnect()
  })

  onDestroy(() => {
    chart?.dispose()
  })
</script>

<div bind:this={container} class="chart" style="height: {height}"></div>

<style>
  .chart {
    width: 100%;
  }
</style>
