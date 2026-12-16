/* ============================== STYLES ============================== */

export const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

:root {
  --bg: #090506;
  --surface: #141011;
  --surface-2: #1e191a;
  --input-surface: #1e191a;
  --border: #404445;
  --slate: #404445;
  --brick: #912614;
  --vermilion: #cb2d22;
  --text: #F2F1F7;
  --text-dim: #A6A3BE;
  --text-faint: #6f6664;
  --perfection: #8B5CF6;
  --goodtogo: #22C55E;
  --mid: #EAB308;
  --skipit: #cb2d22;
  --font-display: 'Georgia', serif;
  --font-body: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --radius: 6px;
}

* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; width: 100%; overflow-x: hidden; background: var(--bg); }
.bf-root { min-height: 100vh; width: 100%; display: flex; flex-direction: column; background: var(--bg); color: var(--text); font-family: var(--font-body); }
.main-content { flex: 1; width: 100%; }
.bf-root button { font-family: inherit; }
.bf-root input, .bf-root select { font-family: inherit; }
.bf-root *:focus-visible { outline: 2px solid var(--vermilion); outline-offset: 2px; border-radius: 4px; }
.bf-root ::selection { background: var(--vermilion); color: #fff; }

@keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes slideUp { from { transform: translateY(24px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
@keyframes floatGlow { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(25px, -15px); } }

.navbar { position: sticky; top: 0; z-index: 40; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); background: rgba(9, 5, 6, 0.85); border-bottom: 1px solid var(--border); width: 100%; }
.navbar-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 32px; max-width: 100%; width: 100%; margin: 0; }
.brand { background: none; border: none; cursor: pointer; display: flex; align-items: baseline; gap: 8px; padding: 0; }
.brand-mark { font-family: var(--font-display); font-weight: 700; font-size: 1.65rem; letter-spacing: 0.02em; color: var(--text); }
.brand-mark em { font-style: italic; color: var(--vermilion); }
.brand-tag { font-family: var(--font-mono); font-size: 0.62rem; letter-spacing: 0.08em; color: var(--text-dim); text-transform: uppercase; border-left: 1px solid var(--border); padding-left: 8px; }
.nav-links { display: flex; gap: 4px; }
.nav-link { background: none; border: none; color: var(--text-dim); font-weight: 600; font-size: 0.9rem; padding: 8px 14px; border-radius: 999px; cursor: pointer; transition: color 0.15s ease, background 0.15s ease; }
.nav-link:hover { color: var(--text); }
.nav-link.active { color: var(--text); background: var(--surface-2); }
.navbar-actions { display: flex; align-items: center; gap: 10px; }

.search-box { position: relative; display: flex; align-items: center; }
.search-box:not(.static) input {
  width: 0; opacity: 0; padding: 0; margin-left: 0; border: 1px solid var(--border);
  background: var(--surface); color: var(--text); border-radius: 999px; font-size: 0.85rem;
  transition: width 0.25s ease, opacity 0.2s ease, padding 0.25s ease, margin-left 0.25s ease;
}
.search-box.open:not(.static) input, .search-box:not(.static) input:focus {
  width: 220px; opacity: 1; padding: 8px 14px; margin-left: 8px;
}
.search-box.static { background: var(--surface); border: 1px solid var(--border); border-radius: 999px; padding: 0 14px; gap: 8px; flex: 1; max-width: 380px; }
.search-box.static input { flex: 1; border: none; background: transparent; color: var(--text); padding: 11px 0; font-size: 0.9rem; }
.search-box input::placeholder { color: var(--text-dim); }
.search-box input:focus { outline: none; }
.search-box svg { color: var(--text-dim); flex-shrink: 0; }

.icon-btn { position: relative; display: inline-flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 999px; border: 1px solid transparent; background: transparent; color: var(--text-dim); cursor: pointer; transition: background 0.15s ease, color 0.15s ease; }
.icon-btn:hover { background: var(--surface-2); color: var(--text); }
.badge { position: absolute; top: -2px; right: -2px; background: var(--vermilion); color: #fff; font-family: var(--font-mono); font-size: 0.62rem; min-width: 16px; height: 16px; border-radius: 999px; display: flex; align-items: center; justify-content: center; padding: 0 4px; }

.profile-menu-wrap { position: relative; }
.user-chip { display: flex; align-items: center; gap: 8px; background: var(--surface); border: 1px solid var(--border); border-radius: 999px; padding: 5px 14px 5px 6px; cursor: pointer; color: var(--text); transition: border-color 0.15s ease; }
.user-chip:hover { border-color: var(--vermilion); }
.user-avatar { width: 26px; height: 26px; border-radius: 50%; background: linear-gradient(135deg, var(--brick), var(--vermilion)); display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 0.95rem; flex-shrink: 0; font-weight: 700; }
.user-name { font-size: 0.82rem; font-weight: 600; white-space: nowrap; }
.profile-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  width: 210px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 6px;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.85);
  z-index: 60;
  animation: fadeIn 0.15s ease both;
}
.dropdown-header {
  padding: 8px 12px 10px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 4px;
}
.dropdown-header strong { display: block; font-size: 0.88rem; color: var(--text); }
.dropdown-header span { display: block; font-size: 0.74rem; color: var(--text-dim); font-family: var(--font-mono); }
.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  color: var(--text);
  font-size: 0.85rem;
  font-weight: 600;
  padding: 10px 12px;
  border-radius: 9px;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s ease;
}
.dropdown-item:hover { background: var(--surface-2); }
.dropdown-item.danger { color: var(--vermilion); }
.btn-signin { display: inline-flex; align-items: center; gap: 6px; background: linear-gradient(135deg, var(--brick), var(--vermilion)); color: #fff; border: none; border-radius: 999px; padding: 9px 18px; font-weight: 700; font-size: 0.85rem; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease; white-space: nowrap; }
.btn-signin:hover { transform: translateY(-1px); box-shadow: 0 6px 20px -6px rgba(203, 45, 34, 0.6); }

.hero-home { position: relative; max-width: 1440px; width: 100%; margin: 0 auto; padding: 56px 32px 72px; display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 44px; align-items: center; overflow: hidden; }
.hero-glow { position: absolute; width: 440px; height: 440px; border-radius: 50%; filter: blur(120px); opacity: 0.28; pointer-events: none; z-index: 0; animation: floatGlow 14s ease-in-out infinite; }
.glow-a { background: var(--brick); top: -140px; left: -100px; }
.glow-b { background: var(--vermilion); bottom: -160px; right: -80px; animation-delay: -6s; }
.hero-copy { position: relative; z-index: 1; }
.hero-eyebrow { font-family: var(--font-mono); font-size: 0.72rem; letter-spacing: 0.18em; color: var(--vermilion); text-transform: uppercase; margin: 0 0 14px; animation: fadeUp 0.6s ease both; }
.hero-title { font-family: var(--font-display); font-size: clamp(2.6rem, 6.5vw, 4.6rem); line-height: 1.06; margin: 0 0 18px; font-weight: 600; animation: fadeUp 0.6s ease 0.08s both; }
.hero-title i { font-style: italic; color: var(--vermilion); }
.hero-sub { color: var(--text-dim); font-size: 1rem; line-height: 1.6; max-width: 480px; margin: 0 0 28px; animation: fadeUp 0.6s ease 0.16s both; }
.hero-cta-row { display: flex; gap: 14px; flex-wrap: wrap; animation: fadeUp 0.6s ease 0.24s both; }

.btn-primary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: linear-gradient(135deg, var(--brick), var(--vermilion)); color: #fff; border: none; border-radius: 999px; padding: 13px 26px; font-weight: 700; font-size: 0.92rem; cursor: pointer; transition: transform 0.15s ease, box-shadow 0.15s ease; }
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 10px 28px -6px rgba(203, 45, 34, 0.55); }
.btn-primary.sm { padding: 9px 18px; font-size: 0.82rem; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }
.btn-ghost { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: transparent; border: 1px solid var(--border); color: var(--text); border-radius: 999px; padding: 13px 26px; font-weight: 600; font-size: 0.92rem; cursor: pointer; transition: background 0.15s ease, border-color 0.15s ease; }
.btn-ghost:hover { background: var(--surface-2); border-color: var(--text-dim); }
.btn-ghost.sm { padding: 9px 18px; font-size: 0.82rem; }

