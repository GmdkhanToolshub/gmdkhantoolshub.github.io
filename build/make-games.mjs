// Builds the Family Games section: /games/ (launcher) and one page per game.
// It writes only inside /games/ and loads none of the site's shared scripts, so there is no
// analytics, no advertising and no sign-in code on these pages.
// Game code: OpenGames, MIT License, Copyright (c) 2026 OpenGames contributors (games/LICENSE.txt).
// Run: node build/make-games.mjs
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'games');
const v = file => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8);

const CELL = (x, y, c, lip, s = 20) => `<rect x="${x + 1}" y="${y + 1}" width="${s - 2}" height="${s - 2}" rx="4" fill="${lip}"/><rect x="${x + 1}" y="${y + 1}" width="${s - 2}" height="${s - 5}" rx="4" fill="${c}"/>`;
const HEART = 'M24 40 8 24C-2 9 19 1 24 15 29 1 50 9 40 24Z', STAR = 'm24 5 6 12 13 2-10 10 2 14-11-7-12 7 3-14L5 19l13-2Z';
const MOLE = '<circle cx="19" cy="32" r="13" fill="#815637"/><circle cx="81" cy="32" r="13" fill="#815637"/><path d="M12 100V52a38 38 0 0 1 76 0v48" fill="#a77950"/><ellipse cx="50" cy="72" rx="28" ry="22" fill="#d5b48b"/><ellipse cx="36" cy="48" rx="4" ry="6" fill="#29261f"/><ellipse cx="64" cy="48" rx="4" ry="6" fill="#29261f"/><ellipse cx="50" cy="64" rx="9" ry="6" fill="#67412f"/><path d="M43 76q7 8 14 0" fill="none" stroke="#67412f" stroke-width="3" stroke-linecap="round"/><path d="M46 78h8v7h-8z" fill="#fff5dc"/>';
const card = (x, y, art) => art
  ? `<g transform="translate(${x} ${y})"><rect width="56" height="68" rx="9" fill="#F6F9FF"/><path transform="translate(8 14) scale(.83)" d="${art[0]}" fill="${art[1]}"/></g>`
  : `<g transform="translate(${x} ${y})"><rect width="56" height="68" rx="9" fill="#2A48B8"/><rect x="19" y="25" width="18" height="18" rx="4" transform="rotate(45 28 34)" fill="none" stroke="#8FA8F5" stroke-width="3"/></g>`;

