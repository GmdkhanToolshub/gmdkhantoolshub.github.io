// Business enquiries: a public form stores them; only a signed-in admin can read, follow up or delete them.
export const TYPES = ['Free demonstration', 'Custom dashboard', 'Premium membership', 'Business inquiry'];
export const STATUSES = ['new', 'contacted', 'demo-arranged', 'proposal-sent', 'won', 'closed'];

export function leads(h) {
  async function publicRoutes(req, env, path, m) {
    if (path !== '/api/intelligence/inquiry' || m !== 'POST') return null;
    // browsers always send Origin on a cross-site POST, so anything else is not our form
    if (!h.origins(env).includes(req.headers.get('Origin') || '')) throw h.bad('forbidden_origin', 'Request origin not allowed.', 403);
    await h.rateLimit(env, req, 'inquiry', 5, 600);
    const b = await h.json(req, 6000);
    if (b.website) return [{ ok: true }, 201]; // honeypot: people never see this field
    if (b.consent !== true) throw h.bad('consent_required', 'Please agree to be contacted about your request.');
    if (!TYPES.includes(b.type)) throw h.bad('invalid_type', 'Please check the request type.');
    const row = [h.rand(12), h.now(), h.now(), b.type, h.str(b.name, 2, 80, 'name'), h.str(b.organisation, 2, 120, 'organisation'), h.str(b.industry, 2, 40, 'industry'),
      h.optStr(b.country, 60, 'country'), h.str(b.contact, 5, 120, 'contact'), h.str(b.message, 10, 2000, 'message'), h.optStr(b.source, 120, 'source')];
    await env.DB.prepare('INSERT INTO inquiries(id,created_at,updated_at,type,name,organisation,industry,country,contact,message,source) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(...row).run();
    return [{ ok: true }, 201];
  }
  async function adminRoutes(req, env, admin, url, path, m) {
    if (path === '/api/admin/leads' && m === 'GET') {
      const status = url.searchParams.get('status') || '';
      const rs = STATUSES.includes(status)
        ? await env.DB.prepare('SELECT * FROM inquiries WHERE status=? ORDER BY created_at DESC LIMIT 200').bind(status).all()
        : await env.DB.prepare('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 200').all();
      return { leads: rs.results, statuses: STATUSES, csrf: admin.csrf };
    }
    const x = path.match(/^\/api\/admin\/leads\/([A-Za-z0-9_-]{6,40})$/);
    if (x && m === 'PUT') {
      const b = await h.json(req);
      if (!STATUSES.includes(b.status)) throw h.bad('invalid_status', 'Unknown status.');
      const follow = h.optStr(b.follow_up_on, 10, 'follow_up_on');
      if (follow && !/^\d{4}-\d{2}-\d{2}$/.test(follow)) throw h.bad('invalid_date', 'Use a date.');
      const r = await env.DB.prepare('UPDATE inquiries SET status=?, follow_up_on=?, note=?, updated_at=? WHERE id=?').bind(b.status, follow, h.optStr(b.note, 1000, 'note'), h.now(), x[1]).run();
      if (!r.meta.changes) throw h.bad('not_found', 'Enquiry not found.', 404);
      await h.audit(env, admin.id, 'lead.update', 'inquiry', x[1], b.status);
      return { ok: true };
    }
    if (x && m === 'DELETE') {
      h.need(admin, ['owner']);
      const r = await env.DB.prepare('DELETE FROM inquiries WHERE id=?').bind(x[1]).run();
      if (!r.meta.changes) throw h.bad('not_found', 'Enquiry not found.', 404);
      await h.audit(env, admin.id, 'lead.delete', 'inquiry', x[1], '');
      return { ok: true };
    }
    return null;
  }
  return { publicRoutes, adminRoutes };
}