.spotlight-card { position: relative; z-index: 1; display: flex; gap: 20px; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 20px; animation: fadeUp 0.7s ease 0.2s both; }
.spotlight-poster { position: relative; flex: 0 0 130px; aspect-ratio: 2/3; border-radius: 10px; background-size: cover; background-position: center; overflow: hidden; display: flex; align-items: center; justify-content: center; }
.spotlight-info { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.spotlight-eyebrow { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 0.66rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--vermilion); }
.spotlight-title { font-family: var(--font-display); font-size: 1.6rem; font-weight: 600; line-height: 1.1; margin: 0; }
.spotlight-meta { font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.03em; margin: 0 0 4px; }
.spotlight-actions { display: flex; gap: 10px; margin-top: 8px; flex-wrap: wrap; }

.rail { max-width: 1440px; width: 100%; margin: 0 auto; padding: 32px; }
.rail-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.rail-title { font-family: var(--font-display); font-size: 1.45rem; font-weight: 600; letter-spacing: 0.01em; margin: 0; }
.rail-arrows { display: flex; gap: 8px; }
.rail-arrows button { width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--border); background: var(--surface); color: var(--text); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.15s ease; }
.rail-arrows button:hover { background: var(--surface-2); }
.rail-track { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x proximity; padding-bottom: 6px; scrollbar-width: none; }
.rail-track::-webkit-scrollbar { display: none; }
.rail-track .poster-card { flex: 0 0 165px; scroll-snap-align: start; }