const PREVIEW = {
  snake: `<path d="${Array.from({ length: 15 }, (_, i) => `M${20 + i * 20} 0V200`).join('')}${Array.from({ length: 9 }, (_, i) => `M0 ${20 + i * 20}H320`).join('')}" stroke="#22388A"/>
<g fill="#3DCB8A">${[[80, 140], [100, 140], [120, 140], [120, 120], [120, 100], [120, 80], [140, 80], [160, 80], [180, 80], [180, 100]].map(([x, y]) => `<rect x="${x + 1}" y="${y + 1}" width="18" height="18" rx="5"/>`).join('')}</g>
<rect x="181" y="121" width="18" height="18" rx="5" fill="#B8F5D3"/><circle cx="186" cy="134" r="2.2" fill="#081030"/><circle cx="194" cy="134" r="2.2" fill="#081030"/>
<circle cx="230" cy="130" r="8" fill="#FF7A59"/><path d="m230 123 3-6" stroke="#7BE3A6" stroke-width="2.5" stroke-linecap="round"/>`,
  memory: [[36, 26], [100, 26, [HEART, '#D9432F']], [164, 26], [228, 26], [36, 106], [100, 106], [164, 106, [STAR, '#B45309']], [228, 106, [HEART, '#D9432F']]].map(a => card(...a)).join(''),
  labyrinth: `<g transform="translate(79 19) scale(.9)"><g fill="#6F8BE0"><circle cx="15" cy="46" r="3"/><circle cx="15" cy="76" r="3"/><circle cx="45" cy="76" r="3"/></g><path d="M0 0h180v180H0V0M30 0v60h30V30h60v30h30V30M0 90h30v60h30v30M60 90h60V60M90 90v60h60v30M150 90h30M150 120h30M60 120v30M30 30h-30M120 120h30M90 0v30" fill="none" stroke="#A9C2FF" stroke-width="4" stroke-linecap="square"/><circle cx="75" cy="76" r="8" fill="#FF7A59"/><rect x="153" y="153" width="24" height="24" rx="2" fill="#F5C451"/><path d="M160 172v-14" stroke="#0F1B4D" stroke-width="2.5"/><path d="m161 157 11 4-11 5" fill="#C2321A"/></g>`,
  mole: `<g>${[[24, 0], [120, 0], [216, 0], [24, 104], [120, 104], [216, 104]].map(([x, y]) => `<g transform="translate(${x} ${y - 6})"><rect width="80" height="96" rx="12" fill="#22388A"/><ellipse cx="40" cy="78" rx="33" ry="13" fill="#4A66C4"/><ellipse cx="40" cy="74" rx="33" ry="13" fill="#050B26"/></g>`).join('')}</g>
<svg x="126" y="106" width="68" height="66" viewBox="0 0 100 97">${MOLE}</svg><svg x="222" y="44" width="68" height="28" viewBox="0 0 100 41">${MOLE}</svg>`,
  flap: `<g fill="#263F97"><rect x="30" y="34" width="64" height="16" rx="8"/><rect x="176" y="20" width="52" height="14" rx="7"/></g><path d="M-20 174a62 62 0 0 1 124 0ZM150 174a56 56 0 0 1 112 0Z" fill="#203687"/>
<g fill="#35B184"><rect x="172" y="0" width="40" height="46"/><rect x="172" y="128" width="40" height="46"/><rect x="272" y="0" width="40" height="78"/><rect x="272" y="160" width="40" height="14"/></g><g fill="#74DDB3"><path d="M178 0h6v46h-6zM178 128h6v46h-6zM278 0h6v78h-6z"/></g><g fill="#23845F"><rect x="168" y="44" width="48" height="11" rx="3"/><rect x="168" y="119" width="48" height="11" rx="3"/><rect x="268" y="76" width="48" height="11" rx="3"/><rect x="268" y="152" width="48" height="11" rx="3"/></g>
<rect y="174" width="320" height="26" fill="#2E479C"/><rect y="174" width="320" height="3" fill="#7E9BEF"/><g transform="translate(112 92) rotate(-14)"><path d="M12-5l12 6-12 6Z" fill="#FFC94D"/><circle r="17" fill="#FF7A59"/><ellipse cx="2" cy="8" rx="9" ry="6" fill="#FFD0C2"/><ellipse cx="-6" cy="-1" rx="10" ry="6" transform="rotate(-20 -6 -1)" fill="#C9452A"/><circle cx="6.5" cy="-5.5" r="5" fill="#fff"/><circle cx="8" cy="-5.5" r="2.2" fill="#081030"/></g>`,
  blocks: `<g fill="#3B55AE">${Array.from({ length: 9 }, (_, y) => Array.from({ length: 15 }, (_, x) => `<rect x="${19 + x * 20}" y="${19 + y * 20}" width="2" height="2"/>`).join('')).join('')}</g>
${[[60, 180], [80, 180], [100, 180], [100, 160]].map(p => CELL(...p, '#FF8FB3', '#C95580')).join('')}${[[120, 180], [140, 180], [120, 160], [140, 160]].map(p => CELL(...p, '#35C9B4', '#1C8E7E')).join('')}${[[200, 180], [220, 180], [240, 180], [220, 160]].map(p => CELL(...p, '#6FA8FF', '#3D74CC')).join('')}${[[160, 180], [180, 180]].map(p => CELL(...p, '#C79BFF', '#8E5FD0')).join('')}${[[80, 160], [60, 160], [60, 140]].map(p => CELL(...p, '#5FD38D', '#2F9A5B')).join('')}
${[[160, 40], [180, 40], [180, 60], [200, 40]].map(p => CELL(...p, '#F5C451', '#B98A1C')).join('')}`
};

