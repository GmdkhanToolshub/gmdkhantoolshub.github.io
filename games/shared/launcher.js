/* Family Games launcher: shows the best scores the games saved in this browser. */
(() => {
  const LEVELS = ['easy', 'normal', 'hard'];
  const $ = id => document.getElementById(id);
  const rows = [...document.querySelectorAll('tr[data-game]')];
  const key = (game, level) => 'opengames:' + game + ':best:' + level;
  const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds) % 60).padStart(2, '0');
  function read(name) { try { return Number(localStorage.getItem(name)) || 0; } catch { return 0; } }
  function show() {
    let any = false;
    rows.forEach(row => LEVELS.forEach(level => {
      const value = read(key(row.dataset.game, level));
      const cell = row.querySelector('[data-level="' + level + '"]');
      any = any || value > 0;
      cell.textContent = !value ? '–' : row.dataset.game === 'labyrinth' ? clock(value) : value.toLocaleString('en');
      cell.classList.toggle('empty', !value);
    }));
    $('clear').hidden = !any;
  }
  function ask(open) {
    $('confirm').hidden = !open;
    $('clear').hidden = open;
  }
  $('clear').addEventListener('click', () => { ask(true); $('clear-no').focus(); });
  $('clear-no').addEventListener('click', () => { ask(false); $('clear').focus(); });
  $('clear-yes').addEventListener('click', () => {
    rows.forEach(row => LEVELS.forEach(level => { try { localStorage.removeItem(key(row.dataset.game, level)); } catch { /* Storage is optional. */ } }));
    ask(false); show();
    $('note').textContent = 'All best scores are cleared.';
  });
  show();
  // Coming back with the browser's Back button should show new scores.
  window.addEventListener('pageshow', show);
})();