.poster-card { position: relative; aspect-ratio: 2/3; border-radius: 10px; overflow: hidden; background: var(--surface); border: 1px solid var(--border); }
.poster { position: absolute; inset: 0; width: 100%; height: 100%; border: none; padding: 0; margin: 0; cursor: pointer; display: flex; align-items: flex-end; text-align: left; background-size: cover; background-position: center; }
.poster-scrim { position: absolute; left: 0; right: 0; bottom: 0; height: 62%; background: linear-gradient(to top, rgba(9, 5, 6, 0.95), transparent); pointer-events: none; }
.poster-info { position: relative; z-index: 2; padding: 10px; display: flex; flex-direction: column; gap: 4px; width: 100%; }
.poster-title { font-family: var(--font-display); font-size: 0.98rem; font-weight: 600; line-height: 1.15; color: #fff; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.poster-meta-row { display: flex; align-items: center; gap: 6px; }
.lean-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.poster-meta { font-family: var(--font-mono); font-size: 0.6rem; letter-spacing: 0.03em; color: rgba(255, 255, 255, 0.7); text-transform: uppercase; }
.poster-badge { position: absolute; top: 8px; left: 8px; z-index: 3; background: rgba(9, 5, 6, 0.85); border: 1px solid var(--border); color: var(--text); font-family: var(--font-mono); font-size: 0.56rem; letter-spacing: 0.05em; text-transform: uppercase; padding: 4px 8px; border-radius: 999px; }
.bookmark-btn { position: absolute; top: 8px; right: 8px; z-index: 3; width: 30px; height: 30px; border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.2); background: rgba(9, 5, 6, 0.65); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.15s ease, transform 0.15s ease; }
.bookmark-btn:hover { transform: scale(1.08); }
.bookmark-btn.active { background: linear-gradient(135deg, var(--brick), var(--vermilion)); border-color: transparent; }
.poster-uservote { position: absolute; bottom: 8px; right: 8px; z-index: 3; background: rgba(9, 5, 6, 0.85); border: 1px solid var(--border); border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; }

