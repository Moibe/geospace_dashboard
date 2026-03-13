<script>
  import { onMount } from 'svelte'
  import Card from '../components/Card.svelte'
  import Loader from '../components/Loader.svelte'
  import { fetchReport } from '../api.js'
  import { ENDPOINTS } from '../config.js'

  let data = null
  let error = null
  let topN = 50
  let loading = false

  const options = [10, 25, 50, 100, 200, 500]

  async function load() {
    loading = true
    error = null
    data = null
    try {
      const res = await fetchReport(ENDPOINTS.recent, { top_n: topN })
      data = Array.isArray(res) ? res : (res.data ?? res.results ?? Object.values(res)[0])
    } catch (e) {
      error = e.message
    } finally {
      loading = false
    }
  }

  onMount(load)

  $: columns = data && data.length ? Object.keys(data[0]) : []
</script>

<div class="page">
  <Card>
    <div class="header">
      <div class="header-left">
        <h2>Interacciones Recientes</h2>
        <p class="subtitle">Últimas interacciones registradas, de más nueva a más antigua.</p>
      </div>
      <div class="controls">
        <label for="top-n">Mostrar</label>
        <select id="top-n" bind:value={topN} on:change={load}>
          {#each options as opt}
            <option value={opt}>{opt}</option>
          {/each}
        </select>
        <span class="control-suffix">registros</span>
      </div>
    </div>
  </Card>

  {#if loading}
    <Loader />
  {:else if error}
    <Card>
      <p class="error">⚠ {error}</p>
    </Card>
  {:else if data && data.length}
    <Card>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              {#each columns as col}
                <th>{col}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each data as row, i}
              <tr class:alt={i % 2 === 1}>
                {#each columns as col}
                  <td>{row[col] ?? '—'}</td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <p class="count">{data.length} registros</p>
    </Card>
  {:else if data}
    <Card><p class="empty">No hay datos disponibles.</p></Card>
  {/if}
</div>

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: 100%;
  }

  .header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
  }

  h2 {
    margin: 0 0 4px;
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  .subtitle {
    margin: 0;
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  .controls {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  select {
    background: var(--input-bg, var(--card-bg));
    color: var(--text-primary);
    border: 1px solid var(--input-border, var(--card-border));
    border-radius: 6px;
    padding: 4px 8px;
    font-size: 0.85rem;
    cursor: pointer;
  }

  select:focus {
    outline: none;
    border-color: var(--accent);
  }

  .table-wrap {
    overflow-x: auto;
    overflow-y: auto;
    max-height: 55vh;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.82rem;
    white-space: nowrap;
  }

  thead {
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--card-bg);
  }

  th {
    text-align: left;
    padding: 8px 14px;
    color: var(--text-muted);
    font-weight: 600;
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border-bottom: 1px solid var(--card-border);
  }

  td {
    padding: 7px 14px;
    color: var(--text-primary);
    border-bottom: 1px solid var(--card-border);
    max-width: 260px;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  tr.alt td {
    background: rgba(255, 255, 255, 0.02);
  }

  :global(.shell.light) tr.alt td {
    background: rgba(0, 0, 0, 0.02);
  }

  tr:hover td {
    background: rgba(99, 179, 237, 0.08);
  }

  .count {
    margin: 10px 0 0;
    font-size: 0.78rem;
    color: var(--text-muted);
    text-align: right;
  }

  .error {
    color: var(--error, #fc8181);
    margin: 0;
  }

  .empty {
    color: var(--text-muted);
    margin: 0;
  }
</style>
