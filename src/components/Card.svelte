<script>
  export let title = ''
  export let subtitle = ''
</script>

<div class="card">
  {#if title}
    <div class="card-header">
      <h2>{title}</h2>
      {#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
    </div>
  {/if}
  <div class="card-body">
    <slot />
  </div>
</div>

<style>
  .card {
    background: var(--card-bg);
    backdrop-filter: var(--card-backdrop);
    border: 1px solid var(--card-border);
    border-radius: 16px;
    overflow: hidden;
    transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.3s ease;
  }

  .card:hover {
    transform: translateY(-2px);
    box-shadow: var(--card-hover-shadow);
  }

  .card-header {
    padding: 20px 24px 0;
  }

  h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: 0.3px;
  }

  .subtitle {
    margin: 4px 0 0;
    font-size: 13px;
    color: var(--text-muted);
  }

  .card-body {
    padding: 16px 24px 20px;
  }
</style>