.meter-bar { display: flex; width: 100%; height: 8px; border-radius: 999px; overflow: hidden; background: var(--surface-2); }
.meter-seg { height: 100%; transition: width 0.4s ease; }
.meter-legend { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px 16px; margin-top: 10px; }
.meter-legend-item { display: flex; align-items: center; gap: 6px; font-size: 0.78rem; }
.meter-legend-emoji { font-size: 0.9rem; }
.meter-legend-label { color: var(--text-dim); flex: 1; }
.meter-legend-pct { font-family: var(--font-mono); font-weight: 700; }
.meter-buttons { display: flex; flex-wrap: wrap; gap: 10px; }
.meter-btn { display: flex; flex-direction: column; align-items: center; gap: 4px; flex: 1 1 100px; padding: 12px 8px; border-radius: 10px; border: 1.5px solid var(--border); background: var(--surface); color: var(--text-dim); cursor: pointer; transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease, color 0.15s ease; }
.meter-btn:hover { transform: translateY(-2px); }
.meter-btn-emoji { font-size: 1.3rem; }
.meter-btn-label { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.03em; }
.meter-btn.selected { border-color: var(--verdict-color); background: var(--verdict-color); color: #fff; }

.upcoming-banner { background: var(--surface); border: 1px dashed var(--border); border-radius: 12px; padding: 18px 20px; display: flex; align-items: center; gap: 14px; margin-top: 10px; color: var(--text-dim); font-size: 0.9rem; }
.upcoming-banner-icon { color: var(--vermilion); flex-shrink: 0; }

.rewind-banner { max-width: 1440px; width: calc(100% - 64px); margin: 12px auto 60px; padding: 28px 32px; border-radius: 16px; background: linear-gradient(120deg, rgba(145, 38, 20, 0.22), rgba(203, 45, 34, 0.14)); border: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 20px; cursor: pointer; transition: transform 0.15s ease, border-color 0.15s ease; flex-wrap: wrap; text-align: left; }
.rewind-banner:hover { transform: translateY(-2px); border-color: var(--vermilion); }
.rewind-eyebrow { font-family: var(--font-mono); font-size: 0.66rem; letter-spacing: 0.14em; color: var(--vermilion); text-transform: uppercase; }
.rewind-copy h2 { font-family: var(--font-display); font-size: 1.8rem; font-weight: 600; margin: 6px 0; }
.rewind-copy p { color: var(--text-dim); margin: 0; max-width: 480px; font-size: 0.92rem; }
.rewind-cta { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; white-space: nowrap; color: var(--vermilion); }

.discover { max-width: 1440px; width: 100%; margin: 0 auto; padding: 36px 32px 80px; }
.discover-head { margin-bottom: 24px; }
.page-title { font-family: var(--font-display); font-size: 2.4rem; font-weight: 600; margin: 0 0 4px; }
.page-sub { color: var(--text-dim); font-size: 0.9rem; margin: 0; }
.discover-controls { display: flex; gap: 12px; margin-bottom: 18px; flex-wrap: wrap; }
.sort-select { background: var(--surface); border: 1px solid var(--border); color: var(--text); border-radius: 999px; padding: 0 16px; font-size: 0.85rem; cursor: pointer; }
.type-pills { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
.pill { background: var(--surface); border: 1px solid var(--border); color: var(--text-dim); padding: 8px 18px; border-radius: 999px; font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: all 0.15s ease; }
.pill.active { background: linear-gradient(135deg, var(--brick), var(--vermilion)); color: #fff; border-color: transparent; }
.genre-chips { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 10px; margin-bottom: 20px; scrollbar-width: none; }
.genre-chips::-webkit-scrollbar { display: none; }
.chip { flex-shrink: 0; background: transparent; border: 1px solid var(--border); color: var(--text-dim); padding: 7px 14px; border-radius: 999px; font-size: 0.78rem; cursor: pointer; transition: all 0.15s ease; white-space: nowrap; }
.chip.active { border-color: var(--vermilion); color: #fff; background: rgba(203, 45, 34, 0.2); }
.poster-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 18px; }
.empty-state { text-align: center; padding: 64px 20px; border: 1px dashed var(--border); border-radius: 16px; }
.empty-title { font-family: var(--font-display); font-size: 1.6rem; font-weight: 600; margin: 0 0 6px; }
.empty-sub { color: var(--text-dim); margin: 0 0 18px; }

/* ============================== MOCTALE 3-COLUMN PROFILE LAYOUT ============================== */
.moctale-profile {
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
  padding: 36px 32px 80px;
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr) 290px;
  gap: 28px;
  align-items: start;
}
.mp-sidebar-left {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 28px 22px;
  text-align: center;
  position: sticky;
  top: 84px;
}
.mp-avatar-large {
  width: 108px;
  height: 108px;
  border-radius: 50%;
  margin: 0 auto 16px;
  background: radial-gradient(circle at 30% 30%, #ff6b4a, var(--vermilion) 55%, #2a0a08 100%);
  box-shadow: 0 0 0 3px rgba(203, 45, 34, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-size: 2.8rem;
  font-weight: 700;
  color: #fff;
}
.mp-name { font-family: var(--font-display); font-size: 1.35rem; font-weight: 700; margin: 0 0 4px; }
.mp-handle { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-dim); display: block; margin-bottom: 18px; }
.mp-stats-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  padding: 14px 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  margin-bottom: 16px;
}
.mp-stat-box strong { display: block; font-size: 1.35rem; font-weight: 700; color: var(--text); }
.mp-stat-box span { display: block; font-size: 0.72rem; color: var(--text-dim); margin-top: 2px; }
.mp-meta-list { text-align: left; display: flex; flex-direction: column; gap: 8px; font-size: 0.8rem; color: var(--text-dim); margin-bottom: 18px; }
.mp-meta-row { display: flex; align-items: center; gap: 8px; }

.mp-center { min-width: 0; }
.mp-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 4px;
  margin-bottom: 20px;
}
.mp-tab-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 16px;
  border-radius: 9px;
  border: none;
  background: transparent;
  color: var(--text-dim);
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.15s ease;
}
.mp-tab-btn.active {
  background: var(--surface-2);
  color: var(--text);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.4);
}

.mp-review-item {
  display: flex;
  gap: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 14px;
  transition: border-color 0.15s ease;
}
.mp-review-item:hover { border-color: var(--text-dim); }
.mp-review-poster {
  width: 82px;
  aspect-ratio: 2/3;
  border-radius: 8px;
  background-size: cover;
  background-position: center;
  background-color: var(--surface-2);
  flex-shrink: 0;
  cursor: pointer;
}
.mp-review-body { flex: 1; min-width: 0; }
.mp-review-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 4px; }
.mp-review-title { font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; margin: 0; cursor: pointer; color: var(--text); }
.mp-review-title:hover { color: var(--vermilion); }
.mp-verdict-pill {
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
  flex-shrink: 0;
}
.mp-review-meta { font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); margin-bottom: 10px; }
.mp-review-text { margin: 0; font-size: 0.9rem; line-height: 1.55; color: var(--text); }

