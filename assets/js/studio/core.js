/* GM AI App Studio: project rules shared by the page and the tests. No network, no storage. */
(function (g) {
  'use strict';
  var PATH_OK = /^(?!\/)[A-Za-z0-9_\-/]{1,60}\.(html|css|js|json|md|svg|txt)$/;
  var MAX_VERSIONS = 15;
  /* added to every preview: generated code gets no network, no forms leaving the page and no outside files */
  var PREVIEW_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
  /* allow-same-origin is deliberately absent, so generated code runs in an empty origin and cannot read this website's data */
  var SANDBOX = 'allow-scripts allow-forms allow-modals allow-downloads';
  var REPORTER = "<script>(function(){function s(t,m){parent.postMessage({gmStudio:t,message:String(m).slice(0,300)},'*')}" +
    "addEventListener('error',function(e){s('error',(e.message||'A file failed to load')+(e.lineno?' (line '+e.lineno+')':''))},true);" +
    "addEventListener('unhandledrejection',function(e){s('error',e.reason)});" +
    "addEventListener('securitypolicyviolation',function(e){s('error','Blocked: '+e.violatedDirective+' '+(e.blockedURI||''))});" +
    "addEventListener('load',function(){setTimeout(function(){s('ready','')},60)})})();<\/script>";

  function validPath(p) { return typeof p === 'string' && PATH_OK.test(p) && p.indexOf('..') < 0; }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function local(ref) { return ref.replace(/^\.\//, '').split(/[?#]/)[0]; }

  /** One HTML document for the sandboxed preview and the single-file export: local CSS and JS are placed inside it. */
  function assemble(files, forPreview) {
    var html = files['index.html'] || '<!doctype html><html><body><p>This project has no index.html.</p></body></html>';
    html = html.replace(/<link\b[^>]*>/gi, function (tag) {
      var m = /href\s*=\s*["']([^"']+)["']/i.exec(tag);
      return /stylesheet/i.test(tag) && m && own(files, local(m[1])) ? '<style>\n' + files[local(m[1])].replace(/<\/style/gi, '<\\/style') + '\n</style>' : tag;
    });
    html = html.replace(/<script\b([^>]*)\ssrc\s*=\s*["']([^"']+)["']([^>]*)>\s*<\/script>/gi, function (tag, a, src) {
      return own(files, local(src)) ? '<script>\n' + files[local(src)].replace(/<\/script/gi, '<\\/script') + '\n<\/script>' : tag;
    });
    if (!forPreview) return html;
    var head = '<meta http-equiv="Content-Security-Policy" content="' + PREVIEW_CSP + '">' + REPORTER;
    if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, function (m) { return m + head; });
    return '<!doctype html><head>' + head + '</head>' + html.replace(/<!doctype[^>]*>/i, '');
  }

  /* ---------- ZIP (stored, no compression) ---------- */
  var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(bytes) { var c = 0xffffffff, i; for (i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    function header(sig, len) { var b = new DataView(new ArrayBuffer(len)); b.setUint32(0, sig, true); return b; }
    Object.keys(files).filter(validPath).sort().forEach(function (name) {
      var data = enc.encode(files[name]), path = enc.encode(name), crc = crc32(data);
      var l = header(0x04034b50, 30);
      l.setUint16(4, 20, true); l.setUint16(6, 0x800, true); l.setUint16(12, 33, true);
      l.setUint32(14, crc, true); l.setUint32(18, data.length, true); l.setUint32(22, data.length, true); l.setUint16(26, path.length, true);
      parts.push(new Uint8Array(l.buffer), path, data);
      var c = header(0x02014b50, 46);
      c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 33, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, path.length, true); c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), path);
      offset += 30 + path.length + data.length;
    });
    var size = central.reduce(function (n, p) { return n + p.length; }, 0), count = central.length / 2, e = header(0x06054b50, 22);
    e.setUint16(8, count, true); e.setUint16(10, count, true); e.setUint32(12, size, true); e.setUint32(16, offset, true);
    var all = parts.concat(central, [new Uint8Array(e.buffer)]), out = new Uint8Array(all.reduce(function (n, p) { return n + p.length; }, 0)), at = 0;
    all.forEach(function (p) { out.set(p, at); at += p.length; });
    return out;
  }

  /* ---------- projects and versions ---------- */
  function copy(files) { var o = {}; Object.keys(files).forEach(function (k) { if (validPath(k) && typeof files[k] === 'string') o[k] = files[k]; }); return o; }
  function project(id, name, category, files, status, now) { return { id: id, name: String(name).slice(0, 80), category: category, created: now, modified: now, status: status, files: copy(files), versions: [], chat: [] }; }
  function snapshot(p, label, now) { p.versions.unshift({ at: now, label: String(label).slice(0, 80), files: copy(p.files) }); p.versions.length = Math.min(p.versions.length, MAX_VERSIONS); }
  /** Restoring keeps the current work as a version first, so nothing is lost. */
  function restore(p, index, now) {
    var v = p.versions[index];
    if (!v) return false;
    var files = copy(v.files);
    snapshot(p, 'Before restoring', now);
    p.files = files; p.modified = now;
    return true;
  }
  function slug(name) { return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'project'; }

  var api = { assemble: assemble, zip: zip, crc32: crc32, validPath: validPath, project: project, snapshot: snapshot, restore: restore, copy: copy, slug: slug, SANDBOX: SANDBOX, PREVIEW_CSP: PREVIEW_CSP, MAX_VERSIONS: MAX_VERSIONS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else g.Studio = api;
})(typeof window !== 'undefined' ? window : globalThis);
