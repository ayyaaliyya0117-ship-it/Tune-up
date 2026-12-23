// Komponen UI & Template per-tab untuk Admin Panel TUNE UP
// Struktur bersih tanpa duplikasi tombol/fitur antar tab
window.AdminViews = (function () {
  const esc = window.esc;
  const PASTEL_SWATCHES = ['#8ec2f5', '#f4a0b8', '#b8a0d2', '#8fcfa5', '#f0cf74'];
  const STATUS_PRESETS = ['Aktif', 'Nonaktif', 'Hiatus'];
  const isImgUrl = v => /^https?:\/\/|^photos\/|\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(String(v || '').trim());

  function statusBadge(val) {
    const v = (val || 'Aktif').trim() || 'Aktif';
    const low = v.toLowerCase();
    const cls = low === 'aktif' ? 'st-aktif' : low === 'nonaktif' ? 'st-nonaktif' : 'st-other';
    return `<span class="badge-st ${cls}">● ${esc(v)}</span>`;
  }

  function statusField(val, labelText = 'Status') {
    const v = (val || 'Aktif').trim() || 'Aktif';
    const isPreset = STATUS_PRESETS.includes(v);
    return `<div class="st-wrap">
      <label>${labelText}</label>
      <select name="status_select" class="st-sel">
        ${STATUS_PRESETS.map(p => `<option value="${p}" ${v === p ? 'selected' : ''}>${p}</option>`).join('')}
        <option value="__other__" ${!isPreset ? 'selected' : ''}>Other (Tulis sendiri...)</option>
      </select>
      <input type="text" name="status_custom" class="st-cust" placeholder="Contoh: Cuti, Trial, Alumni" value="${!isPreset ? esc(v) : ''}" style="margin-top:6px;display:${!isPreset ? 'block' : 'none'}">
    </div>`;
  }

  function colorPicker(val) {
    const cur = (val || '#8ec2f5').trim();
    return `<div>
      <label>Warna Lingkaran</label>
      <div class="swatches">
        ${PASTEL_SWATCHES.map(c => `<button type="button" class="sw ${cur.toLowerCase() === c ? 'on' : ''}" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('')}
        <input type="text" name="bg_color" value="${esc(cur)}" style="width:88px;padding:4px 8px;font-size:.76rem">
      </div>
    </div>`;
  }

  function photoBox(photoPath, fallbackText, bgColor, inputName, delInfo) {
    const ini = (fallbackText || '?')[0].toUpperCase();
    const img = photoPath ? `<img src="${esc(photoPath)}" alt="" onerror="this.remove()">` : '';
    const delBtn = (photoPath && delInfo)
      ? `<button type="button" class="btn-sm btn-pink btnDelPhoto" data-tbl="${delInfo.tbl}" data-col="${delInfo.col}" data-id="${delInfo.id}" data-url="${esc(photoPath)}">🗑️ Hapus Foto</button>`
      : '';
    return `<div class="photo-box">
      <div class="ava-prev" style="background:${esc(bgColor || '#8ec2f5')}">${esc(ini)}${img}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <label class="upload-lbl">📷 Pilih Foto<input type="file" name="${inputName}" accept="image/*" class="file-prev-in"></label>
        ${delBtn}
      </div>
    </div>`;
  }

  function renderLoginHtml({ sb, err }) {
    const notCfg = !sb ? `<div class="alert bad">Supabase belum dikonfigurasi di <code>config.js</code>.</div>` : '';
    return `
      <div class="login-box">
        <div style="text-align:center;margin-bottom:10px"><img src="logo-nav.png" alt="Tune Up" style="height:48px;filter:drop-shadow(0 4px 10px rgba(105,155,224,.55))"></div>
        <h2 style="text-align:center;font-size:1.4rem;margin-bottom:4px">TUNE UP ADMIN</h2>
        <p style="text-align:center;color:var(--muted);margin-bottom:18px;font-size:.86rem">Masuk untuk kelola website TUNE UP</p>
        ${notCfg}
        ${err ? `<div class="alert bad">${esc(err)}</div>` : ''}
        <form id="loginForm">
          <label>Email Admin</label>
          <input type="email" name="email" required autofocus ${!sb ? 'disabled' : ''}>
          <label>Password</label>
          <input type="password" name="password" required ${!sb ? 'disabled' : ''}>
          <div class="actions" style="margin-top:18px">
            <button type="submit" style="flex:1" ${!sb ? 'disabled' : ''}>Masuk</button>
            <a href="index.html" class="btn btn-pink" onclick="event.preventDefault();window.location.replace('index.html')">← Website</a>
          </div>
        </form>
      </div>`;
  }

  function renderShellHtml({ profile, navGroups, flatNav, tab, bodyHtml }) {
    return `
      <header class="topbar">
        <a class="top-brand" href="index.html">
          <img src="logo-nav.png" alt="Tune Up">
          <span class="brand-txt">ADMIN PANEL</span>
        </a>
        <button class="top-toggle" id="topToggle" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
        <div class="top-menu" id="topMenu">
          <span class="badge-role">${esc(profile.display_name)}</span>
          <a class="tbtn" href="index.html">🌐 Lihat Website</a>
          <button class="tbtn" id="btnLogout">Keluar</button>
        </div>
      </header>
      <div class="shell">
        <aside class="sidebar">
          ${navGroups.map(g => `
            <div class="side-group">${esc(g.label)}</div>
            ${g.items.map(([k, ico, lbl, cnt]) => `<button type="button" class="nav-btn ${tab === k ? 'on' : ''}" data-tab="${k}">
              <span class="n-ico">${ico}</span><span>${lbl}</span>${cnt !== '' ? `<span class="n-cnt">${cnt}</span>` : ''}
            </button>`).join('')}
          `).join('')}
        </aside>
        <div class="content">
          <div class="m-tabs" id="mTabs">
            ${flatNav.map(([k, ico, lbl]) => `<button type="button" class="${tab === k ? 'on' : ''}" data-tab="${k}">${ico} ${lbl}</button>`).join('')}
          </div>
          ${bodyHtml}
        </div>
      </div>`;
  }

  const tabs = {
    // 1. RINGKASAN (Statistik & Monitor Status — tanpa duplikasi tombol dari tab lain)
    home({ profile, data, stats }) {
      const { totalMem, activeFown, openDivCount, openBaseCount } = stats;
      const bases = data.bases || [];
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">👋 Halo, ${esc(profile.display_name)}!</div>
            <div class="page-sub">Ringkasan kondisi konten dan status pendaftaran website TUNE UP saat ini.</div>
          </div>
        </div>
        <div class="stats">
          <button type="button" class="stat" data-go="fown">
            <div class="stat-ico">👑</div>
            <div class="stat-val">${data.fown.length}</div>
            <div class="stat-lbl">FOWN (${activeFown} Aktif)</div>
          </button>
          <button type="button" class="stat" data-go="divisi">
            <div class="stat-ico">🎷</div>
            <div class="stat-val">${data.divisions.length} Div · ${totalMem}</div>
            <div class="stat-lbl">Divisi &amp; Anggota</div>
          </button>
          <button type="button" class="stat" data-go="pendaftaran">
            <div class="stat-ico">📝</div>
            <div class="stat-val">${openDivCount} Div · ${openBaseCount} Base</div>
            <div class="stat-lbl">Pendaftaran Open</div>
          </button>
          <button type="button" class="stat" data-go="updates">
            <div class="stat-ico">📢</div>
            <div class="stat-val">${data.updates.length}</div>
            <div class="stat-lbl">Update Bulanan</div>
          </button>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>📋 Status Pendaftaran Saat Ini</h2>
            <button type="button" class="btn-sm" data-go="pendaftaran">Atur Pendaftaran →</button>
          </div>
          <div class="status-list">
            ${data.divisions.map(d => {
              const open = Boolean(d.reg_open && d.reg_url);
              return `<div class="status-row">
                <span>${esc(d.icon)} ${esc(d.title)}</span>
                <span class="badge-st ${open ? 'open' : 'closed'}">${open ? '● OPEN' : '● TUTUP'}</span>
              </div>`;
            }).join('')}
            ${bases.map(b => {
              const open = Boolean(b.reg_open && b.reg_url);
              return `<div class="status-row">
                <span>🏠 ${esc(b.base_label)} · ${esc(b.name)}</span>
                <span class="badge-st ${open ? 'open' : 'closed'}">${open ? '● OPEN' : '● TUTUP'}</span>
              </div>`;
            }).join('')}
          </div>
        </div>`;
    },

    // 2. HERO & FILOSOFI (Fokus identitas utama & teks filosofi)
    konten({ data }) {
      const st = data.settings;
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">🎨 Hero, Logo &amp; Filosofi</div>
            <div class="page-sub">Atur judul website, logo utama, link Telegram utama, dan teks filosofi.</div>
          </div>
        </div>
        <div class="card">
          <h2>✨ Identitas Hero &amp; Logo</h2>
          <form id="fHero">
            ${photoBox(st.logo_path, st.site_title || 'T', '#a2d2ff', 'logo_file', null)}
            <div class="grid2">
              <div><label>Judul Website</label><input type="text" name="site_title" value="${esc(st.site_title)}"></div>
              <div><label>Nama Base Utama</label><input type="text" name="base_name" value="${esc(st.base_name)}"></div>
            </div>
            <label>Tagline Hero</label><input type="text" name="tagline" value="${esc(st.tagline)}">
            <div class="grid2">
              <div><label>Link Grup Telegram Utama</label><input type="text" name="telegram_group_url" value="${esc(st.telegram_group_url)}"></div>
              <div><label>Link Channel Telegram (Bubble Kanan Bawah)</label><input type="text" name="telegram_channel_url" value="${esc(st.telegram_channel_url)}"></div>
            </div>
            <div class="actions"><button type="submit">💾 Simpan Hero &amp; Logo</button></div>
          </form>
        </div>

        <div class="card">
          <h2>💎 Filosofi &amp; Quote Story</h2>
          <form id="fFilosofi">
            <label>Paragraf 1 (Makna Karakter &amp; Musik)</label><textarea name="filosofi_1">${esc(st.filosofi_1)}</textarea>
            <label>Paragraf 2 (Makna Warna Pastel)</label><textarea name="filosofi_2">${esc(st.filosofi_2)}</textarea>
            <label>Paragraf 3 (Visi Kebersamaan)</label><textarea name="filosofi_3">${esc(st.filosofi_3)}</textarea>
            <div class="grid2">
              <div><label>Quote Story (Animasi Ketikan)</label><input type="text" name="quote_text" value="${esc(st.quote_text)}"></div>
              <div><label>Kalimat Penutup Story</label><input type="text" name="closing_text" value="${esc(st.closing_text)}"></div>
            </div>
            <div class="actions"><button type="submit">💾 Simpan Filosofi</button></div>
          </form>
        </div>`;
    },

    // 3. CHANNEL FOOTER (Tab khusus agar tidak campur dengan Hero & Filosofi)
    channels({ data, openAdd }) {
      const chColors = [['ch-blue', 'Baby Blue'], ['ch-pink', 'Soft Pink'], ['ch-lav', 'Lavender'], ['ch-mint', 'Mint'], ['ch-yellow', 'Butter Yellow']];
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">📡 Channel Footer</div>
            <div class="page-sub">Kelola tombol channel (CH OFC, Menfess, Shitpost, dll.) yang tampil di atas footer.</div>
          </div>
          <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="channel">${openAdd === 'channel' ? '✕ Tutup Form' : '➕ Tambah Channel'}</button>
        </div>
        <div class="card">
          ${openAdd === 'channel' ? `
          <form class="add-box fChannel" data-id="0">
            <h3 style="margin-top:0">➕ Tambah Channel Baru</h3>
            <div class="grid3">
              <div><label>Nama Channel</label><input type="text" name="name" placeholder="CH OFC / MENFESS" required></div>
              <div><label>Warna Tombol</label><select name="color_class">${chColors.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
              <div><label>Urutan</label><input type="number" name="sort_order" value="${(data.channels || []).length + 1}"></div>
            </div>
            <label>Link Channel</label><input type="text" name="url" placeholder="https://t.me/..." required style="margin-bottom:10px">
            ${photoBox('', 'C', '#a2d2ff', 'icon_file', null)}
            <div class="actions"><button type="submit" class="btn-mint btn-sm">Simpan Channel Baru</button></div>
          </form>` : ''}
          <div class="cards-2col">
            ${(data.channels || []).map(c => {
              const hasPhoto = isImgUrl(c.icon);
              return `<form class="item-row fChannel" data-id="${c.id}">
                <input type="hidden" name="icon_current" value="${esc(c.icon || '')}">
                ${photoBox(hasPhoto ? c.icon : '', c.name, '#a2d2ff', 'icon_file', hasPhoto ? { tbl: 'channels', col: 'icon', id: c.id } : null)}
                <div class="grid2">
                  <div><label>Nama</label><input type="text" name="name" value="${esc(c.name)}" required></div>
                  <div><label>Warna</label><select name="color_class">${chColors.map(([v, l]) => `<option value="${v}" ${c.color_class === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
                </div>
                <div class="grid2">
                  <div><label>Link Channel</label><input type="text" name="url" value="${esc(c.url)}" required></div>
                  <div><label>Urutan</label><input type="number" name="sort_order" value="${c.sort_order}"></div>
                </div>
                <div class="actions">
                  <button type="submit" class="btn-sm">💾 Simpan</button>
                  <button type="button" class="btn-sm btn-pink btnDel" data-tbl="channels" data-id="${c.id}">Hapus</button>
                </div>
              </form>`;
            }).join('')}
          </div>
        </div>`;
    },

    // 4. STORY TUNE UP
    story({ data, openAdd }) {
      const colors = [['--blue', 'Baby Blue', '#a2d2ff'], ['--pink', 'Soft Pink', '#ffb6c1'], ['--lav', 'Lavender', '#cdb4db'], ['--yellow', 'Butter Yellow', '#ffeeb8'], ['--mint', 'Mint', '#bde0c6']];
      const dotOf = cv => (colors.find(x => x[0] === cv)?.[2]) || '#a2d2ff';
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">📖 Story Tune Up</div>
            <div class="page-sub">Klik judul tahap untuk membuka dan mengedit ceritanya.</div>
          </div>
          <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="story">${openAdd === 'story' ? '✕ Tutup Form' : '➕ Tambah Tahap'}</button>
        </div>
        <div class="card">
          ${openAdd === 'story' ? `
          <form class="add-box fStory" data-id="0">
            <h3 style="margin-top:0">➕ Tambah Tahap Story Baru</h3>
            <div class="grid3">
              <div><label>Judul Tahap</label><input type="text" name="title" placeholder="Contoh: 2028 — TUR PERTAMA" required></div>
              <div><label>Warna Ikon</label><select name="color_var">${colors.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
              <div><label>Urutan</label><input type="number" name="sort_order" value="${data.stories.length + 1}"></div>
            </div>
            <label>Isi Cerita</label><textarea name="content" required></textarea>
            <div class="actions"><button type="submit" class="btn-mint btn-sm">Simpan Tahap Baru</button></div>
          </form>` : ''}
          ${data.stories.map((s, idx) => `<div class="acc-item${idx === 0 ? ' open' : ''}">
            <div class="acc-head">
              <div class="acc-title"><span class="acc-dot" style="background:${dotOf(s.color_var)}"></span><span>#${s.sort_order} · ${esc(s.title)}</span></div>
              <span style="font-size:.76rem;color:var(--muted);font-weight:700">Edit ▾</span>
            </div>
            <div class="acc-body">
              <form class="fStory" data-id="${s.id}">
                <div class="grid3">
                  <div><label>Judul Tahap</label><input type="text" name="title" value="${esc(s.title)}" required></div>
                  <div><label>Warna Ikon</label><select name="color_var">${colors.map(([v, l]) => `<option value="${v}" ${s.color_var === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
                  <div><label>Urutan</label><input type="number" name="sort_order" value="${s.sort_order}"></div>
                </div>
                <label>Isi Cerita</label><textarea name="content" required>${esc(s.content)}</textarea>
                <div class="actions">
                  <button type="submit" class="btn-sm">💾 Simpan</button>
                  <button type="button" class="btn-sm btn-pink btnDel" data-tbl="story_steps" data-id="${s.id}">Hapus</button>
                </div>
              </form>
            </div>
          </div>`).join('')}
        </div>`;
    },

    // 5. UPDATE BULANAN
    updates({ data, upFilter, openAdd }) {
      const st = data.settings;
      const cats = ['Event', 'Konten', 'Trend', 'Info'];
      const filtered = upFilter === 'Semua' ? data.updates : data.updates.filter(u => u.category === upFilter);
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">📢 Update Bulanan</div>
            <div class="page-sub">Posting event, konten, trend, atau pengumuman terbaru squad.</div>
          </div>
          <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="update">${openAdd === 'update' ? '✕ Tutup Form' : '➕ Tambah Update'}</button>
        </div>
        <div class="card">
          <div class="reg-display-bar">
            <label for="updatesDisplay" style="margin:0;white-space:nowrap">👁️ Tampilan di Website</label>
            <select id="updatesDisplay" class="div-select" style="max-width:440px">
              <option value="show" ${(st.updates_display || 'show') === 'show' ? 'selected' : ''}>Tampilkan Update Bulanan di Website</option>
              <option value="hide" ${st.updates_display === 'hide' ? 'selected' : ''}>Sembunyikan Update (Tampilkan Info Belum Ada Update)</option>
              <option value="hide_section" ${st.updates_display === 'hide_section' ? 'selected' : ''}>Sembunyikan Seluruh Bagian Update Bulanan</option>
            </select>
          </div>
          <div class="div-pills" style="margin-bottom:14px">
            ${['Semua', ...cats].map(c => `<button type="button" class="div-pill btnUpFilter ${upFilter === c ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('')}
          </div>
          ${openAdd === 'update' ? `
          <form class="add-box fUpdate" data-id="0">
            <h3 style="margin-top:0">➕ Posting Update Baru</h3>
            <div class="grid3">
              <div><label>Bulan</label><input type="text" name="month_label" placeholder="Desember 2026" required></div>
              <div><label>Kategori</label><select name="category">${cats.map(c => `<option>${c}</option>`).join('')}</select></div>
              <div><label>Urutan</label><input type="number" name="sort_order" value="1"></div>
            </div>
            <label>Judul Update</label><input type="text" name="title" required>
            <label>Isi / Deskripsi</label><textarea name="content" required></textarea>
            ${photoBox('', 'U', '#a2d2ff', 'photo_file', null)}
            <label>Link Tambahan (Opsional)</label><input type="text" name="link_url">
            <div class="actions"><button type="submit" class="btn-mint btn-sm">Posting Update</button></div>
          </form>` : ''}
          ${filtered.length ? filtered.map(u => `<div class="acc-item">
            <div class="acc-head">
              <div class="acc-title"><span class="pill-cat">${esc(u.category)}</span><span>${esc(u.title)}</span><small style="color:var(--muted);font-weight:700">· ${esc(u.month_label)}</small></div>
              <span style="font-size:.76rem;color:var(--muted);font-weight:700">Edit ▾</span>
            </div>
            <div class="acc-body">
              <form class="fUpdate" data-id="${u.id}">
                <input type="hidden" name="photo_path" value="${esc(u.photo_path)}">
                ${photoBox(u.photo_path, u.title, '#a2d2ff', 'photo_file', u.photo_path ? { tbl: 'updates', col: 'photo_path', id: u.id } : null)}
                <div class="grid3">
                  <div><label>Bulan</label><input type="text" name="month_label" value="${esc(u.month_label)}" required></div>
                  <div><label>Kategori</label><select name="category">${cats.map(c => `<option ${u.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
                  <div><label>Urutan</label><input type="number" name="sort_order" value="${u.sort_order}"></div>
                </div>
                <label>Judul Update</label><input type="text" name="title" value="${esc(u.title)}" required>
                <label>Isi / Deskripsi</label><textarea name="content" required>${esc(u.content)}</textarea>
                <label>Link Tambahan (Opsional)</label><input type="text" name="link_url" value="${esc(u.link_url)}">
                <div class="actions">
                  <button type="submit" class="btn-sm">💾 Simpan</button>
                  <button type="button" class="btn-sm btn-pink btnDel" data-tbl="updates" data-id="${u.id}">Hapus</button>
                </div>
              </form>
            </div>
          </div>`).join('') : '<p class="sub-txt" style="margin:0">Belum ada update pada kategori ini.</p>'}
        </div>`;
    },

    // 6. KODE PDN (Dropdown per kategori: FOWN, Admin Divisi, Member)
    pdn({ data, openAdd, pdnOpen }) {
      const cats = [
        ['FOWN', '🎼', 'FOWN', '#a2d2ff'],
        ['ADMIN', '🎷', 'ADMIN DIVISI', '#cdb4db'],
        ['MEMBER', '🎵', 'MEMBER', '#ffb6c1'],
      ];
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">🎼 Kode PDN</div>
            <div class="page-sub">Klik kategori (FOWN, Admin Divisi, atau Member) untuk membuka daftar kode PDN.</div>
          </div>
          <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="pdn">${openAdd === 'pdn' ? '✕ Tutup Form' : '➕ Tambah PDN'}</button>
        </div>
        <div class="card">
          ${openAdd === 'pdn' ? `
          <form class="add-box grid-pdn fPdn" data-id="0">
            <div><label>Kategori</label><select name="category">${cats.map(([val, , lbl]) => `<option value="${val}">${lbl}</option>`).join('')}</select></div>
            <div><label>Kode PDN</label><input type="text" name="code" required></div>
            <div><label>Keterangan</label><input type="text" name="label"></div>
            <div><label>Urutan</label><input type="number" name="sort_order" value="10"></div>
            <button type="submit" class="btn-mint btn-sm">Tambah</button>
          </form>` : ''}
          ${cats.map(([cat, ico, title, dotColor]) => {
            const items = data.pdn.filter(p => p.category === cat);
            const isOpen = Boolean(pdnOpen && pdnOpen[cat]);
            return `<div class="acc-item${isOpen ? ' open' : ''}">
              <div class="acc-head" data-pdn-toggle="${cat}">
                <div class="acc-title">
                  <span class="acc-dot" style="background:${dotColor}"></span>
                  <span>${ico} ${title}</span>
                  <span class="pill-cat">${items.length} kode</span>
                </div>
                <span class="acc-arrow" style="font-size:.78rem;color:var(--muted);font-weight:800">${isOpen ? 'Tutup ▴' : 'Buka ▾'}</span>
              </div>
              <div class="acc-body" style="padding-top:12px">
                ${items.length ? items.map(p => `<div class="item-row" style="padding:10px 12px;margin-bottom:8px">
                  <form class="grid-pdn fPdn" data-id="${p.id}">
                    <div><label>Kategori</label><select name="category">${cats.map(([val, , lbl]) => `<option value="${val}" ${p.category === val ? 'selected' : ''}>${lbl}</option>`).join('')}</select></div>
                    <div><label>Kode</label><input type="text" name="code" value="${esc(p.code)}" required></div>
                    <div><label>Keterangan</label><input type="text" name="label" value="${esc(p.label)}"></div>
                    <div><label>Urutan</label><input type="number" name="sort_order" value="${p.sort_order}"></div>
                    <div style="display:flex;gap:6px"><button type="submit" class="btn-sm">💾</button><button type="button" class="btn-sm btn-pink btnDel" data-tbl="pdn_items" data-id="${p.id}">🗑️</button></div>
                  </form>
                </div>`).join('') : '<p class="sub-txt" style="margin:0">Belum ada kode PDN di kategori ini.</p>'}
              </div>
            </div>`;
          }).join('')}
        </div>`;
    },

    // 7. FOWN (1 tombol Simpan Semua di header — tidak double atas & bawah)
    fown({ data, openAdd }) {
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">👑 Kelola FOWN</div>
            <div class="page-sub">Edit profil, foto, warna, urutan, dan status jajaran FOWN.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <input type="text" class="search-input" id="searchFown" placeholder="🔍 Cari nama / jabatan...">
            <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="fown">${openAdd === 'fown' ? '✕ Tutup Form' : '➕ Tambah FOWN'}</button>
            <button type="button" class="btn-sm" id="saveAllFown">💾 Simpan Semua</button>
          </div>
        </div>
        <div class="card">
          ${openAdd === 'fown' ? `
          <form id="fAddFown" class="add-box">
            <h3 style="margin-top:0">➕ Tambah FOWN Baru</h3>
            <div class="grid3">
              <div><label>Nama</label><input type="text" name="name" required></div>
              <div><label>Jabatan (Role)</label><input type="text" name="role_title" placeholder="OWNER / CO-OWNER" required></div>
              <div><label>Baris Tingkat (1=Atas)</label><input type="number" name="row_order" value="5"></div>
            </div>
            <div class="grid3">
              <div><label>Urutan di Baris</label><input type="number" name="sort_order" value="1"></div>
              ${colorPicker('#8ec2f5')}
              ${statusField('Aktif', 'Status')}
            </div>
            ${photoBox('', 'F', '#8ec2f5', 'photo_file', null)}
            <div class="actions"><button type="submit" class="btn-mint btn-sm">Tambah FOWN</button></div>
          </form>` : ''}
          <div class="cards-2col" id="fownList">
            ${data.fown.map(f => `<div class="item-row fown-item" data-id="${f.id}" data-search="${esc((f.name + ' ' + f.role_title).toLowerCase())}">
              <input type="hidden" name="photo_path" value="${esc(f.photo_path)}">
              <div class="item-top">
                ${photoBox(f.photo_path, f.name, f.bg_color, 'photo_file', { tbl: 'fown_members', col: 'photo_path', id: f.id })}
                ${statusBadge(f.status)}
              </div>
              <div class="grid2">
                <div><label>Nama</label><input type="text" name="name" value="${esc(f.name)}" required></div>
                <div><label>Jabatan</label><input type="text" name="role_title" value="${esc(f.role_title)}" required></div>
              </div>
              <div class="grid2">
                <div><label>Baris Tingkat</label><input type="number" name="row_order" value="${f.row_order}"></div>
                <div><label>Urutan</label><input type="number" name="sort_order" value="${f.sort_order}"></div>
              </div>
              <div class="grid2">
                ${colorPicker(f.bg_color)}
                ${statusField(f.status, 'Status')}
              </div>
              <div class="actions">
                <button type="button" class="btn-sm btnSaveOneFown">💾 Simpan</button>
                <button type="button" class="btn-sm btn-pink btnDel" data-tbl="fown_members" data-id="${f.id}">Hapus</button>
              </div>
            </div>`).join('')}
          </div>
        </div>`;
    },

    // 8. DIVISI & ANGGOTA (Khusus Profil Divisi, Lead & Anggota — Pendaftaran dipusatkan di tab Pendaftaran)
    divisi({ data, divSlug, openAdd }) {
      const d = data.divisions.find(x => x.slug === divSlug) || data.divisions[0];
      const mems = d ? data.division_members.filter(m => Number(m.division_id) === Number(d.id)) : [];
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">🎷 Divisi &amp; Anggota</div>
            <div class="page-sub">Pilih divisi untuk mengedit logo, lead, deskripsi, dan daftar anggotanya.</div>
          </div>
          ${d ? `<a class="btn btn-sm btn-ghost" href="index.html#div-${esc(d.slug)}">🌐 Lihat Halaman ${esc(d.title)}</a>` : ''}
        </div>
        <div class="div-picker-bar">
          <label for="divPicker" style="margin:0;white-space:nowrap">Pilih Divisi</label>
          <select id="divPicker" class="div-select">
            ${data.divisions.map(v => {
              const cnt = data.division_members.filter(m => Number(m.division_id) === Number(v.id)).length;
              return `<option value="${esc(v.slug)}" ${v.slug === d?.slug ? 'selected' : ''}>${esc(v.icon)} ${esc(v.title)} (${cnt} anggota)</option>`;
            }).join('')}
          </select>
        </div>
        ${d ? `
        <div class="card">
          <div class="card-head">
            <h2>${esc(d.icon)} Profil ${esc(d.title)} · PDN ${esc(d.code)}</h2>
            ${statusBadge(d.lead_status)}
          </div>
          <form class="fDiv" data-id="${d.id}">
            <input type="hidden" name="lead_photo" value="${esc(d.lead_photo)}">
            <input type="hidden" name="logo_path" value="${esc(d.logo_path || '')}">
            <div class="grid2">
              <div class="item-row" style="margin:0">
                <label style="margin-top:0">Logo Divisi (Halaman Utama)</label>
                ${photoBox(d.logo_path, d.icon, '#a2d2ff', 'logo_file', d.logo_path ? { tbl: 'divisions', col: 'logo_path', id: d.id } : null)}
              </div>
              <div class="item-row" style="margin:0">
                <label style="margin-top:0">Foto Lead Divisi (Halaman Anggota)</label>
                ${photoBox(d.lead_photo, d.lead_name, '#ffb6c1', 'lead_photo_file', d.lead_photo ? { tbl: 'divisions', col: 'lead_photo', id: d.id } : null)}
              </div>
            </div>
            <div class="grid2" style="margin-top:10px">
              <div><label>Nama Lead Divisi</label><input type="text" name="lead_name" value="${esc(d.lead_name)}" required></div>
              ${statusField(d.lead_status, 'Status Lead')}
            </div>
            <label>Deskripsi Divisi</label><textarea name="description">${esc(d.description)}</textarea>
            <div class="actions"><button type="submit">💾 Simpan Profil Divisi &amp; Lead</button></div>
          </form>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>👥 Anggota ${esc(d.title)} (${mems.length})</h2>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <input type="text" class="search-input" id="searchMem" placeholder="🔍 Cari nama / posisi...">
              <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="member">${openAdd === 'member' ? '✕ Tutup Form' : '➕ Tambah Anggota'}</button>
              ${mems.length ? `<button type="button" class="btn-sm btnSaveAllMem" data-div="${d.id}">💾 Simpan Semua</button>` : ''}
            </div>
          </div>
          ${openAdd === 'member' ? `
          <form class="add-box fAddMem" data-div="${d.id}">
            <h3 style="margin-top:0">➕ Tambah Anggota ke ${esc(d.title)}</h3>
            <div class="grid2">
              <div><label>Nama</label><input type="text" name="name" required></div>
              <div><label>Posisi / Tugas</label><input type="text" name="role_label" required></div>
            </div>
            <div class="grid2">
              <div><label>Urutan</label><input type="number" name="sort_order" value="${mems.length + 1}"></div>
              ${statusField('Aktif', 'Status Anggota')}
            </div>
            ${photoBox('', 'A', '#b8a0d2', 'photo_file', null)}
            <div class="actions"><button type="submit" class="btn-mint btn-sm">Tambah Anggota</button></div>
          </form>` : ''}
          ${mems.length ? `<div class="cards-2col" id="memList">${mems.map(m => `<div class="item-row mem-item" data-id="${m.id}" data-div="${d.id}" data-search="${esc((m.name + ' ' + m.role_label).toLowerCase())}">
            <input type="hidden" name="photo_path" value="${esc(m.photo_path)}">
            <div class="item-top">
              ${photoBox(m.photo_path, m.name, '#b8a0d2', 'photo_file', { tbl: 'division_members', col: 'photo_path', id: m.id })}
              ${statusBadge(m.status)}
            </div>
            <div class="grid2">
              <div><label>Nama</label><input type="text" name="name" value="${esc(m.name)}" required></div>
              <div><label>Posisi / Tugas</label><input type="text" name="role_label" value="${esc(m.role_label)}" required></div>
            </div>
            <div class="grid2">
              <div><label>Urutan</label><input type="number" name="sort_order" value="${m.sort_order}"></div>
              ${statusField(m.status, 'Status')}
            </div>
            <div class="actions">
              <button type="button" class="btn-sm btnSaveOneMem">💾 Simpan</button>
              <button type="button" class="btn-sm btn-pink btnDel" data-tbl="division_members" data-id="${m.id}">Hapus</button>
            </div>
          </div>`).join('')}</div>` : '<p class="sub-txt" style="margin:0">Belum ada anggota di divisi ini. Klik <b>➕ Tambah Anggota</b> di atas.</p>'}
        </div>` : ''}`;
    },

    // 9. PENDAFTARAN & BASE (Satu-satunya pusat kontrol seluruh Pendaftaran Admin Divisi & Member Base)
    pendaftaran({ data, openAdd }) {
      const st = data.settings;
      const bases = data.bases || [];
      const nextNum = bases.length + 1;
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">📝 Pendaftaran &amp; Base</div>
            <div class="page-sub">Semua pengaturan buka/tutup pendaftaran Admin Divisi dan Base Member ada di sini.</div>
          </div>
          <a class="btn btn-sm btn-ghost" href="index.html#daftar">🌐 Lihat Bagian Daftar</a>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>🎷 Pendaftaran Admin Divisi</h2>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_divs">✅ Buka Semua</button>
              <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_divs">🚫 Tutup Semua</button>
              <button type="button" class="btn-sm" id="saveAllRegDiv">💾 Simpan Semua Link</button>
            </div>
          </div>
          <div class="reg-display-bar">
            <label for="adminRegDisplay" style="margin:0;white-space:nowrap">👁️ Tampilan di Website</label>
            <select id="adminRegDisplay" class="div-select" style="max-width:420px">
              <option value="all" ${(st.admin_reg_display || 'all') === 'all' ? 'selected' : ''}>Tampilkan Semua Divisi (Buka &amp; Tutup)</option>
              <option value="open_only" ${st.admin_reg_display === 'open_only' ? 'selected' : ''}>Hanya Tampilkan Divisi yang Buka (Sembunyikan yang Tutup)</option>
              <option value="hide_if_closed" ${st.admin_reg_display === 'hide_if_closed' ? 'selected' : ''}>Sembunyikan Bagian Ini Otomatis Jika Semua Tutup</option>
              <option value="hidden" ${st.admin_reg_display === 'hidden' ? 'selected' : ''}>Sembunyikan Seluruh Bagian Admin Divisi</option>
            </select>
          </div>
          <div id="regDivList">
            ${data.divisions.map(d => `<div class="item-row reg-div-item grid-regdiv" data-id="${d.id}" style="padding:10px 14px">
              <div style="font-weight:800;font-size:.88rem">${esc(d.icon)} ${esc(d.title)} <small style="color:var(--muted)">(${esc(d.code)})</small></div>
              <select name="reg_open">
                <option value="1" ${d.reg_open ? 'selected' : ''}>✅ Buka</option>
                <option value="0" ${!d.reg_open ? 'selected' : ''}>🚫 Tutup</option>
              </select>
              <input type="text" name="reg_url" value="${esc(d.reg_url)}" placeholder="https://t.me/...">
              <button type="button" class="btn-sm btnSaveOneRegDiv">💾</button>
            </div>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>🏠 Pendaftaran Member (Base)</h2>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_bases">✅ Buka Semua</button>
              <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_bases">🚫 Tutup Semua</button>
              <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="base">${openAdd === 'base' ? '✕ Tutup Form' : '➕ Tambah Base'}</button>
            </div>
          </div>
          <div class="reg-display-bar">
            <label for="memberRegDisplay" style="margin:0;white-space:nowrap">👁️ Tampilan di Website</label>
            <select id="memberRegDisplay" class="div-select" style="max-width:420px">
              <option value="all" ${(st.member_reg_display || 'all') === 'all' ? 'selected' : ''}>Tampilkan Semua Base (Buka &amp; Tutup)</option>
              <option value="open_only" ${st.member_reg_display === 'open_only' ? 'selected' : ''}>Hanya Tampilkan Base yang Buka (Sembunyikan yang Tutup)</option>
              <option value="hide_if_closed" ${st.member_reg_display === 'hide_if_closed' ? 'selected' : ''}>Sembunyikan Bagian Ini Otomatis Jika Semua Tutup</option>
              <option value="hidden" ${st.member_reg_display === 'hidden' ? 'selected' : ''}>Sembunyikan Seluruh Bagian Member</option>
            </select>
          </div>
          ${openAdd === 'base' ? `
          <form id="fAddBase" class="add-box">
            <h3 style="margin-top:0">➕ Tambah Base Baru</h3>
            <div class="grid3">
              <div><label>Label</label><input type="text" name="base_label" value="Base ${nextNum}" required></div>
              <div><label>Nama Base</label><input type="text" name="name" placeholder="MELODY / HARMONY" required></div>
              <div><label>Urutan</label><input type="number" name="sort_order" value="${nextNum}"></div>
            </div>
            <label>Deskripsi Base</label><textarea name="description"></textarea>
            <div class="grid2">
              <div><label>Status</label><select name="reg_open"><option value="1">✅ Buka</option><option value="0">🚫 Tutup</option></select></div>
              <div><label>Link Daftar Base</label><input type="text" name="reg_url" placeholder="https://t.me/..."></div>
            </div>
            <div class="actions"><button type="submit" class="btn-mint btn-sm">Tambah Base</button></div>
          </form>` : ''}
          <div class="cards-2col">
            ${bases.map(b => `<form class="item-row fBase" data-id="${b.id}">
              <div class="grid3">
                <div><label>Label</label><input type="text" name="base_label" value="${esc(b.base_label)}" required></div>
                <div><label>Nama Base</label><input type="text" name="name" value="${esc(b.name)}" required></div>
                <div><label>Urutan</label><input type="number" name="sort_order" value="${b.sort_order}"></div>
              </div>
              <label>Deskripsi Base</label><textarea name="description">${esc(b.description)}</textarea>
              <div class="grid2">
                <div><label>Status</label><select name="reg_open">
                  <option value="1" ${b.reg_open ? 'selected' : ''}>✅ Buka</option>
                  <option value="0" ${!b.reg_open ? 'selected' : ''}>🚫 Tutup</option>
                </select></div>
                <div><label>Link Daftar</label><input type="text" name="reg_url" value="${esc(b.reg_url)}"></div>
              </div>
              <div class="actions">
                <button type="submit" class="btn-sm">💾 Simpan</button>
                <button type="button" class="btn-sm btn-pink btnDel" data-tbl="bases" data-id="${b.id}">Hapus</button>
              </div>
            </form>`).join('')}
          </div>
        </div>

        <div class="card">
          <h2>💬 Deskripsi Card Pendaftaran</h2>
          <form id="fRegDesc">
            <div class="grid2">
              <div><label>Deskripsi Card Admin Divisi</label><textarea name="admin_reg_desc">${esc(st.admin_reg_desc || '')}</textarea></div>
              <div><label>Deskripsi Card Member</label><textarea name="member_reg_desc">${esc(st.member_reg_desc || '')}</textarea></div>
            </div>
            <div class="actions"><button type="submit">💾 Simpan Deskripsi</button></div>
          </form>
        </div>`;
    },

    // 10. KELOLA ADMIN
    users({ user, profs, defaultRoleId, openAdd }) {
      return `
        <div class="page-bar">
          <div>
            <div class="page-title">👥 Kelola Admin</div>
            <div class="page-sub">Semua akun admin memiliki akses penuh ke seluruh fitur panel.</div>
          </div>
          <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="user">${openAdd === 'user' ? '✕ Tutup Form' : '➕ Tambah Admin'}</button>
        </div>
        <div class="card">
          ${openAdd === 'user' ? `
          <form id="fAddUser" class="add-box grid-user">
            <input type="hidden" name="role_id" value="${defaultRoleId}">
            <div><label>Email</label><input type="email" name="email" required></div>
            <div><label>Nama Tampilan</label><input type="text" name="display_name" required></div>
            <div><label>Password</label><input type="password" name="password" required minlength="6"></div>
            <button type="submit" class="btn-mint btn-sm">Tambah Admin</button>
          </form>` : ''}
          ${(profs || []).map(u => `<div class="item-row">
            <form class="grid-user fEditProf" data-id="${esc(u.id)}">
              <input type="hidden" name="role_id" value="${defaultRoleId}">
              <div><label>Email</label><input type="email" value="${esc(u.email)}" disabled></div>
              <div><label>Nama Tampilan</label><input type="text" name="display_name" value="${esc(u.display_name)}" required></div>
              <div><label>Password Baru (Opsional)</label><input type="password" name="password" placeholder="Kosongkan jika tetap"></div>
              <div style="display:flex;gap:6px"><button type="submit" class="btn-sm">💾 Simpan</button>${u.id !== user.id ? `<button type="button" class="btn-sm btn-pink btnDelUser" data-id="${esc(u.id)}">Hapus</button>` : ''}</div>
            </form>
          </div>`).join('')}
        </div>`;
    },
  };

  return { renderLoginHtml, renderShellHtml, tabs };
})();