const stat = (label, id, value) => `<div class="stat"><dt>${label}</dt><dd id="${id}">${value}</dd></div>`;
const STEER = ['Keyboard: arrow keys or W A S D', 'Touch: swipe the board or use the arrows'];
const BOARD_LABEL = 'tabindex="0" aria-describedby="how"';
// "name" is what players see. Change it here and run this file again to rename a game everywhere.
export const GAMES = [
  { id: 'snake', dir: 'snake', name: 'Snake', line: 'Eat, grow and stay out of your own way.', art: 'snake', logic: true, pad: true,
    board: `<canvas id="board" class="board" width="500" height="500" ${BOARD_LABEL} aria-label="Snake board"></canvas>`,
    stats: stat('Score', 'score', 0) + stat('Best', 'best', 0), how: STEER, unit: 'fruit eaten' },
  { id: 'memory', dir: 'memory-match', name: 'Memory Match', line: 'Turn over two cards and find every pair.', art: 'memory', css: true,
    board: '<div id="board" class="board memory-board" role="group" aria-label="Memory Match cards" tabindex="-1"></div>',
    stats: stat('Moves', 'moves', 0) + stat('Best', 'best', '–') + stat('Pairs', 'pairs', '0 / 8') + stat('Time', 'time', '0:00'),
    how: ['Mouse or touch: choose a card', 'Keyboard: arrow keys to move, Enter to turn'], unit: 'fewest moves' },
  { id: 'labyrinth', dir: 'labyrinth', name: 'Labyrinth', line: 'Find the way to the flag. Every maze is new.', art: 'labyrinth', logic: true, pad: true,
    board: `<canvas id="board" class="board" width="500" height="500" ${BOARD_LABEL} aria-label="Labyrinth board"></canvas>`,
    stats: stat('Time', 'time', '0:00') + stat('Best', 'best', '–') + stat('Moves', 'moves', 0), how: STEER, unit: 'fastest time' },
  { id: 'mole-tap', dir: 'mole-tap', name: 'Mole Tap', line: 'Tap the moles before they hide. 30 seconds.', art: 'mole', css: true,
    board: '<div id="board" class="board mole-board" role="group" aria-label="Mole Tap board" tabindex="-1"></div>',
    stats: stat('Score', 'score', 0) + stat('Best', 'best', 0) + stat('Time left', 'time', '0:30'),
    how: ['Mouse or touch: tap the mole', 'Keyboard: number keys 1 to 9, or arrow keys and Space'], unit: 'moles caught' },
  { id: 'flap', dir: 'flap', name: 'Flap', line: 'One button. Tap to rise and mind the gaps.', art: 'flap', logic: true,
    board: `<canvas id="board" class="board" width="500" height="500" ${BOARD_LABEL} aria-label="Flap board"></canvas>`,
    stats: stat('Score', 'score', 0) + stat('Best', 'best', 0), how: ['Mouse or touch: tap the board', 'Keyboard: Space, Enter, W or up arrow'], unit: 'gaps cleared' },
  { id: 'blocks', dir: 'blocks', name: 'Blocks', line: 'Fit the shapes together and clear the rows.', art: 'blocks', logic: true, css: true, pad: true, five: true,
    board: `<canvas id="board" class="board" width="360" height="540" ${BOARD_LABEL} aria-label="Blocks board"></canvas>`,
    stats: stat('Score', 'score', 0) + stat('Best', 'best', 0) + stat('Lines', 'lines', 0) + '<div class="stat"><dt>Next</dt><dd><canvas id="next" class="next-piece" width="48" height="24" role="img" aria-label="Next piece"></canvas></dd></div>',
    how: ['Keyboard: arrow keys move and turn, Space drops', 'Touch: swipe to move, tap to turn'], unit: 'points' }
];

