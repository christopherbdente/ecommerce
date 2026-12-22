(function () {
  'use strict';

  const key = 'ecommerce-system-theme';
  const root = document.documentElement;
  const saved = (() => {
    try { return localStorage.getItem(key); } catch { return null; }
  })();
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

  function setTheme(theme, save) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#191a19' : '#f8f7f3');
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      const next = theme === 'dark' ? 'light' : 'dark';
      button.setAttribute('aria-label', 'Switch to ' + next + ' mode');
      button.setAttribute('title', 'Switch to ' + next + ' mode');
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.querySelector('i').className = theme === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
      const label = button.querySelector('[data-theme-label]');
      if (label) label.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    });
    if (save) {
      try { localStorage.setItem(key, theme); } catch { /* Local preference is optional. */ }
    }
  }

  setTheme(saved === 'dark' || saved === 'light' ? saved : prefersDark.matches ? 'dark' : 'light', false);
  document.addEventListener('DOMContentLoaded', () => {
    setTheme(root.dataset.theme, false);
    document.querySelectorAll('[data-theme-toggle]').forEach(button => {
      button.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === key && (event.newValue === 'dark' || event.newValue === 'light')) setTheme(event.newValue, false);
  });
  prefersDark.addEventListener('change', event => {
    let choice;
    try { choice = localStorage.getItem(key); } catch { choice = null; }
    if (!choice) setTheme(event.matches ? 'dark' : 'light', false);
  });
})();
