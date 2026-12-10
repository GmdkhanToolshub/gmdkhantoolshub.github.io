/* Request form. With the account server switched on it sends the enquiry; otherwise it only prepares a message on this device. */
(function () {
  var f = document.getElementById('gi-form'); if (!f) return;
  var api = ((window.GM_ACCOUNT && window.GM_ACCOUNT.apiBase) || '').replace(/\/+$/, '');
  var send = document.getElementById('gi-send'), sent = document.getElementById('gi-sent');
  if (api) send.textContent = 'Send my request';
  var v = function (n) { return (f.elements[n].value || '').trim(); };
  function prepare() {
    var text = 'GM Intelligence Hub request\nType: ' + v('type') + '\nName: ' + v('name') + '\nOrganisation: ' + v('org') + '\nIndustry: ' + v('industry') + '\nCountry: ' + (v('country') || 'not given') + '\nReply to: ' + v('reply') + '\n\nWhat the dashboard should answer:\n' + v('need') + '\n';
    document.getElementById('gi-text').value = text; var box = document.getElementById('gi-prepared'); box.hidden = false; box.scrollIntoView({ block: 'nearest' });
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!api) return prepare();
    send.disabled = true; sent.textContent = 'Sending…';
    fetch(api + '/api/intelligence/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: v('type'), name: v('name'), organisation: v('org'), industry: v('industry'), country: v('country'), contact: v('reply'), message: v('need'), website: v('website'), consent: f.elements.consent.checked, source: location.pathname }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (b) { if (!r.ok) throw new Error((b.error && b.error.message) || 'The request could not be sent.'); }); })
      .then(function () { sent.textContent = 'Thank you. Your request has been received.'; f.reset(); send.disabled = false; })
      .catch(function (err) { sent.textContent = err.message + ' You can send the message below yourself.'; send.disabled = false; prepare(); });
  });
  var copy = document.getElementById('gi-copy');
  if (copy) copy.addEventListener('click', function () {
    var t = document.getElementById('gi-text'), done = function (m) { document.getElementById('gi-copied').textContent = m; };
    if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(function () { done('Copied. Paste it into the contact form.'); }, function () { t.select(); done('Press Ctrl+C to copy.'); });
    else { t.select(); done('Press Ctrl+C to copy.'); }
  });
})();
