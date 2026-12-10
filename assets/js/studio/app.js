/* GM AI App Studio page. Projects stay in this browser. AI requests go only to the site's own server, which holds the keys and enforces limits. */
(function () {
  'use strict';
  var KEY = 'niazi.studio.projects', MAX_PROJECTS = 50;
  function $(id) { return document.getElementById(id); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  function btn(text, fn, cls) { var b = el('button', text, 'st-btn' + (cls ? ' ' + cls : '')); b.type = 'button'; b.addEventListener('click', fn); return b; }
  var api = (window.GM_ACCOUNT && window.GM_ACCOUNT.apiBase || '').replace(/\/+$/, '');
  var projects = [], current = null, file = 'index.html', dirty = false, errors = [], timer = null;
  var ai = { enabled: false, signedIn: false, csrf: '', busy: false };

  /* ---------- storage ---------- */
  function load() {
    try {
      var list = JSON.parse(localStorage.getItem(KEY));
      projects = Array.isArray(list) ? list.filter(function (p) { return p && p.id && p.files; }) : [];
    } catch (e) { projects = []; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(projects)); return true; }
    catch (e) { say('This browser could not save the project. Download it as a ZIP to keep it.', true); return false; }
  }
  function newId() { return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function now() { return new Date().toISOString(); }
  function when(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  function say(text, bad) { $('st-status').textContent = text; $('st-status').classList.toggle('bad', !!bad); }

  /* ---------- preview ---------- */
  function preview() {
    if (!current) return;
    errors = []; $('st-errors').textContent = ''; $('st-errwrap').hidden = true;
    $('st-state').textContent = 'Loading preview';
    var old = $('st-frame'), f = document.createElement('iframe');
    f.id = 'st-frame'; f.title = 'Application preview'; f.setAttribute('sandbox', Studio.SANDBOX); f.srcdoc = Studio.assemble(current.files, true);
    old.replaceWith(f);
  }
  window.addEventListener('message', function (e) {
    var f = $('st-frame'), d = e.data;
    if (!f || e.source !== f.contentWindow || !d || typeof d.gmStudio !== 'string') return; /* only the preview frame is listened to */
    if (d.gmStudio === 'error' && errors.length < 20) {
      errors.push(String(d.message));
      $('st-errors').appendChild(el('li', String(d.message)));
      $('st-errwrap').hidden = false;
      $('st-state').textContent = 'Preview has errors';
      if (current && current.status === 'Ready') { current.status = 'Has errors'; save(); renderLibrary(); }
    }
    if (d.gmStudio === 'ready') {
      $('st-state').textContent = errors.length ? 'Preview has errors' : 'Preview running';
      /* a generated project is marked ready only after its preview has loaded without errors */
      if (current && current.status === 'Checking') { current.status = errors.length ? 'Has errors' : 'Ready'; save(); renderLibrary(); renderHeader(); say(errors.length ? 'Generated, but the preview reports errors.' : 'Generated. The preview loaded without errors.', errors.length); }
    }
  });

  /* ---------- workspace ---------- */
  function renderHeader() { $('st-name').textContent = current ? current.name : 'No project open'; $('st-badge').textContent = current ? current.status : ''; }
  function renderFiles() {
    $('st-files').textContent = '';
    if (!current) return;
    Object.keys(current.files).sort().forEach(function (name) {
      var b = btn(name, function () { keepEditor(); file = name; renderFiles(); }, name === file ? 'on' : '');
      b.setAttribute('aria-pressed', name === file);
      $('st-files').appendChild(b);
    });
    if (!(file in current.files)) file = Object.keys(current.files)[0];
    $('st-code').value = current.files[file] || '';
    $('st-code').setAttribute('aria-label', 'Code of ' + file);
  }
  function keepEditor() { if (current && file in current.files && current.files[file] !== $('st-code').value) { current.files[file] = $('st-code').value; dirty = true; } }
  function renderVersions() {
    $('st-versions').textContent = '';
    if (!current || !current.versions.length) return $('st-versions').appendChild(el('li', 'No earlier versions yet.'));
    current.versions.forEach(function (v, i) {
      var li = el('li'); li.appendChild(el('span', v.label + ' · ' + new Date(v.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })));
      li.appendChild(btn('Restore', function () { if (Studio.restore(current, i, now())) { save(); renderAll(); preview(); say('Version restored. Your previous work is also kept as a version.'); } }));
      $('st-versions').appendChild(li);
    });
  }
  function renderChat() {
    $('st-chat').textContent = '';
    var list = current ? current.chat : [];
    if (!list.length) $('st-chat').appendChild(el('li', 'Your requests and the build steps will appear here.', 'muted'));
    list.forEach(function (m) { var li = el('li', undefined, m.from); li.appendChild(el('b', m.from === 'you' ? 'You' : 'Studio')); li.appendChild(el('span', m.text)); $('st-chat').appendChild(li); });
    $('st-chat').scrollTop = $('st-chat').scrollHeight;
  }
  function renderStats() {
    $('st-s-projects').textContent = projects.length;
    $('st-s-versions').textContent = projects.reduce(function (n, p) { return n + (p.versions ? p.versions.length : 0); }, 0);
    $('st-empty').hidden = !!current;
    $('st-frame').hidden = !current;
  }
  function renderAll() { renderHeader(); renderFiles(); renderVersions(); renderChat(); renderLibrary(); updateButtons(); renderStats(); }

  function open(p) {
    keepEditor(); if (dirty && current) save();
    current = p; file = 'index.html'; dirty = false;
    renderAll(); preview(); showTab('preview');
    $('st-workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function add(name, category, files, status) {
    if (projects.length >= MAX_PROJECTS) { say('This browser already holds ' + MAX_PROJECTS + ' projects. Delete one first.', true); return null; }
    var p = Studio.project(newId(), name, category, files, status, now());
    projects.unshift(p);
    if (!save()) { projects.shift(); return null; }
    return p;
  }

  function apply() {
    if (!current) return;
    var before = Studio.copy(current.files);
    var typed = $('st-code').value;
    if (typed === current.files[file] && !dirty) { preview(); return say('No code changes to save. The preview was refreshed.'); }
    var after = Studio.copy(current.files); after[file] = typed;
    current.files = before; Studio.snapshot(current, 'Before editing ' + file, now());
    current.files = after; current.modified = now(); current.status = 'Edited'; dirty = false;
    save(); renderAll(); preview(); say('Saved. The earlier code is kept in version history.');
  }

  function download(name, data, type) {
    var a = el('a'); a.href = URL.createObjectURL(new Blob([data], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function zipOf(p) { download(Studio.slug(p.name) + '.zip', Studio.zip(p.files), 'application/zip'); say('ZIP download started.'); }

  /* ---------- library and demos ---------- */
  function renderLibrary() {
    var box = $('st-library'); box.textContent = '';
    renderStats();
    if (!projects.length) return box.appendChild(el('p', 'No saved projects yet. Open a demonstration to start one, or create a blank project.', 'muted'));
    projects.forEach(function (p) {
      var card = el('article', undefined, 'st-card' + (current && p.id === current.id ? ' on' : ''));
      card.appendChild(el('h3', p.name));
      card.appendChild(el('p', categoryName(p.category) + ' · ' + p.status, 'muted'));
      card.appendChild(el('p', 'Created ' + when(p.created) + ' · Changed ' + when(p.modified), 'muted'));
      var row = el('div', undefined, 'st-row');
      row.appendChild(btn('Open', function () { open(p); }, 'gold'));
      row.appendChild(btn('Rename', function () { var n = prompt('Project name', p.name); if (n && n.trim()) { p.name = n.trim().slice(0, 80); p.modified = now(); save(); renderAll(); } }));
      row.appendChild(btn('Duplicate', function () { if (add(p.name + ' copy', p.category, p.files, 'Edited')) { renderLibrary(); say('Project duplicated.'); } }));
      row.appendChild(btn('Download', function () { zipOf(p); }));
      row.appendChild(btn('Delete', function () {
        if (!confirm('Delete "' + p.name + '" and its versions from this browser? This cannot be undone.')) return;
        projects = projects.filter(function (x) { return x !== p; }); save();
        if (current === p) { current = null; $('st-code').value = ''; $('st-frame').removeAttribute('srcdoc'); $('st-state').textContent = 'No preview'; }
        renderAll(); say('Project deleted.');
      }, 'danger'));
      card.appendChild(row); box.appendChild(card);
    });
  }
  function categoryName(v) { var o = $('st-category').querySelector('option[value="' + v + '"]'); return o ? o.textContent : 'Custom software'; }
  /* the cards and their descriptions are in the page; this adds the two buttons to each */
  var peeked = null;
  function openCopy(d) {
    var p = add(d.name + ' (demonstration)', d.category, d.files, 'Demonstration');
    if (p) { open(p); say('A copy of the demonstration is open. It uses no AI generations.'); }
  }
  function peek(d) {
    peeked = d; $('st-peek-title').textContent = d.name;
    var f = document.createElement('iframe'); f.title = d.name + ' preview'; f.setAttribute('sandbox', Studio.SANDBOX); f.srcdoc = Studio.assemble(d.files, true);
    $('st-peek-body').textContent = ''; $('st-peek-body').appendChild(f);
    $('st-peek').showModal();
  }
  function renderDemos() {
    StudioDemos.forEach(function (d) {
      var card = document.querySelector('[data-demo="' + d.id + '"]');
      if (!card) return;
      var row = card.querySelector('.st-cardbtns');
      var see = btn('Preview', function () { peek(d); }); see.setAttribute('aria-label', 'Preview ' + d.name);
      var take = btn('Open a copy', function () { openCopy(d); }, 'gold'); take.setAttribute('data-open', d.id); take.setAttribute('aria-label', 'Open a copy of ' + d.name);
      row.appendChild(see); row.appendChild(take);
    });
    $('st-peek-close').addEventListener('click', function () { $('st-peek').close(); });
    $('st-peek-open').addEventListener('click', function () { var d = peeked; $('st-peek').close(); if (d) openCopy(d); });
    $('st-peek').addEventListener('close', function () { $('st-peek-body').textContent = ''; });
  }

  /* ---------- search and category filter ---------- */
  var filter = 'all';
  function sift() {
    var q = $('st-q').value.trim().toLowerCase(), shown = 0, cards = document.querySelectorAll('[data-demo]');
    [].forEach.call(cards, function (c) {
      var ok = (filter === 'all' || c.getAttribute('data-group') === filter) && (!q || c.textContent.toLowerCase().indexOf(q) >= 0);
      c.hidden = !ok; if (ok) shown++;
    });
    $('st-none').hidden = shown > 0;
    $('st-count').textContent = shown === cards.length ? 'Showing all ' + shown + ' demos' : 'Showing ' + shown + ' of ' + cards.length + ' demos';
  }
  function setFilter(v) {
    filter = v;
    [].forEach.call(document.querySelectorAll('[data-filter]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter') === v); });
    sift();
  }

  /* ---------- AI ---------- */
  function updateButtons() {
    var can = ai.enabled && ai.signedIn && !ai.busy;
    $('st-generate').disabled = !can;
    $('st-edit').disabled = !can || !current;
    ['st-apply', 'st-refresh', 'st-newtab', 'st-zip', 'st-onefile', 'st-single'].forEach(function (id) { $(id).disabled = !current; });
  }
  function aiOn() {
    $('st-s-ai').textContent = 'Switched on'; $('st-aitag').textContent = 'Available';
    var wrap = $('st-builder').parentNode; wrap.insertBefore($('st-builder'), $('st-demos-sec')); /* the builder leads once it works */
  }
  function usageText(u) { $('st-usage').textContent = 'Generations used: ' + u.used + ' / ' + u.limit + ' · Remaining: ' + u.remaining; }
  function call(path, options) {
    return fetch(api + path, Object.assign({ credentials: 'include' }, options)).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error(j.error && j.error.message || 'The server could not complete the request.'); e.code = j.error && j.error.code; e.status = r.status; throw e; }
        return j;
      });
    });
  }
  function notice(text, link, label) {
    var n = $('st-ainote'); n.textContent = text + ' ';
    if (link) { var a = el('a', label); a.href = link; n.appendChild(a); }
    n.hidden = !text;
  }
  function connect() {
    if (!api) return notice('AI generation is not switched on yet. Everything else on this page works now: demo apps, editor, preview, versions and ZIP download.');
    call('/api/studio/status').then(function (s) {
      ai.enabled = s.enabled;
      if (s.enabled) aiOn();
      if (!s.enabled) return notice('AI generation is not switched on yet. Demonstrations and editing work now.');
      return call('/api/studio/usage').then(function (u) {
        ai.signedIn = true; ai.csrf = u.csrf; usageText(u); notice('');
        updateButtons();
      }).catch(function (e) { if (e.status === 401) notice('Sign in to use AI generation.', '../account/', 'Open your account'); else notice(e.message); });
    }).catch(function () { notice('The studio server could not be reached. Demonstrations and editing still work.'); }).then(updateButtons);
  }
  function chat(from, text) { if (current) { current.chat.push({ from: from, text: String(text).slice(0, 800) }); current.chat = current.chat.slice(-40); } }

  function generate(editing) {
    var box = $(editing ? 'st-instruction' : 'st-prompt'), prompt = box.value.trim();
    if (prompt.length < 10) { say('Describe what you want in at least 10 characters.', true); return box.focus(); }
    keepEditor();
    var target = editing ? current : null;
    ai.busy = true; updateButtons(); say(editing ? 'Updating your application. This can take a few minutes.' : 'Planning and building your application. This can take a few minutes.');
    $('st-progress').hidden = false;
    call('/api/studio/generate', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': ai.csrf },
      body: JSON.stringify({ prompt: prompt, category: $('st-category').value, design: $('st-design').value, files: target ? target.files : undefined })
    }).then(function (r) {
      var p = target;
      if (p) { Studio.snapshot(p, 'Before: ' + prompt.slice(0, 50), now()); p.files = Studio.copy(r.files); p.modified = now(); p.status = 'Checking'; save(); }
      else p = add(prompt.slice(0, 60), $('st-category').value, r.files, 'Checking');
      if (!p) return;
      current = p; file = 'index.html'; dirty = false;
      chat('you', prompt); chat('studio', r.summary + (r.plan.length ? ' Steps: ' + r.plan.join('; ') : '')); save();
      box.value = ''; usageText(r.usage); renderAll(); preview(); showTab('preview'); say('Checking the preview.');
    }).catch(function (e) {
      say(e.message, true);
      if (e.code === 'quota_exceeded') $('st-upgrade').showModal();
      if (current) { chat('you', prompt); chat('studio', 'Not completed: ' + e.message); save(); renderChat(); }
    }).then(function () { ai.busy = false; $('st-progress').hidden = true; updateButtons(); });
  }
  function fixErrors() {
    $('st-instruction').value = 'Fix these preview errors without changing anything else: ' + errors.slice(0, 5).join(' | ');
    showPanel('chat');
    if ($('st-edit').disabled) say('The errors are written in the instruction box. AI correction needs AI generation to be switched on; you can also fix the code by hand.');
    else generate(true);
  }

  /* ---------- layout ---------- */
  function showPanel(name) { $('st-workspace').setAttribute('data-panel', name); [].forEach.call(document.querySelectorAll('[data-show]'), function (b) { b.setAttribute('aria-pressed', b.dataset.show === name); }); }
  function showTab(name) { showPanel(name); }
  function resizer(handle, side) {
    var space = $('st-workspace'), prop = side === 'left' ? '--st-left' : '--st-right';
    function set(px) { space.style.setProperty(prop, Math.max(200, Math.min(520, px)) + 'px'); }
    function size() { return space.querySelector(side === 'left' ? '.st-chatpanel' : '.st-codepanel').getBoundingClientRect().width; }
    handle.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var start = e.clientX, width = size();
      space.classList.add('resizing'); handle.setPointerCapture(e.pointerId);
      function move(ev) { set(width + (side === 'left' ? ev.clientX - start : start - ev.clientX)); }
      function up() { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); space.classList.remove('resizing'); }
      handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', up);
    });
    handle.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      set(size() + (e.key === (side === 'left' ? 'ArrowRight' : 'ArrowLeft') ? 20 : -20));
    });
  }

  /* ---------- start ---------- */
  load();
  $('st-generate').addEventListener('click', function () { generate(false); });
  $('st-edit').addEventListener('click', function () { generate(true); });
  $('st-fix').addEventListener('click', fixErrors);
  [].forEach.call(document.querySelectorAll('[data-example]'), function (b) { b.addEventListener('click', function () { $('st-prompt').value = b.dataset.example; $('st-prompt').focus(); }); });
  [].forEach.call(document.querySelectorAll('[data-instruction]'), function (b) { b.addEventListener('click', function () { $('st-instruction').value = b.dataset.instruction; $('st-instruction').focus(); }); });
  [].forEach.call(document.querySelectorAll('[data-show]'), function (b) { b.addEventListener('click', function () { showPanel(b.dataset.show); }); });
  [].forEach.call(document.querySelectorAll('[data-device]'), function (b) {
    b.addEventListener('click', function () {
      $('st-stage').setAttribute('data-device', b.dataset.device);
      [].forEach.call(document.querySelectorAll('[data-device]'), function (x) { if (x.tagName === 'BUTTON') x.setAttribute('aria-pressed', x === b); });
    });
  });
  $('st-refresh').addEventListener('click', function () { apply(); });
  $('st-apply').addEventListener('click', apply);
  $('st-newtab').addEventListener('click', function () { apply(); window.open('preview/#' + encodeURIComponent(current.id), '_blank', 'noopener'); });
  $('st-zip').addEventListener('click', function () { keepEditor(); zipOf(current); });
  $('st-onefile').addEventListener('click', function () { keepEditor(); download(file.split('/').pop(), current.files[file], 'text/plain'); say('File download started.'); });
  $('st-single').addEventListener('click', function () { keepEditor(); download(Studio.slug(current.name) + '.html', Studio.assemble(current.files, false), 'text/html'); say('Single HTML file download started.'); });
  $('st-blank').addEventListener('click', function () {
    var p = add('Blank project', 'custom', { 'index.html': '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>My app</title>\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n<h1>My app</h1>\n<script src="app.js"></script>\n</body>\n</html>\n', 'style.css': 'body{font-family:system-ui,sans-serif;margin:24px}\n', 'app.js': '// Your code\n' }, 'Edited');
    if (p) open(p);
  });
  $('st-hero-demo').addEventListener('click', function () { var first = $('st-demos').querySelector('[data-open]'); if (first) first.click(); });
  $('st-q').addEventListener('input', sift);
  [].forEach.call(document.querySelectorAll('[data-filter]'), function (b) { b.addEventListener('click', function () { setFilter(b.getAttribute('data-filter')); }); });
  $('st-clear').addEventListener('click', function () { $('st-q').value = ''; setFilter('all'); $('st-q').focus(); });
  $('st-upgrade-close').addEventListener('click', function () { $('st-upgrade').close(); });
  resizer($('st-split-left'), 'left'); resizer($('st-split-right'), 'right');
  renderDemos(); sift(); renderAll(); connect();
  if (projects.length) { current = projects[0]; renderAll(); preview(); }
})();
