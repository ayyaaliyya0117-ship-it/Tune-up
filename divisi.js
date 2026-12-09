(async function () {
  const id = window.DIV_ID;
  if (!id) return;

  const esc = window.esc;
  const data = await window.fetchSiteData();
  const d = data.divisions.find(x => x.slug === id);
  if (!d) return;

  const members = data.division_members.filter(m => Number(m.division_id) === Number(d.id));
  const bgs = ['#8ec2f5', '#f4a0b8', '#b8a0d2', '#8fcfa5', '#f0cf74'];
  const short = d.title.replace(' DIVISION', '').replace(' TEAM', '');

  const people = [
    { name: d.lead_name, role: 'LEAD ' + short, photo: d.lead_photo, status: d.lead_status || 'Aktif', isLead: true },
    ...members.map(m => ({ name: m.name, role: m.role_label || 'ANGGOTA ' + short, photo: m.photo_path, status: m.status || 'Aktif', isLead: false })),
  ];

  const cards = people.map((p, i) => {
    const ini = (p.name || '?')[0].toUpperCase();
    const tag = p.isLead ? `<span class="lead-tag">★ LEAD</span>` : '';
    const img = p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}" onerror="this.remove()">` : '';
    const st = (p.status || 'Aktif').trim() || 'Aktif';
    const low = st.toLowerCase().replace('-', '');
    const stCls = low === 'aktif' ? 'st-aktif' : (low === 'nonaktif' ? 'st-nonaktif' : 'st-other');
    return `<div class="member-card${p.isLead ? ' is-lead' : ''}${low === 'nonaktif' ? ' is-nonaktif' : ''}" style="animation-delay:${i * .08}s">
      <div class="avatar-wrap">
        <div class="shape-bg"></div>
        ${tag}
        <div class="avatar" style="--av-bg:${bgs[i % 5]}">${esc(ini)}${img}</div>
      </div>
      <div class="m-role">${esc(p.role)}</div>
      <div class="m-name">${esc(p.name)}</div>
      <div class="m-code">${esc(d.code)} · ${esc(short)}</div>
      <span class="m-status ${stCls}">● ${esc(st)}</span>
    </div>`;
  }).join('');

  const sb = window.getSupabase();
  let isAdmin = false;
  if (sb) {
    try { const { data: { session } } = await sb.auth.getSession(); isAdmin = Boolean(session); } catch (_) {}
  }
  const adminNav = isAdmin ? `<a class="l on" href="admin.html">← ADMIN</a>` : '';
  document.title = d.title + ' — TUNE UP';
  document.body.className = 'div-' + id;
  const links = data.divisions.map(v => `<a href="${esc(v.page_file)}" class="${v.slug === d.slug ? 'on' : ''}">${esc(v.icon)} ${esc(v.title)}</a>`).join('');
  document.body.innerHTML = `
  <nav><a class="logo" href="index.html"><img src="logo-nav.png" alt="Tune Up"></a>
    <a class="l" href="index.html#lead">← KEMBALI</a><a class="l" href="index.html#fown">JAJARAN FOWN</a>${adminNav}</nav>
  <main>
    <header><small>ANGGOTA DIVISI · TUNE UP · RHYTHM</small><h1>${esc(d.icon)} ${esc(d.title)}</h1><p>${esc(d.description)}</p></header>
    <div class="team-grid">${cards}</div>
    <div class="others">${links}</div>
  </main>
  <footer><b>TUNE UP</b> · Base RHYTHM<br>© 2026 Tune Up Squad</footer>`;
})();
