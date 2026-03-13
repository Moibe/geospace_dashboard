<script>
  import { theme, toggleTheme } from './theme.js'
  import Sidebar from './components/Sidebar.svelte'
  import ReportRecent from './pages/ReportRecent.svelte'
  import ReportCountry from './pages/ReportCountry.svelte'
  import ReportType from './pages/ReportType.svelte'
  import ReportTime from './pages/ReportTime.svelte'
  import ReportJourney from './pages/ReportJourney.svelte'
  import ReportTraffic from './pages/ReportTraffic.svelte'
  import Ask from './pages/Ask.svelte'

  let activePage = 'recent'
</script>

<div class="shell" class:light={$theme === 'light'}>
  <Sidebar bind:active={activePage} onToggleTheme={toggleTheme} currentTheme={$theme} />

  <main>
    {#if activePage === 'recent'}
      <ReportRecent />
    {:else if activePage === 'country'}
      <ReportCountry />
    {:else if activePage === 'type'}
      <ReportType />
    {:else if activePage === 'time'}
      <ReportTime />
    {:else if activePage === 'journey'}
      <ReportJourney />
    {:else if activePage === 'traffic'}
      <ReportTraffic />
    {:else if activePage === 'ask'}
      <Ask />
    {/if}
  </main>
</div>

<style>
  :global(*) {
    box-sizing: border-box;
  }

  :global(body) {
    margin: 0;
    padding: 0;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    overflow: hidden;
  }

  :global(html) {
    height: 100%;
  }

  /* ── Dark theme (default) ── */
  .shell {
    --bg: linear-gradient(135deg, #070d1a 0%, #0a1e3d 40%, #0f2b52 70%, #163a6b 100%);
    --card-bg: rgba(255, 255, 255, 0.05);
    --card-border: rgba(255, 255, 255, 0.08);
    --card-hover-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
    --card-backdrop: blur(24px);
    --sidebar-bg: rgba(255, 255, 255, 0.06);
    --sidebar-border: rgba(255, 255, 255, 0.08);
    --text-primary: #e2eafc;
    --text-secondary: rgba(255, 255, 255, 0.55);
    --text-muted: rgba(255, 255, 255, 0.4);
    --text-hover: rgba(255, 255, 255, 0.85);
    --accent: #60a5fa;
    --accent-bg: rgba(96, 165, 250, 0.15);
    --accent-text: #93c5fd;
    --accent-border: rgba(96, 165, 250, 0.2);
    --btn-hover-bg: rgba(255, 255, 255, 0.08);
    --input-bg: rgba(255, 255, 255, 0.06);
    --input-border: rgba(255, 255, 255, 0.12);
    --input-focus-border: rgba(96, 165, 250, 0.5);
    --input-focus-shadow: 0 0 0 3px rgba(96, 165, 250, 0.12);
    --code-bg: rgba(0, 0, 0, 0.3);
    --table-header-bg: rgba(255, 255, 255, 0.06);
    --table-border: rgba(255, 255, 255, 0.08);
    --table-row-hover: rgba(255, 255, 255, 0.03);
    --scrollbar-thumb: rgba(255, 255, 255, 0.1);
    --scrollbar-hover: rgba(255, 255, 255, 0.2);
    --error: #f87171;

    width: 100vw;
    height: 100vh;
    display: flex;
    background: var(--bg);
    transition: background 0.3s ease;
  }

  /* ── Light theme (GA-style) ── */
  .shell.light {
    --bg: #f0f2f5;
    --card-bg: #ffffff;
    --card-border: #e0e0e0;
    --card-hover-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    --card-backdrop: none;
    --sidebar-bg: #ffffff;
    --sidebar-border: #e0e0e0;
    --text-primary: #1a1a2e;
    --text-secondary: #5f6368;
    --text-muted: #9aa0a6;
    --text-hover: #1a1a2e;
    --accent: #1a73e8;
    --accent-bg: rgba(26, 115, 232, 0.08);
    --accent-text: #1a73e8;
    --accent-border: rgba(26, 115, 232, 0.2);
    --btn-hover-bg: rgba(0, 0, 0, 0.04);
    --input-bg: #f8f9fa;
    --input-border: #dadce0;
    --input-focus-border: #1a73e8;
    --input-focus-shadow: 0 0 0 3px rgba(26, 115, 232, 0.12);
    --code-bg: #f1f3f4;
    --table-header-bg: #f8f9fa;
    --table-border: #e8eaed;
    --table-row-hover: #f8f9fa;
    --scrollbar-thumb: rgba(0, 0, 0, 0.15);
    --scrollbar-hover: rgba(0, 0, 0, 0.25);
    --error: #d93025;
  }

  main {
    flex: 1;
    overflow-y: auto;
    padding: 32px;
  }

  main::-webkit-scrollbar { width: 6px; }
  main::-webkit-scrollbar-track { background: transparent; }
  main::-webkit-scrollbar-thumb {
    background: var(--scrollbar-thumb);
    border-radius: 3px;
  }
  main::-webkit-scrollbar-thumb:hover {
    background: var(--scrollbar-hover);
  }
</style>
