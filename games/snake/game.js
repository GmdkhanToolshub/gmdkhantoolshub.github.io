/* Adapted from OpenGames (https://github.com/opengames-dev/opengames-dev.github.io).
   MIT License, Copyright (c) 2026 OpenGames contributors. Full text: /games/LICENSE.txt
   Changes for GM Tools Hub: navy colours, start text and saved best score. */
(() => {
  const GAME = 'snake';
  const canvas = document.getElementById('board');
  const scoreLabel = document.getElementById('score');
  const bestLabel = document.getElementById('best');
  let state, running = false, paused = false, accumulator = 0, lastFrame = 0, frame = 0, best = 0, now = 0;
  const ui = OG.createUI({ restart, togglePause });
  const view = OG.canvasView(canvas, draw);
  function restart(playImmediately = false) {
    cancelAnimationFrame(frame); frame = 0;
    state = SnakeLogic.create(20);
    running = paused = false;
    accumulator = 0;
    best = OG.best.get(GAME, ui.difficulty);
    bestLabel.textContent = String(best);
    scoreLabel.textContent = '0';
    ui.setPaused(false);
    ui.showOverlay('Ready?', 'Eat the fruit to grow. Keep away from the walls and your own tail.', 'Play', start, false);
    view.draw();
    if (playImmediately) start();
  }
  function start() {
    running = true; paused = false;
    ui.hideOverlay(); ui.setPaused(false);
    canvas.focus({ preventScroll: true });
    wake();
  }
  function move(direction) {
    if (state.over || paused) return;
    SnakeLogic.turn(state, direction);
    if (!running) start();
  }
  function togglePause() {
    if (!running || state.over) return;
    paused = !paused;
    if (paused) { cancelAnimationFrame(frame); frame = 0; } ui.setPaused(paused);
    if (paused) ui.showOverlay('Paused', '', 'Resume', togglePause);
    else { ui.hideOverlay(); wake(); }
  }
  function end() {
    running = false;
    OGAudio.play(state.won ? 'success' : 'failure');
    ui.showResult(state.won ? 'Board complete' : 'Game over', `${state.score} ${state.score === 1 ? 'fruit' : 'fruits'} eaten. Your best is ${best}.`, 'Play again', () => { restart(); start(); });
    view.draw();
  }
  function draw(ctx, size) {
    if (!state) return;
    const cell = size / state.size;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = '#0B1640'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#16255C'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= state.size; i++) { ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, size); ctx.moveTo(0, i * cell); ctx.lineTo(size, i * cell); } ctx.stroke();
    if (state.food) {
      const x = (state.food.x + .5) * cell, y = (state.food.y + .5) * cell;
      const pulse = OG.reducedMotion.matches ? 1 : 1 + Math.sin(now / 240) * .06;
      ctx.fillStyle = '#FF7A59'; ctx.beginPath(); ctx.arc(x, y, cell * .34 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7BE3A6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - cell * .25); ctx.lineTo(x + cell * .12, y - cell * .48); ctx.stroke();
    }
    state.body.forEach((p, i) => {
      ctx.fillStyle = i === 0 ? '#B8F5D3' : '#3DCB8A';
      ctx.beginPath(); ctx.roundRect(p.x * cell + 1, p.y * cell + 1, cell - 2, cell - 2, cell * .23); ctx.fill();
    });
    const head = state.body[0], d = SnakeLogic.vectors[state.direction];
    for (const side of [-1, 1]) {
      const x = (head.x + .5 + d.x * .2 + d.y * side * .18) * cell;
      const y = (head.y + .5 + d.y * .2 + d.x * side * .18) * cell;
      ctx.fillStyle = '#081030'; ctx.beginPath(); ctx.arc(x, y, cell * .09, 0, Math.PI * 2); ctx.fill();
    }
  }
  function tick(timestamp) {
    frame = 0;
    if (!running || paused || document.hidden) return;
    now = timestamp;
    accumulator += Math.min(timestamp - lastFrame, 250); lastFrame = timestamp;
    const interval = Math.max(65, { easy: 185, normal: 140, hard: 105 }[ui.difficulty] - state.score * 2);
    while (accumulator >= interval && !state.over) {
      accumulator -= interval;
      const result = SnakeLogic.step(state);
      if (result === 'eat' || result === 'won') {
        scoreLabel.textContent = String(state.score);
        if (OG.best.save(GAME, ui.difficulty, state.score)) { best = state.score; bestLabel.textContent = String(best); }
        OGAudio.play('eat');
      }
      if (state.over) { end(); return; }
    }
    view.draw();
    frame = requestAnimationFrame(tick);
  }
  function wake() { if (!frame) { lastFrame = performance.now(); frame = requestAnimationFrame(tick); } }
  document.addEventListener('visibilitychange', () => { if (document.hidden && running && !paused) togglePause(); });
  window.addEventListener('blur', () => { if (running && !paused) togglePause(); });
  OGInput.bind({ surface: canvas, direction: move, action: () => { if (ui.held) return; if (state.over) { restart(); start(); } else if (paused) togglePause(); else if (!running) start(); }, pause: togglePause, restart: () => { restart(); start(); } });
  restart();
})();