.collections-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}
.collection-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 18px;
  margin-bottom: 14px;
}
.collection-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.collection-title-wrap { display: flex; align-items: center; gap: 10px; }
.collection-title { font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; margin: 0; }
.visibility-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text-dim);
  cursor: pointer;
}
.visibility-badge.public { border-color: var(--goodtogo); color: var(--goodtogo); }
.collection-strip {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
}
.collection-strip::-webkit-scrollbar { display: none; }
.collection-mini-poster {
  flex: 0 0 92px;
  cursor: pointer;
  text-align: left;
  background: none;
  border: none;
  padding: 0;
  color: var(--text);
}
.collection-mini-img {
  width: 92px;
  aspect-ratio: 2/3;
  border-radius: 8px;
  background-size: cover;
  background-position: center;
  background-color: var(--surface-2);
  margin-bottom: 5px;
  border: 1px solid var(--border);
}
.collection-mini-name {
  font-size: 0.74rem;
  font-weight: 600;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.mp-sidebar-right {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 20px;
  position: sticky;
  top: 84px;
}
.mp-right-title { font-family: var(--font-display); font-size: 1.25rem; font-weight: 700; margin: 0 0 14px; }
.interested-list { display: flex; flex-direction: column; gap: 12px; }
.interested-item {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--surface-2);
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 8px;
  cursor: pointer;
  text-align: left;
  color: var(--text);
  width: 100%;
  transition: border-color 0.15s ease;
}
.interested-item:hover { border-color: var(--vermilion); }
.interested-thumb {
  width: 46px;
  aspect-ratio: 2/3;
  border-radius: 6px;
  background-size: cover;
  background-position: center;
  background-color: var(--bg);
  flex-shrink: 0;
}
.interested-info strong { display: block; font-size: 0.88rem; line-height: 1.25; margin-bottom: 3px; }
.interested-info span { display: block; font-size: 0.72rem; color: var(--text-dim); }

/* Collection Picker Modal */
.col-modal {
  position: relative;
  width: 100%;
  max-width: 420px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 18px;
  padding: 24px;
  animation: slideUp 0.25s ease both;
}
.col-checklist { display: flex; flex-direction: column; gap: 8px; max-height: 240px; overflow-y: auto; margin: 14px 0; }
.col-check-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  cursor: pointer;
  color: var(--text);
  font-size: 0.88rem;
  font-weight: 600;
}
.col-check-row.active { border-color: var(--vermilion); background: rgba(203, 45, 34, 0.14); }
.col-create-bar { display: flex; gap: 8px; margin-top: 12px; }
.col-create-bar input {
  flex: 1;
  background: var(--input-surface);
  border: 1px solid var(--border);
  color: var(--text);
  border-radius: 8px;
  padding: 9px 12px;
  font-size: 0.85rem;
}

/* Settings Page */
.settings-wrap { max-width: 680px; width: 100%; margin: 0 auto; padding: 36px 24px 80px; }
.settings-card { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 26px; margin-top: 20px; }

@media (max-width: 1080px) {
  .moctale-profile { grid-template-columns: 240px minmax(0, 1fr); }
  .mp-sidebar-right { grid-column: 1 / -1; position: static; }
}
@media (max-width: 760px) {
  .moctale-profile { grid-template-columns: 1fr; padding: 24px 16px 80px; }
  .mp-sidebar-left { position: static; }
}

.detail-section { margin-top: 28px; }
.detail-section-title { font-family: var(--font-display); font-size: 1.35rem; font-weight: 600; letter-spacing: 0.01em; margin: 0 0 8px; }
.detail-section-sub { color: var(--text-dim); font-size: 0.78rem; margin: 0 0 10px; }

