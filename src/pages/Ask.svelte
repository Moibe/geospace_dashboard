<script>
  import { onMount } from 'svelte'
  import Card from '../components/Card.svelte'
  import Chart from '../components/Chart.svelte'
  import Loader from '../components/Loader.svelte'
  import { askQuestion } from '../api.js'
  import { autoChart } from '../auto-chart.js'
  import { ensureWorldMap } from '../world-map.js'

  onMount(() => { ensureWorldMap() })

  let question = ''
  let loading = false
  let result = null
  let error = null
  let chartOption = null
  let history = []

  function buildPrompt(raw) {
    if (history.length === 0) return raw

    const last = history[history.length - 1]
    let ctx = `Pregunta anterior: "${last.question}"`
    if (last.sql) ctx += ` | SQL generado: ${last.sql}`
    return `${ctx}\nNueva pregunta: ${raw}`
  }

  async function handleSubmit() {
    if (!question.trim() || loading) return
    const raw = question.trim()
    loading = true
    error = null
    result = null
    chartOption = null
    try {
      const prompt = buildPrompt(raw)
      result = await askQuestion(prompt)
      history = [...history, { question: raw, sql: result.sql }]
      if (result.data && result.data.length > 0) {
        chartOption = autoChart(result.data)
      }
    } catch (e) {
      error = e.message
    } finally {
      loading = false
    }
  }

  function handleKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }
</script>

<div class="page">
  <Card title="Pregunta a tu Base de Datos" subtitle="Escribe en lenguaje natural y obtén respuestas con SQL y datos">
    <div class="input-area">
      <input
        type="text"
        bind:value={question}
        on:keydown={handleKeydown}
        placeholder="Ej: ¿Cuántos usuarios hay de México?"
        disabled={loading}
      />
      <button on:click={handleSubmit} disabled={loading || !question.trim()}>
        {loading ? '...' : '→'}
      </button>
    </div>
  </Card>

  {#if loading}
    <Card><Loader message="Consultando..." /></Card>
  {/if}

  {#if error}
    <Card title="Error">
      <p class="error">{error}</p>
    </Card>
  {/if}

  {#if result}
    <div class="results">
      {#if result.sql}
        <Card title="SQL Generado">
          <pre class="sql">{result.sql}</pre>
        </Card>
      {/if}

      {#if chartOption}
        <Card title="Visualización">
          <Chart option={chartOption} height={chartOption._chartType === 'map' ? '480px' : '380px'} />
        </Card>
      {/if}

      {#if result.data && result.data.length > 0}
        <Card title="Datos" subtitle="{result.data.length} filas">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  {#each Object.keys(result.data[0]) as col}
                    <th>{col}</th>
                  {/each}
                </tr>
              </thead>
              <tbody>
                {#each result.data as row}
                  <tr>
                    {#each Object.values(row) as val}
                      <td>{val ?? '-'}</td>
                    {/each}
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        </Card>
      {/if}

      {#if result.summary}
        <Card title="Resumen">
          <p class="summary">{result.summary}</p>
        </Card>
      {/if}
    </div>
  {/if}
</div>

<style>
  .page {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .input-area {
    display: flex;
    gap: 12px;
    margin-top: 4px;
  }

  input {
    flex: 1;
    padding: 14px 18px;
    border: 1px solid var(--input-border);
    border-radius: 12px;
    background: var(--input-bg);
    color: var(--text-primary);
    font-size: 15px;
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }

  input::placeholder {
    color: var(--text-muted);
  }

  input:focus {
    border-color: var(--input-focus-border);
    box-shadow: var(--input-focus-shadow);
  }

  .input-area button {
    padding: 14px 22px;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, #3b82f6, #60a5fa);
    color: white;
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
    transition: transform 0.15s, opacity 0.2s;
  }

  .input-area button:hover:not(:disabled) {
    transform: scale(1.04);
  }

  .input-area button:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .results {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .sql {
    margin: 0;
    padding: 16px;
    background: var(--code-bg);
    border-radius: 10px;
    color: var(--accent-text);
    font-family: 'Fira Code', 'Consolas', monospace;
    font-size: 13px;
    line-height: 1.6;
    overflow-x: auto;
    white-space: pre-wrap;
  }

  .table-wrap {
    overflow-x: auto;
    border-radius: 10px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }

  th {
    text-align: left;
    padding: 10px 14px;
    background: var(--table-header-bg);
    color: var(--text-secondary);
    font-weight: 600;
    border-bottom: 1px solid var(--table-border);
    white-space: nowrap;
  }

  td {
    padding: 8px 14px;
    color: var(--text-secondary);
    border-bottom: 1px solid var(--table-border);
  }

  tr:hover td {
    background: var(--table-row-hover);
  }

  .summary {
    color: var(--text-secondary);
    font-size: 15px;
    line-height: 1.7;
    margin: 0;
  }

  .error { color: var(--error); font-size: 14px; }
</style>
