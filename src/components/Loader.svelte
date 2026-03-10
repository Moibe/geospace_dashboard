<script>
  export let message = 'Cargando datos...'
</script>

<div class="loader">
  <div class="spinner"></div>
  <p>{message}</p>
</div>

<style>
  .loader {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    padding: 48px;
  }

  .spinner {
    width: 36px;
    height: 36px;
    border: 3px solid var(--card-border);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  p {
    color: var(--text-muted);
    font-size: 14px;
    margin: 0;
  }
</style>
