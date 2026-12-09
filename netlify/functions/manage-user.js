// Netlify Function untuk membuat, reset password, dan menghapus user Supabase Auth secara aman
// Environment variables yang wajib diset di Netlify Dashboard -> Site Configuration -> Environment variables:
// - SUPABASE_URL
// - SUPABASE_SERVICE_ROLE_KEY

exports.handler = async function (event) {
  const headers = { 'Content-Type': 'application/json' };
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !SERVICE_KEY) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: 'SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diset di Netlify.' }) };
  }

  const authHeader = event.headers.authorization || event.headers.Authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return { statusCode: 401, headers, body: JSON.stringify({ error: 'Unauthorized' }) };
  }

  try {
    // 1. Verifikasi token pemanggil & pastikan punya izin 'users'
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) return { statusCode: 401, headers, body: JSON.stringify({ error: 'Sesi tidak valid.' }) };
    const caller = await userRes.json();

    const profRes = await fetch(
      `${SUPABASE_URL}/rest/v1/admin_profiles?id=eq.${caller.id}&select=id,roles(permissions)`,
      { headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` } }
    );
    const profs = await profRes.json();
    const perms = profs?.[0]?.roles?.permissions || [];
    if (!perms.includes('users')) {
      return { statusCode: 403, headers, body: JSON.stringify({ error: 'Akses ditolak: hanya Super Admin yang boleh kelola user.' }) };
    }

    const body = JSON.parse(event.body || '{}');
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
      if (!cRes.ok) return { statusCode: 400, headers, body: JSON.stringify({ error: created.msg || created.message || 'Gagal membuat user.' }) };

      const pRes = await fetch(`${SUPABASE_URL}/rest/v1/admin_profiles`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ id: created.id, email: body.email, display_name: body.display_name, role_id: Number(body.role_id) }),
      });
      if (!pRes.ok) return { statusCode: 400, headers, body: JSON.stringify({ error: 'User dibuat, tapi gagal simpan profil role.' }) };
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true, id: created.id }) };
    }

    if (body.action === 'reset_password') {
      const rRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${body.user_id}`, {
        method: 'PUT',
        headers: adminHeaders,
        body: JSON.stringify({ password: body.password }),
      });
      if (!rRes.ok) return { statusCode: 400, headers, body: JSON.stringify({ error: 'Gagal mengubah password.' }) };
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    }

    if (body.action === 'delete') {
      if (body.user_id === caller.id) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Tidak bisa menghapus akun sendiri.' }) };
      }
      const dRes = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${body.user_id}`, {
        method: 'DELETE',
        headers: adminHeaders,
      });
      if (!dRes.ok) return { statusCode: 400, headers, body: JSON.stringify({ error: 'Gagal menghapus user.' }) };
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    }

    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Aksi tidak dikenal.' }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
