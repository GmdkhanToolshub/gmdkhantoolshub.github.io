/* Enquiry follow-up. The server decides who may see or change anything; this page only shows its answers. */
(function () {
  var root = document.getElementById('gi-leads'); if (!root) return;
  var api = ((window.GM_ACCOUNT && window.GM_ACCOUNT.apiBase) || '').replace(/\/+$/, '');
  var el = function (t, x, c) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  var csrf = '', filter = '';
  function say(text, link) { root.textContent = ''; root.appendChild(el('p', text)); if (link) { var a = el('a', link[1], 'btn btn-primary'); a.href = link[0]; root.appendChild(a); } }
  if (!api) return say('The account server is not switched on yet, so no enquiries are being stored.');
  function call(path, method, body) {
    return fetch(api + path, { method: method || 'GET', credentials: 'include', headers: body || method === 'DELETE' ? { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { if (!r.ok) { var e = new Error((b.error && b.error.message) || 'Request failed.'); e.status = r.status; throw e; } return b; }); });
  }
  function load() {
    call('/api/admin/leads' + (filter ? '?status=' + filter : '')).then(function (data) {
      csrf = data.csrf; root.textContent = '';
      var pick = el('select'); pick.setAttribute('aria-label', 'Show status'); [''].concat(data.statuses).forEach(function (s) { var o = el('option', s || 'All enquiries'); o.value = s; pick.appendChild(o); }); pick.value = filter; pick.addEventListener('change', function () { filter = pick.value; load(); }); root.appendChild(pick);
      if (!data.leads.length) root.appendChild(el('p', 'No enquiries here yet.'));
      data.leads.forEach(function (l) {
        var card = el('article', undefined, 'card'); card.appendChild(el('h2', l.organisation + ' · ' + l.type));
        card.appendChild(el('p', l.name + ' · ' + l.contact + ' · ' + l.industry + (l.country ? ' · ' + l.country : '') + ' · ' + l.created_at.slice(0, 10)));
        card.appendChild(el('p', l.message));
        var form = el('form', undefined, 'gi-form');
        var field = function (label, input) { var lab = el('label', label); lab.appendChild(input); form.appendChild(lab); return input; };
        var status = field('Status', el('select')); data.statuses.forEach(function (s) { var o = el('option', s); o.value = s; status.appendChild(o); }); status.value = l.status;
        var follow = field('Follow up on', el('input')); follow.type = 'date'; follow.value = l.follow_up_on;
        var note = field('Note', el('input')); note.maxLength = 1000; note.value = l.note;
        var row = el('div', undefined, 'gi-full btn-row'), save = el('button', 'Save', 'btn btn-primary'), del = el('button', 'Delete', 'btn btn-ghost'), msg = el('span', ''); save.type = 'submit'; del.type = 'button'; msg.setAttribute('role', 'status'); row.appendChild(save); row.appendChild(del); row.appendChild(msg); form.appendChild(row);
        form.addEventListener('submit', function (e) { e.preventDefault(); call('/api/admin/leads/' + l.id, 'PUT', { status: status.value, follow_up_on: follow.value, note: note.value }).then(function () { msg.textContent = 'Saved.'; }).catch(function (err) { msg.textContent = err.message; }); });
        del.addEventListener('click', function () { if (window.confirm('Delete this enquiry permanently?')) call('/api/admin/leads/' + l.id, 'DELETE').then(load).catch(function (err) { msg.textContent = err.message; }); });
        card.appendChild(form); root.appendChild(card);
      });
    }).catch(function (e) { if (e.status === 401) say('Sign in as administrator first, then reload this page.', ['../admin-payments/', 'Administrator sign-in']); else say(e.message); });
  }
  load();
})();