const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const I = {
  back: svg('<path d="M19 12H5m6-6-6 6 6 6"/>'), level: svg('<path d="M4 7h7m5 0h4M4 17h4m5 0h7"/><circle cx="13.5" cy="7" r="2.5"/><circle cx="10.5" cy="17" r="2.5"/>'),
  restart: svg('<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.5"/><path d="M4 4v4.5h4.5"/>'), close: svg('<path d="m6 6 12 12M18 6 6 18"/>'),
  pause: svg('<path class="bars" d="M9 5v14M15 5v14"/><path class="go" d="m8 5 11 7-11 7Z"/>'),
  sound: svg('<path d="M4 10v4h3.5L12 18V6l-4.5 4Z"/><path class="on" d="M15.5 9.2a4 4 0 0 1 0 5.6M18.3 6.5a8 8 0 0 1 0 11"/><path class="off" d="m16 9.5 5 5m0-5-5 5"/>'),
  full: svg('<path class="open" d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/><path class="shut" d="M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5"/>'),
  left: svg('<path d="m14 6-6 6 6 6"/>'), right: svg('<path d="m10 6 6 6-6 6"/>'), up: svg('<path d="m6 14 6-6 6 6"/>'), down: svg('<path d="m6 10 6 6 6-6"/>'),
  turn: svg('<path d="M19 12a7 7 0 1 1-2.05-4.95"/><path d="M19 4v4h-4"/>'), drop: svg('<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>')
};
const LOGO = '<svg class="logo" viewBox="-2 0 42 22" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15.6 5.9A8 8 0 1 0 17.5 11H10.5"/><path d="M22.5 19V3.5l7 10 7-10V19"/></svg>';

