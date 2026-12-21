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

  const leadSt = (d.lead_status || 'Aktif').trim() || 'Aktif';
  const leadLow = leadSt.toLowerCase().replace('-', '');
  const leadStCls = leadLow === 'aktif' ? 'st-aktif' : (leadLow === 'nonaktif' ? 'st-nonaktif' : 'st-other');
  const leadIni = (d.lead_name || '?')[0].toUpperCase();
  const leadImg = d.lead_photo ? `<img src="${esc(d.lead_photo)}" alt="${esc(d.lead_name)}" onerror="this.remove()">` : '';

  const leadSpotlight = `<div class="lead-spotlight${leadLow === 'nonaktif' ? ' is-nonaktif' : ''}">
    <div class="avatar-wrap">
      <div class="shape-bg"></div>
      <span class="lead-tag">★ LEAD</span>
      <div class="avatar" style="--av-bg:${bgs[0]}">${esc(leadIni)}${leadImg}</div>
    </div>
    <div class="lead-info">
      <div class="lead-crown">👑 LEAD ${esc(short)}</div>
      <div class="m-name">${esc(d.lead_name)}</div>
      <div class="m-role">Pemimpin ${esc(d.title)}</div>
      <div class="lead-meta">
        <span class="m-code">${esc(d.code)} · ${esc(short)}</span>
        <span class="m-status ${leadStCls}">● ${esc(leadSt)}</span>
      </div>
    </div>
  </div>`;

  const cards = members.map((m, i) => {
    const ini = (m.name || '?')[0].toUpperCase();
    const img = m.photo_path ? `<img src="${esc(m.photo_path)}" alt="${esc(m.name)}" onerror="this.remove()">` : '';
    const st = (m.status || 'Aktif').trim() || 'Aktif';
    const low = st.toLowerCase().replace('-', '');
    const stCls = low === 'aktif' ? 'st-aktif' : (low === 'nonaktif' ? 'st-nonaktif' : 'st-other');
    return `<div class="member-card${low === 'nonaktif' ? ' is-nonaktif' : ''}" style="animation-delay:${(i + 1) * .08}s">
      <div class="avatar-wrap">
        <div class="shape-bg"></div>
        <div class="avatar" style="--av-bg:${bgs[(i + 1) % 5]}">${esc(ini)}${img}</div>
      </div>
      <div class="m-role">${esc(m.role_label || 'ANGGOTA ' + short)}</div>
      <div class="m-name">${esc(m.name)}</div>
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
    <a class="l" href="index.html#lead">← KEMBALI</a><a class="l" href="index.html#fown">FOWN</a><a class="l" href="index.html#daftar">DAFTAR</a>${adminNav}</nav>
  <main>
    <header><small>STRUKTUR DIVISI · TUNE UP · RHYTHM</small><h1><span class="dv-ico">${esc(d.icon)}</span>${esc(d.title)}</h1><p>${esc(d.description)}</p></header>
    ${leadSpotlight}
    ${members.length ? `<div class="sec-divider">✦ ANGGOTA ${esc(d.title)} ✦</div><div class="team-grid">${cards}</div>` : ''}
    <div class="others">${links}</div>
  </main>
  <footer><b>TUNE UP</b> · Base RHYTHM<br>© 2026 Tune Up Squad</footer>`;
  if (window.mountBgmBtn) window.mountBgmBtn();
})();