.modal-overlay { position: fixed; inset: 0; z-index: 100; background: rgba(9, 5, 6, 0.75); backdrop-filter: blur(6px); display: flex; align-items: flex-end; justify-content: center; animation: fadeIn 0.2s ease both; }
@media (min-width: 768px) { .modal-overlay { align-items: center; padding: 24px; } }
.detail-close { position: absolute; top: 14px; right: 14px; z-index: 5; width: 36px; height: 36px; border-radius: 50%; background: rgba(9, 5, 6, 0.65); border: 1px solid rgba(255, 255, 255, 0.2); color: #fff; display: flex; align-items: center; justify-content: center; cursor: pointer; }

/* FULL-BLEED MOCTALE DETAIL LAYOUT */
.detail-page { width: 100%; max-width: 100%; margin: 0; padding: 0 0 80px; animation: fadeIn 0.25s ease both; }
.detail-hero-banner { position: relative; width: 100%; height: 66vh; min-height: 440px; max-height: 720px; overflow: hidden; background: #000; }
.detail-hero-backdrop-fallback { position: absolute; inset: 0; background-size: cover; background-position: center 20%; filter: blur(18px) brightness(0.55); transform: scale(1.1); }
.detail-hero-banner::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, var(--bg) 5%, rgba(9, 5, 6, 0.82) 34%, rgba(9, 5, 6, 0.15) 75%, rgba(9, 5, 6, 0.65) 100%); pointer-events: none; z-index: 2; }
.detail-page-back { position: absolute; top: 20px; left: 32px; z-index: 6; display: inline-flex; align-items: center; gap: 6px; background: rgba(9, 5, 6, 0.72); backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.18); color: var(--text); border-radius: 999px; padding: 8px 16px 8px 12px; font-weight: 600; font-size: 0.85rem; cursor: pointer; transition: background 0.15s ease; }
.detail-page-back:hover { background: var(--surface-2); }
.widescreen-trailer-container { position: relative; width: 100%; height: 100%; border-radius: 0; overflow: hidden; border: none; background: #000; margin: 0; }
.widescreen-trailer-iframe { position: absolute; top: 50%; left: 50%; width: 100vw; height: 136%; transform: translate(-50%, -50%); border: none; object-fit: cover; }
.trailer-overlay-bar { position: absolute; top: 20px; right: 32px; z-index: 6; display: flex; align-items: center; gap: 10px; pointer-events: none; }
.live-tag { background: rgba(9, 5, 6, 0.82); backdrop-filter: blur(8px); border: 1px solid rgba(255, 255, 255, 0.2); font-family: var(--font-mono); font-size: 0.68rem; padding: 6px 12px; border-radius: 999px; }
.sound-toggle-btn { pointer-events: auto; display: inline-flex; align-items: center; gap: 6px; background: rgba(9, 5, 6, 0.82); backdrop-filter: blur(8px); border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 999px; color: #fff; font-size: 0.75rem; font-weight: 600; padding: 6px 14px; cursor: pointer; }

.detail-layout { position: relative; z-index: 5; width: 100%; max-width: 1520px; margin: -155px auto 0; padding: 0 48px; display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 48px; align-items: start; }
.detail-main { min-width: 0; }
.detail-body { padding: 0; }
.detail-identity { display: flex; align-items: flex-end; gap: 28px; margin-bottom: 32px; }
.detail-poster-thumb { width: 170px; aspect-ratio: 2/3; border-radius: 12px; background-size: cover; background-position: center; background-color: var(--surface-2); border: 1px solid rgba(255, 255, 255, 0.16); box-shadow: 0 18px 40px rgba(0, 0, 0, 0.85); flex-shrink: 0; }
.detail-title { font-family: var(--font-display); font-size: clamp(2rem, 4vw, 3rem); font-weight: 700; line-height: 1.08; margin: 6px 0 10px; }
.detail-type { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text-dim); }
.detail-sidebar { display: flex; flex-direction: column; gap: 14px; padding-top: 72px; }
.sidebar-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px; }
.sidebar-release-box { background: rgba(20, 16, 17, 0.9); border: 1px solid var(--border); border-radius: 14px; padding: 14px 18px; display: flex; align-items: center; justify-content: space-between; }

@media (max-width: 960px) {
  .detail-layout { grid-template-columns: 1fr; margin-top: -90px; padding: 0 20px; gap: 28px; }
  .detail-sidebar { padding-top: 0; }
  .detail-poster-thumb { width: 125px; }
}

.review-form { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px; margin-top: 10px; }
.review-textarea { width: 100%; min-height: 90px; resize: vertical; background: var(--input-surface); border: 1px solid var(--border); color: var(--text); border-radius: 10px; padding: 12px 14px; font-family: inherit; font-size: 0.9rem; margin-bottom: 14px; }
.review-textarea:focus { outline: none; border-color: var(--vermilion); }
.review-form-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; flex-wrap: wrap; }
.review-form-hint { color: var(--text-faint); font-size: 0.76rem; }