// The policy blocks every outside address, so these pages cannot load trackers or ads even by mistake.
// noindex: thin game pages should not count against the site while Google AdSense is reviewing it.
const head = ({ title, desc, url, up, css, js = [] }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="https://gmtoolshub.com/${url}">
<meta name="theme-color" content="#0F1B4D">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="icon" href="${up}../assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${up}../assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
${css.map(f => `<link rel="stylesheet" href="${up}${f}?v=${v(f)}">`).join('\n')}
${js.map(f => `<script src="${up}${f}?v=${v(f)}" defer></script>`).join('\n')}
</head>`;

const dirButton = (d, label, icon) => `<button type="button" data-direction="${d}" aria-label="${label}">${I[icon]}</button>`;
function gamePage(g) {
  const css = ['shared/base.css', 'shared/game.css', ...(g.css ? [`${g.dir}/style.css`] : [])];
  const js = ['shared/audio.js', 'shared/ui.js', 'shared/input.js', ...(g.logic ? [`${g.dir}/logic.js`] : []), `${g.dir}/game.js`];
  const pad = !g.pad ? '' : g.five
    ? `<div class="dpad five" role="group" aria-label="Piece controls">${dirButton('left', 'Move left', 'left')}${dirButton('down', 'Move down', 'down')}${dirButton('up', 'Turn', 'turn')}<button type="button" id="drop" aria-label="Drop">${I.drop}</button>${dirButton('right', 'Move right', 'right')}</div>`
    : `<div class="dpad" role="group" aria-label="Direction controls">${dirButton('left', 'Left', 'left')}${dirButton('up', 'Up', 'up')}${dirButton('down', 'Down', 'down')}${dirButton('right', 'Right', 'right')}</div>`;
  return head({ title: `${g.name} | Family Games | GM Tools Hub`, desc: `Play ${g.name} free in your browser. Easy, normal and hard levels. No ads, no sign-up and no tracking.`, url: `games/${g.dir}/`, up: '../', css, js }) + `
<body class="game-page${g.pad ? ' has-pad' : ''}" data-game="${g.id}">
<a class="skip-link" href="#main">Skip to the game</a>
<header class="game-header"><a class="back-link" href="../">${I.back}All games</a><h1>${g.name}</h1><a class="home-link" href="../../" aria-label="GM Tools Hub home">${LOGO}</a></header>
<main id="main" class="game-main">
<div class="game-layout">
<div class="play-area">${g.board}
<div id="overlay" class="overlay" role="region" aria-labelledby="overlay-title" hidden><h2 id="overlay-title"></h2><p id="overlay-message"></p><button id="overlay-action" type="button" class="btn">Play</button></div>
</div>
<dl class="stats">${g.stats}</dl>
<div id="settings" class="game-settings">
<div class="settings-head"><p class="settings-label" id="level-label">Level</p><button id="settings-close" class="tool" type="button" aria-label="Close">${I.close}</button></div>
<div class="difficulty" role="group" aria-labelledby="level-label" aria-description="Changing the level starts a new game"><button type="button" data-difficulty="easy" aria-pressed="false">Easy</button><button type="button" data-difficulty="normal" aria-pressed="true">Normal</button><button type="button" data-difficulty="hard" aria-pressed="false">Hard</button></div>
<div class="how" id="how"><b>How to play</b><ul>${g.how.map(t => `<li>${t}</li>`).join('')}<li>R restarts, Esc pauses</li></ul></div>
</div>
<div class="game-toolbar" role="group" aria-label="Game controls">
<button id="pause" class="tool" type="button" aria-label="Pause" aria-pressed="false">${I.pause}<span class="name" id="pause-name">Pause</span></button>
<button id="restart" class="tool" type="button" aria-label="Restart">${I.restart}<span class="name">Restart</span></button>
<button id="level-toggle" class="tool" type="button" aria-expanded="false" aria-controls="settings"><span class="sr-only">Level: </span>${I.level}<span class="name" id="level-name">Normal</span></button>
<button id="sound" class="tool" type="button" aria-pressed="false">${I.sound}<span class="name" id="sound-name">Sound off</span></button>
<button id="fullscreen" class="tool" type="button" aria-label="Full screen" aria-pressed="false">${I.full}<span class="name" id="fullscreen-name">Full screen</span></button>
</div>
${pad}
</div>
<p id="announcement" class="sr-only" role="status" aria-live="polite"></p>
<noscript><p>Please turn on JavaScript to play this game.</p></noscript>
</main>
</body>
</html>
`;
}

const launcher = () => head({ title: 'Family Games: Free Browser Games | GM Tools Hub', desc: 'Six free games for children and adults: Snake, Memory Match, Labyrinth, Mole Tap, Flap and Blocks. No ads, no sign-up and no tracking.', url: 'games/', up: '', css: ['shared/base.css', 'shared/launcher.css'], js: ['shared/launcher.js'] }) + `
<body class="hub">
<a class="skip-link" href="#main">Skip to the games</a>
<header class="hub-header"><a class="brand" href="../">${LOGO}<span>GM Tools Hub</span></a><a class="hub-link" href="../tools/">Free Tools</a></header>
<main id="main">
<section class="intro"><h1>Family Games</h1><p>Six quick games for children and adults. Each one has an easy, normal and hard level, and works with touch, mouse or keyboard.</p></section>
<ul class="cards">
${GAMES.map(g => `<li class="card"><svg class="preview" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="320" height="200" fill="#172A6E"/>${PREVIEW[g.art]}</svg><div class="info"><h2>${g.name}</h2><p>${g.line}</p><a class="btn" href="${g.dir}/">Play<span class="sr-only"> ${g.name}</span></a></div></li>`).join('\n')}
</ul>
<section class="scores" aria-labelledby="scores-title">
<div class="scores-head"><h2 id="scores-title">Your best scores</h2><div class="clear"><button id="clear" type="button">Clear scores</button><span id="confirm" hidden><button id="clear-yes" type="button">Yes, clear all</button><button id="clear-no" type="button">Keep them</button></span></div></div>
<div class="table-wrap"><table><thead><tr><th scope="col">Game</th><th scope="col">Easy</th><th scope="col">Normal</th><th scope="col">Hard</th></tr></thead><tbody>
${GAMES.map(g => `<tr data-game="${g.id}"><th scope="row">${g.name}<small>${g.unit}</small></th><td data-level="easy">–</td><td data-level="normal">–</td><td data-level="hard">–</td></tr>`).join('\n')}
</tbody></table></div>
<p class="note" id="note" role="status">Scores are saved in this browser only. They are not sent anywhere.</p>
</section>
</main>
<footer class="hub-footer"><p>No ads, no accounts and no tracking on these pages. <a href="../privacy-policy/">Privacy policy</a></p><p>Games adapted from <a href="https://github.com/opengames-dev/opengames-dev.github.io" rel="noopener noreferrer">OpenGames</a>. Copyright © 2026 OpenGames contributors, used under the <a href="LICENSE.txt">MIT License</a>.</p></footer>
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, 'index.html'), launcher());
for (const g of GAMES) fs.writeFileSync(path.join(ROOT, g.dir, 'index.html'), gamePage(g));
console.log('games built:', GAMES.length + 1, 'pages');
