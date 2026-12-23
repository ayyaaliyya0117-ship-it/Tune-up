(async function () {
  const esc = window.esc, nl2br = window.nl2br;
  const data = await window.fetchSiteData();
  const st = data.settings;

  // Hero & Meta
  const titleText = st.site_title || 'TUNE UP';
  document.title = `${titleText} — Squad ${st.base_name || 'RHYTHM'}`;
  document.getElementById('heroTitle').innerHTML = [...titleText].map((ch, idx) =>
    ch === ' ' ? `<span class="hl-sp">&nbsp;</span>` : `<span class="hl" style="--i:${idx}">${esc(ch)}</span>`
  ).join('');
  document.getElementById('heroTag').textContent = st.tagline || '';
  const heroBase = document.getElementById('heroBase');
  heroBase.textContent = st.base_name || 'RHYTHM';
  document.getElementById('mainLogo').src = st.logo_path || 'logo.jpg';
  document.getElementById('footTitle').textContent = st.site_title || 'TUNE UP';
  document.getElementById('footBase').textContent = st.base_name || 'RHYTHM';
  document.getElementById('daftarSub').textContent = `Bergabung bersama keluarga besar ${st.site_title || 'TUNE UP'} · Base ${st.base_name || 'RHYTHM'}`;
  document.getElementById('tgChannel').href = st.telegram_channel_url || 'https://t.me/tuneup_channel';
  const chBar = document.getElementById('chBar');
  if (chBar) {
    const isImg = v => /^https?:\/\/|^photos\/|\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(String(v || '').trim());
    chBar.innerHTML = (data.channels || []).map(c => {
      const ico = isImg(c.icon)
        ? `<img class="ch-ava" src="${esc(c.icon)}" alt="${esc(c.name)}" onerror="this.remove()">`
        : `<span class="ch-ava-ico">${esc(c.icon || '📢')}</span>`;
      return `<a class="ch-btn ${esc(c.color_class || 'ch-blue')}" href="${esc(c.url || '#')}" target="_blank" rel="noopener">${ico}<span>${esc(c.name)}</span></a>`;
    }).join('');
  }

  // Filosofi
  document.getElementById('filosofiPanel').innerHTML = [st.filosofi_1, st.filosofi_2, st.filosofi_3]
    .filter(Boolean).map(p => `<p>${nl2br(p)}</p>`).join('');

  // Story
  document.getElementById('storyList').innerHTML = data.stories.map(s => `
    <div class="step reveal" style="--c:var(${esc(s.color_var || '--blue')})">
      <h3>${esc(s.title)}</h3>${nl2br(s.content)}
    </div>`).join('');
  const quoteEl = document.getElementById('quoteText');
  const fullQuote = st.quote_text || '';
  quoteEl.textContent = '';
  quoteEl.dataset.fullQuote = fullQuote;
  document.getElementById('closingText').textContent = st.closing_text || '';

  // Interaksi klik warna -> tampilkan penjelasan warna
  const COLOR_DESC = {
    blue:   { title: 'Baby Blue (Warna Utama)', bg: 'var(--blue)',   text: 'Melambangkan ketenangan, kebebasan, dan kreativitas yang menjadi fondasi karakter TUNE UP.' },
    pink:   { title: 'Soft Pink',               bg: 'var(--pink)',   text: 'Merepresentasikan kelembutan, keramahan, dan rasa saling menghargai antar member.' },
    lav:    { title: 'Lavender',                bg: 'var(--lav)',    text: 'Melambangkan imajinasi, keunikan, dan sisi artistik dari beragam bakat di dalam squad.' },
    yellow: { title: 'Butter Yellow',           bg: 'var(--yellow)', text: 'Menghadirkan keceriaan, kehangatan, dan energi positif yang menyebarkan kebahagiaan.' },
    mint:   { title: 'Mint',                    bg: 'var(--mint)',   text: 'Merepresentasikan kesegaran, semangat baru, dan harmoni yang menyeimbangkan perbedaan.' },
  };
  const colorInfo = document.getElementById('colorInfo');
  document.querySelectorAll('#colorChips span').forEach(chip => chip.addEventListener('click', () => {
    const key = chip.dataset.color, info = COLOR_DESC[key];
    if (!info || !colorInfo) return;
    const wasActive = chip.classList.contains('active');
    document.querySelectorAll('#colorChips span').forEach(c => c.classList.remove('active'));
    if (wasActive) { colorInfo.classList.remove('show'); return; }
    chip.classList.add('active');
    colorInfo.style.borderLeftColor = info.bg;
    colorInfo.innerHTML = `<b>${info.title}</b>${info.text}`;
    colorInfo.classList.add('show');
  }));

  // PDN
  const pdnBy = { FOWN: [], ADMIN: [], MEMBER: [] };
  data.pdn.forEach(p => { if (pdnBy[p.category]) pdnBy[p.category].push(p); });
  document.getElementById('pdnCards').innerHTML = `
    <div class="card c1 pdn-acc reveal">
      <button type="button" class="pdn-toggle" aria-expanded="false">
        <span class="pdn-title"><span class="card-ico">🎼</span><span>FOWN</span></span>
        <span class="pdn-right"><span class="pdn-cnt">${pdnBy.FOWN.length} PDN</span><span class="pdn-arr">▾</span></span>
      </button>
      <div class="pdn-body">
        <div class="pdn-subbar"><span class="copy-hint">Klik PDN 📋</span></div>
        <ul>${pdnBy.FOWN.map(p => `<li><b>${esc(p.code)}</b><span class="pdn-lbl">${esc(p.label)}</span></li>`).join('')}</ul>
      </div>
    </div>
    <div class="card c2 pdn-acc reveal delay2">
      <button type="button" class="pdn-toggle" aria-expanded="false">
        <span class="pdn-title"><span class="card-ico">🎷</span><span>ADMIN DIVISI</span></span>
        <span class="pdn-right"><span class="pdn-cnt">${pdnBy.ADMIN.length} PDN</span><span class="pdn-arr">▾</span></span>
      </button>
      <div class="pdn-body">
        <div class="pdn-subbar"><span class="copy-hint">Klik PDN 📋</span></div>
        <ul>${pdnBy.ADMIN.map(p => `<li><b>${esc(p.code)}</b><span class="pdn-lbl">${esc(p.label)}</span></li>`).join('')}</ul>
      </div>
    </div>
    <div class="card c3 wide pdn-acc reveal">
      <button type="button" class="pdn-toggle" aria-expanded="false">
        <span class="pdn-title"><span class="card-ico">🎵</span><span>MEMBER</span></span>
        <span class="pdn-right"><span class="pdn-cnt">${pdnBy.MEMBER.length} PDN</span><span class="pdn-arr">▾</span></span>
      </button>
      <div class="pdn-body">
        <div class="pdn-subbar" style="justify-content:center"><span class="copy-hint">Klik PDN member untuk salin 📋</span></div>
        <div class="note">${pdnBy.MEMBER.map(p => `<span class="cp">${esc(p.code)}</span>`).join('')}</div>
      </div>
    </div>`;

  document.querySelectorAll('#pdnCards .pdn-toggle').forEach(btn => btn.addEventListener('click', () => {
    const card = btn.closest('.card');
    const open = card.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  }));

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

  // Admin Divisi (tampilkan Logo Divisi, klik Lihat Anggota buka view tanpa reload agar musik tidak putus!)
  const leadBgs = ['#8ec2f5', '#f4a0b8', '#b8a0d2', '#8fcfa5', '#f0cf74', '#8ec2f5'];
  document.getElementById('leadsGrid').innerHTML = data.divisions.map((d, i) => {
    const img = d.logo_path ? `<img src="${esc(d.logo_path)}" alt="${esc(d.title)}" onerror="this.remove()">` : '';
    return `<div class="lead">
      <div class="lring"><div class="lpic" style="background:${leadBgs[i % leadBgs.length]}">${esc(d.icon)}${img}</div></div>
      <div class="lname" style="margin-top:12px">${esc(d.title)}</div>
      <div class="lrole">PDN · ${esc(d.code)}</div>
      <p class="ldiv-desc">${esc(d.description || '')}</p>
      <a class="lbtn" href="#div-${esc(d.slug)}" data-div-slug="${esc(d.slug)}">Lihat Anggota →</a>
    </div>`;
  }).join('');

  const mainEl = document.querySelector('main');
  const divView = document.getElementById('divView');

  function openDivision(slug, pushHash = true) {
    const d = data.divisions.find(x => x.slug === slug);
    if (!d || !divView) return;
    const members = data.division_members.filter(m => Number(m.division_id) === Number(d.id));
    const bgs = ['#8ec2f5', '#f4a0b8', '#b8a0d2', '#8fcfa5', '#f0cf74'];
    const short = d.title.replace(' DIVISION', '').replace(' TEAM', '');
    const leadLow = String(d.lead_status || 'Aktif').toLowerCase().replace('-', '');
    const leadIni = (d.lead_name || '?')[0].toUpperCase();
    const leadImg = d.lead_photo ? `<img src="${esc(d.lead_photo)}" alt="${esc(d.lead_name)}" onerror="this.remove()">` : '';

    const cards = members.map((m, i) => {
      const ini = (m.name || '?')[0].toUpperCase();
      const img = m.photo_path ? `<img src="${esc(m.photo_path)}" alt="${esc(m.name)}" onerror="this.remove()">` : '';
      const non = String(m.status || 'Aktif').toLowerCase().replace('-', '') === 'nonaktif';
      return `<div class="member-card${non ? ' is-nonaktif' : ''}">
        <div class="avatar-wrap">
          <div class="shape-bg"></div>
          <div class="avatar" style="--av-bg:${bgs[(i + 1) % 5]}">${esc(ini)}${img}</div>
        </div>
        <div class="m-role">${esc(m.role_label || 'ANGGOTA ' + short)}</div>
        <div class="m-name">${esc(m.name)}</div>
        <div class="m-code">${esc(d.code)} · ${esc(short)}</div>
        ${statusPill(m.status)}
      </div>`;
    }).join('');

    divView.className = 'active div-' + d.slug;
    divView.innerHTML = `
      <button type="button" class="dv-back" id="dvBackBtn">← Kembali ke Beranda</button>
      <div class="dv-head">
        <small>STRUKTUR DIVISI · ${esc(st.site_title || 'TUNE UP')} · ${esc(st.base_name || 'RHYTHM')}</small>
        <h1><span class="dv-ico">${esc(d.icon)}</span>${esc(d.title)}</h1>
        <p>${esc(d.description)}</p>
      </div>
      <div class="lead-spotlight${leadLow === 'nonaktif' ? ' is-nonaktif' : ''}">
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
            ${statusPill(d.lead_status)}
          </div>
        </div>
      </div>
      ${members.length ? `<div class="sec-divider">✦ ANGGOTA ${esc(d.title)} ✦</div><div class="team-grid">${cards}</div>` : ''}
      <div class="others">${data.divisions.map(v =>
        `<button type="button" class="${v.slug === d.slug ? 'on' : ''}" data-div-slug="${esc(v.slug)}">${esc(v.icon)} ${esc(v.title)}</button>`
      ).join('')}</div>`;

    mainEl.style.display = 'none';
    if (pushHash && location.hash !== '#div-' + d.slug) location.hash = 'div-' + d.slug;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    document.getElementById('dvBackBtn')?.addEventListener('click', () => {
      closeDivision();
      location.hash = 'lead';
    });
    divView.querySelectorAll('[data-div-slug]').forEach(btn => btn.addEventListener('click', () => openDivision(btn.dataset.divSlug, true)));
  }

  function closeDivision() {
    if (!divView) return;
    divView.className = '';
    divView.innerHTML = '';
    mainEl.style.display = '';
  }

  document.querySelectorAll('#leadsGrid [data-div-slug]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    openDivision(a.dataset.divSlug, true);
  }));

  function handleHash() {
    const m = location.hash.match(/^#div-([a-z0-9_-]+)$/i);
    if (m) openDivision(m[1], false);
    else closeDivision();
  }
  window.addEventListener('hashchange', handleHash);
  handleHash();

  // Update Bulanan (tampil judul dulu, isi dibuka lewat dropdown; bisa disembunyikan dari admin)
  const upDisplay = st.updates_display || 'show';
  const upSection = document.getElementById('update');
  const upNavLink = document.querySelector('#navLinks a[href="#update"]');
  const upGrid = document.getElementById('updatesGrid');
  const upSwipeHint = upSection?.querySelector('.swipe-hint');

  if (upDisplay === 'hide_section') {
    if (upSection) upSection.style.display = 'none';
    if (upNavLink) upNavLink.style.display = 'none';
  } else {
    if (upSection) upSection.style.display = '';
    if (upNavLink) upNavLink.style.display = '';
    const showList = upDisplay === 'show' && data.updates.length > 0;
    upGrid.classList.toggle('single-card', !showList);
    if (upSwipeHint) upSwipeHint.style.display = showList ? '' : 'none';

    if (!showList) {
      upGrid.innerHTML = `
        <div class="reg-closed-banner">
          <span class="rc-spark s1">✦</span>
          <span class="rc-spark s2">♪</span>
          <span class="rc-spark s3">♫</span>
          <div class="rc-ico">📢</div>
          <div class="rc-pill"><span class="rc-dot"></span> BELUM ADA UPDATE TERBARU</div>
          <h3 class="rc-title">Belum Ada Update Bulanan</h3>
          <p class="rc-desc">Saat ini belum ada event, konten, atau kabar bulanan terbaru dari <b>${esc(st.site_title || 'TUNE UP')}</b>. Pantau terus untuk update seru berikutnya ya! ✨</p>
        </div>`;
    } else {
      upGrid.innerHTML = data.updates.map(u => {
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
    }
  }

  // Pendaftaran (Admin Divisi + Member Multi-Base langsung di halaman utama)
  const openDivs = data.divisions.filter(d => Boolean(d.reg_open && d.reg_url));
  const anyAdminOpen = openDivs.length > 0;
  const regDisplay = st.admin_reg_display || 'all';
  const hideAdminCard = regDisplay === 'hidden' || (regDisplay === 'hide_if_closed' && !anyAdminOpen);
  const visibleDivs = (regDisplay === 'open_only' || regDisplay === 'hide_if_closed') ? openDivs : data.divisions;

  const bases = data.bases || [];
  const openBases = bases.filter(b => Boolean(b.reg_open && b.reg_url));
  const anyBaseOpen = openBases.length > 0;
  const memDisplay = st.member_reg_display || 'all';
  const hideMemberCard = memDisplay === 'hidden' || (memDisplay === 'hide_if_closed' && !anyBaseOpen);
  const visibleBases = (memDisplay === 'open_only' || memDisplay === 'hide_if_closed') ? openBases : bases;

  const bothHidden = hideAdminCard && hideMemberCard;
  const regGridEl = document.getElementById('regGrid');
  regGridEl.classList.toggle('single-card', bothHidden || (hideAdminCard !== hideMemberCard));

  const adminCardHtml = hideAdminCard ? '' : `
    <div class="reg-card reg-admin">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:4px">
        <h3 style="margin:0"><span class="ico-raw">🎷</span> PENDAFTARAN ADMIN DIVISI</h3>
        <span class="mem-badge ${anyAdminOpen ? '' : 'closed'}" style="margin:0">${anyAdminOpen ? '● OPEN' : '● TUTUP'}</span>
      </div>
      <p class="reg-sub">${nl2br(st.admin_reg_desc || 'Pilih divisi yang sesuai dengan minat dan bakatmu.')}</p>
      ${visibleDivs.length ? `
        <button type="button" class="reg-drop-btn" id="regDivToggle" aria-expanded="false">
          <span>🎷 Lihat Daftar Divisi (${visibleDivs.length})</span>
          <span class="reg-arr">▾</span>
        </button>
        <div class="reg-list">${visibleDivs.map(d => {
          const open = Boolean(d.reg_open && d.reg_url);
          return `<div class="reg-row">
            <div class="reg-div-info"><span>${esc(d.icon)}</span><div>${esc(d.title)}<small>PDN: ${esc(d.code)}</small></div></div>
            ${open ? `<a class="reg-btn" href="${esc(d.reg_url)}" target="_blank" rel="noopener">Daftar →</a>` : `<span class="reg-closed">Tutup</span>`}
          </div>`;
        }).join('')}</div>
      ` : `<div class="reg-empty">Saat ini belum ada divisi yang membuka pendaftaran.</div>`}
    </div>`;

  const memberCardHtml = hideMemberCard ? '' : `
    <div class="reg-card reg-member" style="text-align:left;justify-content:flex-start">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:4px">
        <h3 style="margin:0"><span class="ico-raw">🎵</span> PENDAFTARAN MEMBER</h3>
        <span class="mem-badge ${anyBaseOpen ? '' : 'closed'}" style="margin:0">${anyBaseOpen ? '● OPEN' : '● TUTUP'}</span>
      </div>
      <p class="reg-sub">${nl2br(st.member_reg_desc || 'Pilih base TUNE UP yang sedang open recruitment!')}</p>
      ${visibleBases.length ? `
        <div class="base-list">${visibleBases.map(b => {
          const open = Boolean(b.reg_open && b.reg_url);
          return `<div class="base-card">
            <div class="base-top">
              <div class="base-pill">
                <span class="base-num">${esc(b.base_label || 'Base')}</span>
                <span class="base-name">${esc(b.name)}</span>
              </div>
              <span class="mem-badge ${open ? '' : 'closed'}" style="margin:0">${open ? '● OPEN' : '● TUTUP'}</span>
            </div>
            <p class="base-desc">${nl2br(b.description || '')}</p>
            ${open
              ? `<a class="mem-btn" style="padding:10px 22px;font-size:.85rem" href="${esc(b.reg_url)}" target="_blank" rel="noopener">Daftar Member ${esc(b.name)} →</a>`
              : `<span class="reg-closed" style="display:inline-block">Pendaftaran ${esc(b.name)} Tutup</span>`}
          </div>`;
        }).join('')}</div>
      ` : `<div class="reg-empty">Saat ini belum ada base yang membuka pendaftaran.</div>`}
    </div>`;

  const closedBannerHtml = `
    <div class="reg-closed-banner">
      <span class="rc-spark s1">✦</span>
      <span class="rc-spark s2">♪</span>
      <span class="rc-spark s3">♫</span>
      <div class="rc-ico">🎵</div>
      <div class="rc-pill"><span class="rc-dot"></span> TIDAK MEMBUKA PENDAFTARAN</div>
      <h3 class="rc-title">Pendaftaran Sedang Ditutup</h3>
      <p class="rc-desc">Saat ini <b>${esc(st.site_title || 'TUNE UP')}</b> sedang tidak membuka pendaftaran Admin Divisi maupun Member. Pantau terus kabar <em>open recruitment</em> selanjutnya di channel kami ya! ✨</p>
    </div>`;

  regGridEl.innerHTML = bothHidden ? closedBannerHtml : `${adminCardHtml}${memberCardHtml}`;

  const regDivToggle = document.getElementById('regDivToggle');
  regDivToggle?.addEventListener('click', () => {
    const card = regDivToggle.closest('.reg-admin');
    const open = card.classList.toggle('open');
    regDivToggle.setAttribute('aria-expanded', String(open));
    regDivToggle.firstElementChild.textContent = open
      ? `🎷 Tutup Daftar Divisi (${visibleDivs.length})`
      : `🎷 Lihat Daftar Divisi (${visibleDivs.length})`;
  });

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

  // Animasi ketikan (typewriter) berulang tiap 6 detik jeda untuk quote Story
  let twTimer = null;
  function stopTypewriter(el) {
    if (twTimer) { clearTimeout(twTimer); twTimer = null; }
    if (el) el.dataset.typing = '';
  }
  function startTypewriter(el) {
    if (!el || el.dataset.typing === '1') return;
    el.dataset.typing = '1';
    const text = el.dataset.fullQuote || '';
    const chars = [...text];
    const runCycle = () => {
      if (el.dataset.typing !== '1') return;
      let i = 0;
      const span = document.createElement('span');
      const cur = document.createElement('span');
      cur.className = 'tw-cur';
      el.innerHTML = '';
      el.appendChild(span);
      el.appendChild(cur);
      const stepType = () => {
        if (el.dataset.typing !== '1') return;
        if (i < chars.length) {
          span.textContent += chars[i++];
          twTimer = setTimeout(stepType, chars[i - 1] === ',' || chars[i - 1] === '.' ? 160 : 42);
        } else {
          // Jeda 6 detik setelah selesai, lalu mulai mengetik ulang
          twTimer = setTimeout(runCycle, 6000);
        }
      };
      twTimer = setTimeout(stepType, 350);
    };
    runCycle();
  }

  // Reveal animasi: Story selalu berjalan ulang setiap kali masuk layar (scroll atas maupun bawah)
  const storyIo = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('show');
      if (e.target.id === 'quoteText') startTypewriter(e.target);
    } else {
      e.target.classList.remove('show');
      if (e.target.id === 'quoteText') stopTypewriter(e.target);
    }
  }), { threshold: .28, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('#story .step.reveal, #story .quote.reveal, #story .closing.reveal').forEach(el => storyIo.observe(el));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } }), { threshold: .1 });
  document.querySelectorAll('.reveal:not(#story .step):not(#story .quote):not(#story .closing)').forEach(el => io.observe(el));
  const n = document.getElementById('notes'), sy = ['♪', '♫', '♬', '★', '✦'], cl = ['#ffb6c1', '#cdb4db', '#a2d2ff', '#bde0c6', '#ffd97a'];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement('span'); s.textContent = sy[i % 5];
    s.style.left = Math.random() * 100 + '%'; s.style.fontSize = 14 + Math.random() * 26 + 'px'; s.style.color = cl[i % 5];
    s.style.animationDuration = 12 + Math.random() * 14 + 's'; s.style.animationDelay = -Math.random() * 20 + 's'; n.appendChild(s);
  }
})();
