// Vercel Serverless Function untuk membuat, reset password, dan menghapus user Supabase Auth secara aman
// Environment variables yang diset di Vercel Project -> Settings -> Environment Variables:
// - SUPABASE_URL
// - SUPABASE_SERVICE_ROLE_KEY

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !SERVICE_KEY) {
    return res.status(500).json({ error: 'SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diset di Vercel.' });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) return res.status(401).json({ error: 'Sesi tidak valid.' });
    const caller = await userRes.json();

    const profRes = await fetch(
      `${SUPABASE_URL}/rest/v1/admin_profiles?id=eq.${caller.id}&select=id,roles(permissions)`,
      { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } }
    );
    const profs = await profRes.json();
    const perms = profs?.[0]?.roles?.permissions || [];
    if (!perms.includes('users')) {
      return res.status(403).json({ error: 'Akses ditolak: hanya Super Admin yang boleh kelola user.' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const adminHeaders = {
      'Content-Type': 'application/json',
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
    };

    if (body.action === 'create') {
      const cRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ email: body.email, password: body.password, email_confirm: true }),
      });
      const created = await cRes.json();
      if (!cRes.ok) return res.status(400).json({ error: created.msg || created.message || 'Gagal membuat user.' });

      const pRes = await fetch(`${SUPABASE_URL}/rest/v1/admin_profiles`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ id: created.id, email: body.email, display_name: body.display_name, role_id: Number(body.role_id) }),
      });
      if (!pRes.ok) return res.status(400).json({ error: 'User dibuat, tapi gagal simpan profil role.' });
      return res.status(200).json({ ok: true, id: created.id });
    }

    if (body.action === 'reset_password') {
      const rRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${body.user_id}`, {
        method: 'PUT',
        headers: adminHeaders,
        body: JSON.stringify({ password: body.password }),
      });
      if (!rRes.ok) return res.status(400).json({ error: 'Gagal mengubah password.' });
      return res.status(200).json({ ok: true });
    }

    if (body.action === 'delete') {
      if (body.user_id === caller.id) {
        return res.status(400).json({ error: 'Tidak bisa menghapus akun sendiri.' });
      }
      const dRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${body.user_id}`, {
        method: 'DELETE',
        headers: adminHeaders,
      });
      if (!dRes.ok) return res.status(400).json({ error: 'Gagal menghapus user.' });
      return res.status(200).json({ ok: true });
    }

    return res.status(400).json({ error: 'Aksi tidak dikenal.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
};
