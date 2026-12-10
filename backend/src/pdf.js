// Small PDF writer (no dependencies): A4 landscape, a title, key figures and a paged table. Standard Helvetica, Latin text.
const clean = s => String(s ?? '').replace(/[^\x20-\x7E]/g, '?').replace(/([\\()])/g, '\\$1');
const text = (x, y, size, s, bold) => `BT /F${bold ? 2 : 1} ${size} Tf ${x} ${y} Td (${clean(s)}) Tj ET\n`;

export function report({ title, subtitle, figures = [], columns, rows, sections }) {
  const W = 842, H = 595, M = 36, perPage = 27, pages = [];
  const list = sections || [{ columns, rows }];
  const count = list.reduce((a, s) => a + Math.max(1, Math.ceil(s.rows.length / perPage)), 0);
  let number = 0;
  for (const [n, { title: heading, columns, rows }] of list.entries()) {
  const widths = columns.map(c => c.width || 1), total = widths.reduce((a, b) => a + b, 0);
  const xs = []; let at = M; for (const w of widths) { xs.push(at); at += (W - 2 * M) * w / total; }
  const fit = (v, i) => { const max = Math.max(4, Math.floor(((W - 2 * M) * widths[i] / total) / 4.6)); const s = String(v ?? ''); return s.length > max ? s.slice(0, max - 2) + '..' : s; };
  for (let p = 0; p < Math.max(1, Math.ceil(rows.length / perPage)); p++) {
    let c = `0.03 0.09 0.24 rg 0 ${H - 62} ${W} 62 re f\n1 1 1 rg\n` + text(M, H - 30, 17, title, true) + text(M, H - 48, 9, subtitle) + '0.04 0.1 0.24 rg\n';
    let y = H - 86;
    if (n === 0 && p === 0 && figures.length) { figures.forEach((f, i) => { const x = M + i * ((W - 2 * M) / figures.length); c += text(x, y, 8, f[0]) + text(x, y - 16, 13, f[1], true); }); y -= 40; }
    if (heading) { c += text(M, y, 11, heading, true); y -= 20; }
    c += `0.92 0.94 0.99 rg ${M} ${y - 5} ${W - 2 * M} 17 re f\n0.04 0.1 0.24 rg\n`;
    columns.forEach((col, i) => { c += text(xs[i] + 3, y, 8, fit(col.header, i), true); });
    y -= 16;
    if (!rows.length) c += text(M + 3, y, 8, 'No records match the selected filters.');
    for (const row of rows.slice(p * perPage, (p + 1) * perPage)) { row.forEach((v, i) => { c += text(xs[i] + 3, y, 8, fit(v, i)); }); c += `0.85 0.88 0.94 RG 0.4 w ${M} ${y - 4} m ${W - M} ${y - 4} l S\n`; y -= 14; }
    c += text(M, 18, 7, 'GM Intelligence Hub - SAMPLE DATA - not real records') + text(W - M - 60, 18, 7, `Page ${++number} of ${count}`);
    pages.push(c);
  }
  }
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  const kids = [];
  for (const c of pages) {
    const page = objs.length + 1, stream = page + 1; kids.push(`${page} 0 R`);
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${stream} 0 R >>`, `<< /Length ${c.length} >>\nstream\n${c}\nendstream`);
  }
  objs[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;
  let out = '%PDF-1.4\n'; const offsets = [];
  objs.forEach((o, i) => { offsets.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new TextEncoder().encode(out);
}
