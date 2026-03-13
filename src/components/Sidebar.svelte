<script>
  import { refreshData } from '../api.js'

  export let active = 'country'
  export let onToggleTheme = () => {}
  export let currentTheme = 'dark'

  const items = [
    { id: 'recent',  label: 'Recientes',      icon: '🕐' },
    { id: 'country', label: 'Por País',      icon: '🌍' },
    { id: 'type',    label: 'Por Tipo',       icon: '📊' },
    { id: 'time',    label: 'Tiempos',        icon: '⏱️' },
    { id: 'journey', label: 'Caminos',        icon: '🛤️' },
    { id: 'traffic', label: 'Tráfico',        icon: '📡' },
    { id: 'ask',     label: 'Preguntar',      icon: '💬' },
  ]

  let refreshing = false
  let toast = null   // { type: 'ok' | 'err', msg: string }
  let toastTimer

  async function handleRefresh() {
    if (refreshing) return
    refreshing = true
    clearTimeout(toastTimer)
    toast = null
    try {
      await refreshData()
      toast = { type: 'ok', msg: 'Datos actualizados' }
    } catch (e) {
      toast = { type: 'err', msg: 'Error al actualizar' }
    } finally {
      refreshing = false
      toastTimer = setTimeout(() => { toast = null }, 3000)
    }
  }
</script>

<nav>
  <div class="logo">
    <span class="logo-icon">◈</span>
    <span class="logo-text">GeoSpace</span>
  </div>

  <ul>
    {#each items as item}
      <li>
        <button
          class:active={active === item.id}
          on:click={() => active = item.id}
        >
          <span class="icon">{item.icon}</span>
          <span class="label">{item.label}</span>
        </button>
      </li>
    {/each}
  </ul>

  <div class="spacer"></div>

  <div class="bottom-actions">
    <button class="refresh-btn" on:click={handleRefresh} disabled={refreshing}>
      <span class="icon" class:spinning={refreshing}>↻</span>
      <span class="label">{refreshing ? 'Actualizando…' : 'Actualizar datos'}</span>
    </button>

    {#if toast}
      <div class="toast" class:toast-ok={toast.type === 'ok'} class:toast-err={toast.type === 'err'}>
        {toast.type === 'ok' ? '✓' : '✕'} {toast.msg}
      </div>
    {/if}

    <button class="theme-toggle" on:click={onToggleTheme}>
      <span class="icon">{currentTheme === 'dark' ? '☀️' : '🌙'}</span>
      <span class="label">{currentTheme === 'dark' ? 'Modo Claro' : 'Modo Oscuro'}</span>
    </button>
  </div>
</nav>

<style>
  nav {
    width: 220px;
    min-height: 100vh;
    background: var(--sidebar-bg);
    backdrop-filter: blur(20px);
    border-right: 1px solid var(--sidebar-border);
    display: flex;
    flex-direction: column;
    padding: 24px 0;
    flex-shrink: 0;
    transition: background 0.3s ease, border-color 0.3s ease;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 24px 32px;
    border-bottom: 1px solid var(--sidebar-border);
    margin-bottom: 16px;
  }

  .logo-icon {
    font-size: 24px;
    color: var(--accent);
  }

  .logo-text {
    font-size: 20px;
    font-weight: 700;
    color: var(--text-primary);
    letter-spacing: 0.5px;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .spacer { flex: 1; }

  .bottom-actions {
    padding: 0 12px;
    border-top: 1px solid var(--sidebar-border);
    padding-top: 12px;
    margin-top: 8px;
  }

  button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border: none;
    border-radius: 10px;
    background: transparent;
    color: var(--text-secondary);
    font-size: 14px;
    font-family: inherit;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  button:hover {
    background: var(--btn-hover-bg);
    color: var(--text-hover);
  }

  button.active {
    background: var(--accent-bg);
    color: var(--accent-text);
    font-weight: 600;
    box-shadow: inset 0 0 0 1px var(--accent-border);
  }

  .theme-toggle {
    font-size: 13px;
  }

  .refresh-btn {
    font-size: 13px;
    margin-bottom: 4px;
  }

  .refresh-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .spinning {
    display: inline-block;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .toast {
    margin: 4px 4px 8px;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    animation: fadeIn 0.2s ease;
  }

  .toast-ok {
    background: rgba(52, 211, 153, 0.15);
    color: #34d399;
    border: 1px solid rgba(52, 211, 153, 0.25);
  }

  .toast-err {
    background: rgba(248, 113, 113, 0.15);
    color: var(--error);
    border: 1px solid rgba(248, 113, 113, 0.25);
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(4px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .icon {
    font-size: 18px;
    width: 24px;
    text-align: center;
  }

  .label {
    white-space: nowrap;
  }
</style>
