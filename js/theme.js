/**
 * Trainee App — theme.js
 * Light/dark mode toggle, persisted in localStorage.
 */
const Theme = (() => {
  const KEY = 'traineeapp_theme';

  function init() {
    const saved = localStorage.getItem(KEY);
    const mode = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    apply(mode);
  }

  function apply(mode) {
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem(KEY, mode);
    document.querySelectorAll('.theme-toggle .knob').forEach(k => k.textContent = mode === 'light' ? '☀️' : '🌙');
  }

  function toggle() {
    const current = document.documentElement.getAttribute('data-theme');
    apply(current === 'light' ? 'dark' : 'light');
  }

  function current() {
    return document.documentElement.getAttribute('data-theme');
  }

  function sync() { apply(current()); }

  init();

  return { toggle, current, sync };
})();
