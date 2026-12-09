(async function () {
  const esc = window.esc, nl2br = window.nl2br;
  const data = await window.fetchSiteData();
  const st = data.settings;

  // Hero & Meta
  document.title = `${st.site_title || 'TUNE UP'} — Squad ${st.base_name || 'RHYTHM'}`;
  document.getElementById('heroTitle').textContent = st.site_title || 'TUNE UP';
  document.getElementById('heroTag').textContent = st.tagline || '';
  const heroBase = document.getElementById('heroBase');
  heroBase.textContent = st.base_name || 'RHYTHM';
  document.getElementById('mainLogo').src = st.logo_path || 'logo.jpg';
  document.getElementById('footTitle').textContent = st.site_title || 'TUNE UP';
  document.getElementById('footBase').textContent = st.base_name || 'RHYTHM';
  document.getElementById('daftarSub').textContent = `Bergabung bersama keluarga besar ${st.site_title || 'TUNE UP'} · Base ${st.base_name || 'RHYTHM'}`;
  document.getElementById('tgChannel').href = st.telegram_channel_url || 'https://t.me/tuneup_channel';

  // Filosofi
  document.getElementById('filosofiPanel').innerHTML = [st.filosofi_1, st.filosofi_2, st.filosofi_3]
    .filter(Boolean).map(p => `<p>${nl2br(p)}</p>`).join('');

  // Story
  document.getElementById('storyList').innerHTML = data.stories.map(s => `
    <div class="step reveal" style="--c:var(${esc(s.color_var || '--blue')})">
      <h3>${esc(s.title)}</h3>${nl2br(s.content)}
    </div>`).join('');
  document.getElementById('quoteText').textContent = st.quote_text || '';
  document.getElementById('closingText').textContent = st.closing_text || '';

  // PDN
  const pdnBy = { FOWN: [], ADMIN: [], MEMBER: [] };
  data.pdn.forEach(p => { if (pdnBy[p.category]) pdnBy[p.category].push(p); });
  document.getElementById('pdnCards').innerHTML = `
    <div class="card c1 reveal">
      <div class="card-head"><h3><span class="card-ico">🎼</span> FOWN</h3><span class="copy-hint">Klik kode 📋</span></div>
      <ul>${pdnBy.FOWN.map(p => `<li><b>${esc(p.code)}</b><span class="pdn-lbl">${esc(p.label)}</span></li>`).join('')}</ul>
    </div>
    <div class="card c2 reveal delay2">
      <div class="card-head"><h3><span class="card-ico">🎷</span> ADMIN</h3><span class="copy-hint">Klik kode 📋</span></div>
      <ul>${pdnBy.ADMIN.map(p => `<li><b>${esc(p.code)}</b><span class="pdn-lbl">${esc(p.label)}</span></li>`).join('')}</ul>
    </div>
    <div class="card c3 wide reveal">
      <div class="card-head"><h3><span class="card-ico">🎵</span> MEMBER</h3><span class="copy-hint">Klik PDN member untuk salin 📋</span></div>
      <div class="note">${pdnBy.MEMBER.map(p => `<span class="cp">${esc(p.code)}</span>`).join('')}</div>
    </div>`;

  const statusPill = raw => {
    const s = (raw || 'Aktif').trim() || 'Aktif';
    const low = s.toLowerCase();
    const cls = low === 'aktif' ? 'st-aktif' : (low === 'nonaktif' || low === 'non-aktif' ? 'st-nonaktif' : 'st-other');
    return `<span class="st-pill ${cls}">● ${esc(s)}</span>`;
  };

  // Jajaran FOWN
  const fownRows = new Map();
  data.fown.forEach(f => {
    const r = Number(f.row_order || 1);
    if (!fownRows.has(r)) fownRows.set(r, []);
    fownRows.get(r).push(f);
  });
  document.getElementById('fownLineup').innerHTML = [...fownRows.keys()].sort((a, b) => a - b).map(r => `
    <div class="row">${fownRows.get(r).map(m => {
      const ini = (m.name || '?')[0].toUpperCase();
      const img = m.photo_path ? `<img src="${esc(m.photo_path)}" alt="${esc(m.name)}" onerror="this.remove()">` : '';
      const non = String(m.status || 'Aktif').toLowerCase().replace('-', '') === 'nonaktif';
      return `<div class="person reveal${non ? ' is-nonaktif' : ''}">
        <div class="photo" style="background:${esc(m.bg_color || '#8ec2f5')}">${esc(ini)}${img}</div>
        <span class="role">${esc(m.role_title)}</span>
        <div class="name">${esc(m.name)}</div>
        ${statusPill(m.status)}
      </div>`;
    }).join('')}</div>`).join('');

  // Lead Divisi
  const leadBgs = ['#8ec2f5', '#f4a0b8', '#b8a0d2', '#8fcfa5', '#f0cf74', '#8ec2f5'];
  document.getElementById('leadsGrid').innerHTML = data.divisions.map((d, i) => {
    const ini = (d.lead_name || '?')[0].toUpperCase();
    const short = d.title.replace(' DIVISION', '').replace(' TEAM', '');
    const img = d.lead_photo ? `<img src="${esc(d.lead_photo)}" alt="${esc(d.lead_name)}" onerror="this.remove()">` : '';
    const non = String(d.lead_status || 'Aktif').toLowerCase().replace('-', '') === 'nonaktif';
    return `<div class="lead${non ? ' is-nonaktif' : ''}">
      <div class="lring"><div class="lpic" style="background:${leadBgs[i % leadBgs.length]}">${esc(ini)}${img}</div></div>
      <div class="ldiv">${esc(d.icon)} ${esc(d.title)}</div>
      <div class="lname">${esc(d.lead_name)}</div>
      <div class="lrole">LEAD ${esc(short)}</div>
      <div style="margin:-6px 0 12px">${statusPill(d.lead_status)}</div>
      <a class="lbtn" href="${esc(d.page_file)}">Lihat Anggota →</a>
    </div>`;
  }).join('');

  // Update Bulanan (tampil judul dulu, isi dibuka lewat dropdown)
  document.getElementById('updatesGrid').innerHTML = data.updates.map(u => {
    const ck = 'c-' + String(u.category || 'event').toLowerCase().replace(/[^a-z]/g, '');
    const cov = u.photo_path ? `<img class="ucover" src="${esc(u.photo_path)}" alt="${esc(u.title)}" onerror="this.remove()">` : '';
    const lnk = u.link_url ? `<a class="ulink" href="${esc(u.link_url)}" target="_blank" rel="noopener">Selengkapnya →</a>` : '';
    return `<article class="ucard">${cov}
      <div class="ubody">
        <div class="umeta"><span class="ucat ${ck}">${esc(u.category)}</span><span class="umonth">${esc(u.month_label)}</span></div>
        <div class="utitle">${esc(u.title)}</div>
        <button type="button" class="utoggle" aria-expanded="false"><span>Baca selengkapnya</span><span class="arr">▾</span></button>
        <div class="udrop">
          <div class="udesc">${nl2br(u.content)}</div>${lnk}
        </div>
      </div></article>`;
  }).join('');
  document.querySelectorAll('.utoggle').forEach(btn => btn.addEventListener('click', () => {
    const card = btn.closest('.ucard');
    const open = card.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.firstElementChild.textContent = open ? 'Tutup' : 'Baca selengkapnya';
  }));

  // Pendaftaran
  const anyAdminOpen = data.divisions.some(d => d.reg_open && d.reg_url);
  const isMemOpen = (st.member_reg_status || 'open') === 'open';
  document.getElementById('regGrid').innerHTML = `
    <div class="reg-card reg-admin">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:4px">
        <h3 style="margin:0">🎷 PENDAFTARAN ADMIN DIVISI</h3>
        <span class="mem-badge ${anyAdminOpen ? '' : 'closed'}" style="margin:0">${anyAdminOpen ? '● OPEN' : '● TUTUP'}</span>
      </div>
      <p class="reg-sub">Pilih divisi yang sesuai dengan minat dan bakatmu</p>
      <div class="reg-list">${data.divisions.map(d => {
        const open = Boolean(d.reg_open && d.reg_url);
        return `<div class="reg-row">
          <div class="reg-div-info"><span>${esc(d.icon)}</span><div>${esc(d.title)}<small>PDN: ${esc(d.code)}</small></div></div>
          ${open ? `<a class="reg-btn" href="${esc(d.reg_url)}" target="_blank" rel="noopener">Daftar →</a>` : `<span class="reg-closed">Tutup</span>`}
        </div>`;
      }).join('')}</div>
    </div>
    <div class="reg-card reg-member">
      <div>
        <h3>🎵 PENDAFTARAN MEMBER</h3>
        <p class="reg-sub">Jadilah bagian dari melodi TUNE UP</p>
        <span class="mem-badge ${isMemOpen ? '' : 'closed'}">${isMemOpen ? '● OPEN RECRUITMENT' : '● PENDAFTARAN TUTUP'}</span>
        <div class="mem-title">${esc(st.member_reg_title || 'Gabung Jadi Member Note!')}</div>
        <p class="mem-desc">${nl2br(st.member_reg_desc || '')}</p>
        <div class="mem-note" style="letter-spacing:.25em">${esc(st.base_name || 'RHYTHM')}</div>
      </div>
      <div>${isMemOpen && st.member_reg_url
        ? `<a class="mem-btn" href="${esc(st.member_reg_url)}" target="_blank" rel="noopener">Daftar Sebagai Member →</a>`
        : `<span class="reg-closed" style="display:inline-block;padding:10px 24px;font-size:.88rem">Pendaftaran Member Sedang Tutup</span>`}
      </div>
    </div>`;

  // Copy PDN 1 klik
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = 0;
    document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); return Promise.resolve();
  }
  const toast = document.getElementById('toast');
  document.querySelectorAll('.card li b, .cp').forEach(el => {
    el.title = 'Klik untuk salin';
    el.addEventListener('click', () => copyText(el.textContent.trim()).then(() => {
      toast.textContent = 'Disalin: ' + el.textContent.trim(); toast.classList.add('show');
      clearTimeout(window._t); window._t = setTimeout(() => toast.classList.remove('show'), 1400);
    }));
  });

  // Navbar mobile dropdown + tombol kembali ke Admin jika sedang login
  const navToggle = document.getElementById('navToggle'), navLinks = document.getElementById('navLinks');
  const sb = window.getSupabase();
  async function syncAdminNav() {
    navLinks.querySelectorAll('.nav-admin').forEach(el => el.remove());
    if (!sb) return;
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (session) {
        const a = document.createElement('a');
        a.href = 'admin.html';
        a.className = 'nav-admin';
        a.textContent = '← ADMIN';
        navLinks.appendChild(a);
      }
    } catch (_) {}
  }
  syncAdminNav();
  window.addEventListener('pageshow', syncAdminNav);
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open'); navToggle.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false');
  }));

  // Reveal animasi & not melayang
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } }), { threshold: .1 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  const n = document.getElementById('notes'), sy = ['♪', '♫', '♬', '★', '✦'], cl = ['#ffb6c1', '#cdb4db', '#a2d2ff', '#bde0c6', '#ffd97a'];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span'); s.textContent = sy[i % 5];
    s.style.left = Math.random() * 100 + '%'; s.style.fontSize = 14 + Math.random() * 26 + 'px'; s.style.color = cl[i % 5];
    s.style.animationDuration = 12 + Math.random() * 14 + 's'; s.style.animationDelay = -Math.random() * 20 + 's'; n.appendChild(s);
  }
})();