.info-grid { display: flex; flex-wrap: wrap; gap: 32px; margin-top: 12px; }
.info-item { display: flex; flex-direction: column; gap: 3px; }
.info-label { font-family: var(--font-mono); font-size: 0.65rem; color: var(--text-faint); text-transform: uppercase; }
.info-value { font-size: 0.9rem; font-weight: 600; }
.cast-scroll { display: flex; gap: 20px; overflow-x: auto; padding-bottom: 8px; scrollbar-width: none; margin-top: 12px; }
.cast-scroll::-webkit-scrollbar { display: none; }
.cast-avatar { width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, #f5a623, #cb2d22); display: flex; align-items: center; justify-content: center; font-size: 1.3rem; font-weight: 700; color: #fff; margin: 0 auto 6px; object-fit: cover; }

.detail-genres { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.detail-synopsis { color: var(--text-dim); line-height: 1.65; font-size: 0.96rem; margin: 0 0 18px; }
.detail-actions { margin-bottom: 4px; display: flex; flex-direction: column; gap: 10px; }
.btn-watchlist { display: inline-flex; align-items: center; justify-content: center; gap: 8px; width: 100%; background: var(--surface); border: 1px solid var(--border); color: var(--text); padding: 13px 20px; border-radius: 999px; font-weight: 600; font-size: 0.88rem; cursor: pointer; transition: all 0.15s ease; }
.btn-watchlist:hover { background: var(--surface-2); border-color: var(--text-dim); }
.btn-watchlist.active { background: linear-gradient(135deg, var(--brick), var(--vermilion)); border-color: transparent; color: #fff; }
.btn-watchlist.sm { padding: 9px 16px; font-size: 0.8rem; width: auto; }
.review-list { display: flex; flex-direction: column; gap: 10px; }
.review-card { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; }
.review-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.review-user { font-weight: 700; font-size: 0.85rem; color: var(--vermilion); }
.review-verdict { font-size: 1rem; }
.review-text { margin: 0; color: var(--text-dim); font-size: 0.88rem; line-height: 1.5; }
.similar-row { display: flex; gap: 14px; overflow-x: auto; padding-bottom: 6px; scrollbar-width: none; }
.similar-row::-webkit-scrollbar { display: none; }
.similar-item { flex: 0 0 120px; background: none; border: none; color: var(--text); cursor: pointer; text-align: left; padding: 0; }
.similar-poster { width: 120px; height: 180px; border-radius: 8px; background-size: cover; background-position: center; background-color: var(--surface-2); margin-bottom: 6px; }
.similar-title { font-size: 0.78rem; font-weight: 600; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.auth-overlay { position: fixed; inset: 0; z-index: 100; background: var(--bg); overflow-y: auto; display: flex; }
.auth-close-btn { position: absolute; top: 18px; right: 20px; z-index: 20; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--border); background: var(--surface); color: var(--text); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background 0.15s ease; }
.auth-close-btn:hover { background: var(--surface-2); }

.layout { position: relative; z-index: 2; display: grid; grid-template-columns: 1.15fr 1fr; width: 100%; min-height: 100vh; }
.hero-auth { position: relative; background: radial-gradient(80% 60% at 10% 10%, rgba(145, 38, 20, 0.25), transparent 60%), linear-gradient(180deg, #100a0b 0%, #080405 100%); padding: 44px 44px 36px 72px; border-right: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; height: 100%; }
.hero-content { display: flex; flex-direction: column; height: 100%; gap: 20px; }
.filmstrip { position: absolute; left: 0; top: 0; bottom: 0; width: 28px; background: rgba(5, 3, 3, 0.9); border-right: 1px solid var(--border); display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; padding: 10px 0; z-index: 3; }
.filmstrip span { width: 12px; height: 12px; border-radius: 2px; background: var(--bg); border: 1px solid rgba(244, 237, 233, 0.15); }
.hero-text-block { max-width: 480px; }
.hero-headline { font-family: var(--font-display); font-size: clamp(24px, 2.6vw, 36px); line-height: 1.18; margin: 0 0 8px; font-weight: 600; }
.hero-headline i { font-style: italic; color: var(--vermilion); }
.desktop-posters-wrap { flex: 1; min-height: 0; position: relative; overflow: hidden; mask-image: linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, transparent 100%); -webkit-mask-image: linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, transparent 100%); }
.poster-showcase { display: flex; gap: 20px; justify-content: center; align-items: center; height: 100%; width: 100%; }
.stream-col { width: 140px; height: 100%; overflow: hidden; position: relative; }
.stream-track { display: flex; flex-direction: column; gap: 16px; width: 100%; }
.stream-poster-card { width: 100%; aspect-ratio: 2/3; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.22); box-shadow: 0 10px 24px rgba(0, 0, 0, 0.7); display: flex; flex-direction: column; justify-content: flex-end; padding: 12px; background-size: cover; background-position: center; flex-shrink: 0; }
.stream-inner { display: flex; flex-direction: column; gap: 3px; text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95); }
.stream-title { font-family: var(--font-display); font-size: 13px; font-weight: 700; color: #fff; line-height: 1.15; }
.stream-meta { font-size: 9.5px; color: rgba(255, 255, 255, 0.85); }
.stream-col.up .stream-track { animation: scrollUp 22s linear infinite; }
.stream-col.down .stream-track { animation: scrollDown 22s linear infinite; }
@keyframes scrollUp { 0% { transform: translateY(0); } 100% { transform: translateY(-50%); } }
@keyframes scrollDown { 0% { transform: translateY(-50%); } 100% { transform: translateY(0); } }

.auth-panel { display: flex; align-items: center; justify-content: center; padding: 40px 32px; background: var(--bg); height: 100%; overflow-y: auto; }
.auth-card { width: 100%; max-width: 380px; }
.tabs { display: flex; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
.tab { flex: 1; background: none; border: none; color: var(--text-faint); font-size: 15px; font-weight: 600; padding: 0 0 12px; cursor: pointer; position: relative; }
.tab.active { color: var(--text); }
.tab::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--vermilion); transform: scaleX(0); transition: transform 0.2s ease; }
.tab.active::after { transform: scaleX(1); }
.panel-head { margin-bottom: 20px; }
.panel-title { font-family: var(--font-display); font-size: 26px; font-weight: 600; margin: 0 0 5px; }
.panel-desc { font-size: 13px; color: var(--text-dim); margin: 0; line-height: 1.45; }

.field { margin-bottom: 14px; }
.field-row { display: flex; gap: 10px; }
.field-row .field { flex: 1; }
label { display: block; font-size: 12px; color: var(--text-dim); margin-bottom: 5px; }
label .opt { color: var(--text-faint); }
.input-wrap { display: flex; align-items: stretch; background: var(--input-surface); border: 1px solid var(--border); border-radius: var(--radius); }
.input-wrap:focus-within { border-color: var(--vermilion); }
.prefix { display: flex; align-items: center; padding: 0 10px; font-size: 13.5px; color: var(--text-dim); border-right: 1px solid var(--border); font-family: var(--font-mono); }
.auth-card input, .auth-card select, .settings-card input, .settings-card select { width: 100%; background: transparent; border: none; color: var(--text); font-size: 14px; font-family: var(--font-body); padding: 10px 12px; min-width: 0; }
.auth-card input:focus, .auth-card select:focus, .settings-card input:focus, .settings-card select:focus { outline: none; }
.auth-card input::placeholder, .settings-card input::placeholder { color: var(--text-faint); }
.select-wrap { position: relative; width: 100%; display: flex; }
.select-wrap::after { content: ""; position: absolute; right: 12px; top: 50%; width: 6px; height: 6px; border-right: 1.5px solid var(--text-dim); border-bottom: 1.5px solid var(--text-dim); transform: translateY(-65%) rotate(45deg); pointer-events: none; }
.otp-input { text-align: center; font-size: 18px; letter-spacing: 0.28em; font-family: var(--font-mono); }
.hint { font-size: 11px; color: var(--text-faint); margin-top: 4px; }
.error-text { font-size: 11.5px; color: var(--vermilion); margin-top: 4px; }
.field.has-error .input-wrap { border-color: var(--vermilion); }
.btn-auth { width: 100%; padding: 12px 14px; border-radius: var(--radius); border: none; font-size: 14px; font-weight: 600; cursor: pointer; background: var(--vermilion); color: #fff; transition: filter 0.15s ease; }
.btn-auth:hover { filter: brightness(1.1); }
.row-between { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.divider { height: 1px; background: var(--border); margin: 18px 0; }
.switch-line { text-align: center; font-size: 13px; color: var(--text-dim); margin-top: 16px; }
.switch-line button { background: none; border: none; color: var(--vermilion); font-weight: 600; cursor: pointer; }
.back-link { background: none; border: none; color: var(--text-faint); font-size: 12px; cursor: pointer; margin-bottom: 10px; padding: 0; }
.form-toast { font-size: 12px; padding: 8px 12px; border-radius: var(--radius); margin-bottom: 12px; }
.form-toast.err { background: rgba(203, 45, 34, 0.16); border: 1px solid var(--vermilion); color: #f3b8b3; }
.form-toast.ok { background: rgba(145, 38, 20, 0.16); border: 1px solid var(--brick); color: #e7bfb2; }

.recap-modal { position: relative; width: 100%; max-width: 400px; background: var(--surface); border: 1px solid var(--border); border-radius: 20px 20px 0 0; padding: 28px 24px 32px; animation: slideUp 0.3s ease both; }
@media (min-width: 768px) { .recap-modal { border-radius: 20px; } }
.recap-title { font-family: var(--font-display); font-size: 1.85rem; font-weight: 600; margin: 10px 0 18px; }
.recap-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px; }
.recap-stat { background: var(--surface-2); border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 4px; }
.recap-num { font-family: var(--font-display); font-size: 2.2rem; font-weight: 600; color: var(--vermilion); }
.recap-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-top: 1px solid var(--border); font-size: 0.86rem; }
.recap-highlight { font-weight: 700; text-align: right; }

.mobile-tabbar { display: none; }
.tab-btn { background: none; border: none; color: var(--text-dim); display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 10px; cursor: pointer; }
.tab-btn.active { color: #fff; }
.tab-icon-wrap { position: relative; }
.tab-badge { position: absolute; top: -4px; right: -8px; background: var(--vermilion); color: #fff; font-size: 0.58rem; min-width: 14px; height: 14px; border-radius: 999px; display: flex; align-items: center; justify-content: center; font-family: var(--font-mono); }
.tab-label { font-size: 0.62rem; font-weight: 600; }
.site-footer { text-align: center; padding: 24px; color: var(--text-dim); font-size: 0.72rem; border-top: 1px solid var(--border); }

@media (max-width: 900px) {
  .hero-home { grid-template-columns: 1fr; padding-top: 40px; }
  .layout { grid-template-columns: 1fr; }
  .hero-auth { display: none; }
}
@media (max-width: 520px) {
  .spotlight-card { flex-direction: column; }
  .spotlight-poster { flex-basis: auto; width: 100%; aspect-ratio: 16/9; }
  .recap-grid { grid-template-columns: 1fr; }
}
@media (max-width: 768px) {
  .nav-links { display: none; }
  .mobile-tabbar { display: flex; position: fixed; bottom: 0; left: 0; right: 0; z-index: 40; background: rgba(9, 5, 6, 0.95); backdrop-filter: blur(14px); border-top: 1px solid var(--border); padding: 8px 6px calc(8px + env(safe-area-inset-bottom)); justify-content: space-around; }
  .main-content { padding-bottom: 70px; }
}
`;

