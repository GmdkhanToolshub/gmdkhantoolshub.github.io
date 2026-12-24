/* Adapted from OpenGames (https://github.com/opengames-dev/opengames-dev.github.io).
   MIT License, Copyright (c) 2026 OpenGames contributors. Full text: /games/LICENSE.txt
   Changes for GM Tools Hub: visible level and sound controls, a bottom-sheet level
   menu on small screens, best scores for every game, and a simpler full-screen view. */
window.OG = (() => {
  const LEVELS = ['easy', 'normal', 'hard'];
  const LEVEL_NAMES = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
  const storage = {
    get(key, fallback) {
      try { return localStorage.getItem('opengames:' + key) ?? fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('opengames:' + key, String(value)); } catch { /* Private browsing can disable storage. */ }
    }
  };
  // Best scores per game and level. 0 means "no score yet".
  const best = {
    get(game, level) { return Number(storage.get(game + ':best:' + level, 0)) || 0; },
    // Saves the value if it beats the old one. Pass lower = true where fewer is better.
    save(game, level, value, lower = false) {
      const old = best.get(game, level);
      const better = !old || (lower ? value < old : value > old);
      if (better) storage.set(game + ':best:' + level, value);
      return better;
    }
  };
  function formatTime(seconds) {
    const whole = Math.max(0, Math.floor(seconds));
    return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
  }
  function createUI({ restart, togglePause }) {
    const $ = id => document.getElementById(id);
    const game = document.body.dataset.game;
    const saved = storage.get(game + ':difficulty', 'normal');
    let difficulty = LEVELS.includes(saved) ? saved : 'normal';
    const overlay = $('overlay'), action = $('overlay-action'), surface = $('board');
    const settings = $('settings'), levelToggle = $('level-toggle');
    let overlayAction, paused = false, resumeAfterSettings = false, heldUntil = 0, holdTimer = 0;
    const held = () => performance.now() < heldUntil;

    $('restart').addEventListener('click', () => restart(true));

    const levelButtons = [...document.querySelectorAll('[data-difficulty]')];
    function showLevel() {
      levelButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.difficulty === difficulty)));
      $('level-name').textContent = LEVEL_NAMES[difficulty];
    }
    levelButtons.forEach(button => button.addEventListener('click', () => {
      difficulty = button.dataset.difficulty;
      storage.set(game + ':difficulty', difficulty);
      showLevel();
      resumeAfterSettings = false;
      setSettingsOpen(false);
      restart(true);
      focusGame();
    }));
    showLevel();

    const sound = $('sound');
    function updateSound() {
      sound.setAttribute('aria-pressed', String(OGAudio.enabled));
      sound.setAttribute('aria-label', OGAudio.enabled ? 'Sound is on. Turn sound off' : 'Sound is off. Turn sound on');
      $('sound-name').textContent = OGAudio.enabled ? 'Sound on' : 'Sound off';
    }
    sound.addEventListener('click', event => {
      OGAudio.toggle(); updateSound();
      // A mouse or finger tap goes straight back to the game; keyboard focus stays put.
      if (event.detail > 0) focusGame();
    });
    updateSound();

    function focusGame() {
      const target = overlay.hidden ? (surface.querySelector('button:not(:disabled)') || surface) : action;
      target.focus({ preventScroll: true });
    }

    // On small screens the level choice is a sheet. Opening it pauses the game and
    // closing it restores the previous state. On large screens it is always visible.
    settings.open = false;
    function setSettingsOpen(open) {
      if (settings.open === open) return;
      settings.open = open;
      settings.classList.toggle('is-open', open);
      levelToggle.setAttribute('aria-expanded', String(open));
      if (open) {
        resumeAfterSettings = !paused && overlay.hidden;
        if (resumeAfterSettings) togglePause();
        settings.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
      } else {
        if (resumeAfterSettings && paused && !document.hidden) togglePause();
        resumeAfterSettings = false;
        if (settings.contains(document.activeElement)) levelToggle.focus({ preventScroll: true });
      }
    }
    levelToggle.addEventListener('click', () => setSettingsOpen(!settings.open));
    $('settings-close').addEventListener('click', () => setSettingsOpen(false));
    document.addEventListener('pointerdown', event => {
      if (!settings.open || settings.contains(event.target) || levelToggle.contains(event.target)) return;
      if (event.target.closest('#pause, #overlay-action')) resumeAfterSettings = false;
      setSettingsOpen(false);
    });

    const fullscreen = $('fullscreen');
    function setFocused(focused) {
      document.body.classList.toggle('is-focused', focused);
      fullscreen.setAttribute('aria-pressed', String(focused));
      fullscreen.setAttribute('aria-label', focused ? 'Exit full screen' : 'Full screen');
      $('fullscreen-name').textContent = focused ? 'Exit' : 'Full screen';
    }
    async function exitFocus() {
      if (document.fullscreenElement) {
        try { await document.exitFullscreen(); } catch { /* Keep the exit control available. */ }
      } else setFocused(false);
    }
    fullscreen.addEventListener('click', async () => {
      if (document.body.classList.contains('is-focused')) { await exitFocus(); return; }
      // Phones without native full screen still get the larger, header-free view.
      if (document.fullscreenEnabled) {
        try { await document.documentElement.requestFullscreen(); } catch { /* The larger view still works. */ }
      }
      setFocused(true);
      focusGame();
    });
    document.addEventListener('fullscreenchange', () => {
      const focused = Boolean(document.fullscreenElement);
      setFocused(focused);
      if (!focused) setSettingsOpen(false);
    });
    window.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (settings.open) {
        event.preventDefault(); event.stopImmediatePropagation();
        setSettingsOpen(false);
      } else if (document.body.classList.contains('is-focused')) {
        event.preventDefault(); event.stopImmediatePropagation();
        exitFocus();
      }
    }, true);

    $('pause').addEventListener('click', () => togglePause());
    action.addEventListener('click', () => { if (!held()) overlayAction?.(); });
    function announce(message) { $('announcement').textContent = message; }
    const api = {
      get difficulty() { return difficulty; },
      get held() { return held(); },
      announce,
      // The end of a game. A tap or key press meant for the game must not skip the score,
      // so the button waits a moment before it reacts.
      showResult(title, message, label, callback) {
        api.showOverlay(title, message, label, callback);
        heldUntil = performance.now() + 600;
        overlay.classList.add('is-held');
        holdTimer = setTimeout(() => overlay.classList.remove('is-held'), 600);
      },
      showOverlay(title, message, label, callback, focus = true) {
        heldUntil = 0; clearTimeout(holdTimer); overlay.classList.remove('is-held');
        $('overlay-title').textContent = title;
        $('overlay-message').textContent = message;
        action.textContent = label;
        overlayAction = callback;
        surface.inert = true;
        overlay.hidden = false;
        announce(message ? title + '. ' + message : title);
        if (focus && !document.hidden && !settings.open) action.focus({ preventScroll: true });
      },
      hideOverlay() {
        const focused = overlay.contains(document.activeElement);
        overlay.hidden = true;
        surface.inert = false;
        if (focused) (surface.querySelector('button:not(:disabled)') || surface).focus({ preventScroll: true });
      },
      setPaused(value) {
        paused = value;
        const button = $('pause');
        $('pause-name').textContent = paused ? 'Resume' : 'Pause';
        button.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
        button.setAttribute('aria-pressed', String(paused));
      }
    };
    return api;
  }
  // Canvas coordinates stay in CSS pixels; the backing buffer tracks display density.
  // Draw receives (context, width, height); square boards can use width alone.
  function canvasView(canvas, draw) {
    const context = canvas.getContext('2d');
    let width = 0, height = 0;
    function resize() {
      width = canvas.clientWidth; height = canvas.clientHeight;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(context, width, height);
    }
    new ResizeObserver(resize).observe(canvas);
    window.addEventListener('resize', resize);
    return { draw: () => { if (width) draw(context, width, height); } };
  }
  return { storage, best, LEVELS, formatTime, createUI, canvasView, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)') };
})();
