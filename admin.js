(async function () {
  const esc = window.esc;
  const root = document.getElementById('root');
  const toastEl = document.getElementById('adminToast');

  const ALL_PERMS = {
    hero: 'Edit Hero & Logo', filosofi: 'Edit Filosofi & Quote', story: 'Edit Story',
    pdn: 'Edit PDN', fown: 'Edit FOWN', divisi: 'Edit Divisi & Anggota',
    updates: 'Edit Update Bulanan', users: 'Kelola Admin',
  };
  const PASTEL_SWATCHES = ['#8ec2f5', '#f4a0b8', '#b8a0d2', '#8fcfa5', '#f0cf74'];
  const STATUS_PRESETS = ['Aktif', 'Nonaktif', 'Hiatus'];
  const isImgUrl = v => /^https?:\/\/|^photos\/|\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(String(v || '').trim());

  let sb = window.getSupabase();
  let state = {
    user: null, profile: null, perms: [],
    tab: 'home', divSlug: '', upFilter: 'Semua',
    openAdd: null, // 'channel' | 'story' | 'pdn' | 'fown' | 'member' | 'base' | 'update' | 'user'
    err: '',
  };

  const hasPerm = p => state.perms.includes(p);

  function showToast(msg, isErr = false) {
    if (!toastEl || !msg) return;
    toastEl.textContent = (isErr ? '❌ ' : '✅ ') + msg;
    toastEl.className = 'show ' + (isErr ? 'bad' : 'ok');
    clearTimeout(window._admToastTimer);
    window._admToastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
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

  function readStatus(el) {
    const sel = el.querySelector('select[name="status_select"]')?.value || 'Aktif';
    if (sel === '__other__') return el.querySelector('input[name="status_custom"]')?.value.trim() || 'Aktif';
    return sel;
  }

  function colorPicker(val) {
    const cur = (val || '#8ec2f5').trim();
    return `<div>
      <label>Warna Lingkaran</label>
      <div class="swatches">
        ${PASTEL_SWATCHES.map(c => `<button type="button" class="sw ${cur.toLowerCase() === c ? 'on' : ''}" data-c="${c}" style="background:${c}" title="${c}"></button>`).join('')}
        <input type="text" name="bg_color" value="${esc(cur)}" style="width:92px;padding:4px 8px;font-size:.78rem">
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

  async function loadSession() {
    if (!sb) return;
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { state.user = null; state.profile = null; state.perms = []; return; }
    state.user = session.user;
    const { data: prof, error } = await sb
      .from('admin_profiles')
      .select('*, roles(id, name, label, permissions)')
      .eq('id', session.user.id)
      .single();
    if (error || !prof) {
      await sb.auth.signOut();
      state.user = null;
      state.err = 'Akun ini belum terdaftar di tabel admin_profiles.';
      return;
    }
    state.profile = prof;
    state.perms = Object.keys(ALL_PERMS);
  }

  function renderLogin() {
    const notCfg = !sb ? `<div class="alert bad">Supabase belum dikonfigurasi di <code>config.js</code>.</div>` : '';
    root.innerHTML = `
      <div class="login-box">
        <div style="text-align:center;margin-bottom:10px"><img src="logo-nav.png" alt="Tune Up" style="height:48px;filter:drop-shadow(0 4px 10px rgba(105,155,224,.55))"></div>
        <h2 style="text-align:center;font-size:1.4rem;margin-bottom:4px">TUNE UP ADMIN</h2>
        <p style="text-align:center;color:var(--muted);margin-bottom:18px;font-size:.86rem">Masuk untuk kelola website dengan cepat</p>
        ${notCfg}
        ${state.err ? `<div class="alert bad">${esc(state.err)}</div>` : ''}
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
    document.getElementById('loginForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      state.err = '';
      const btn = e.target.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = '⏳ Masuk...'; }
      const fd = new FormData(e.target);
      const { error } = await sb.auth.signInWithPassword({ email: String(fd.get('email')).trim(), password: String(fd.get('password')) });
      if (error) { state.err = 'Email atau password salah.'; render(); return; }
      await loadSession();
      render();
      if (state.profile) showToast('Selamat datang, ' + state.profile.display_name + '!');
    });
  }

  async function renderDashboard(preserveScroll = false) {
    const prevY = preserveScroll ? window.scrollY : 0;
    const data = await window.fetchSiteData();
    const totalMem = data.division_members.length;
    const activeFown = data.fown.filter(f => String(f.status || 'Aktif').toLowerCase() === 'aktif').length;
    const openDivCount = data.divisions.filter(d => d.reg_open && d.reg_url).length;
    const openBaseCount = (data.bases || []).filter(b => b.reg_open && b.reg_url).length;

    const navItems = [
      ['home', '🏠', 'Ringkasan', ''],
      ['konten', '🎨', 'Tampilan & Channel', (data.channels || []).length],
      ['story', '📖', 'Story Tune Up', data.stories.length],
      ['pdn', '🎼', 'PDN', data.pdn.length],
      ['fown', '👑', 'FOWN', data.fown.length],
      ['divisi', '🎷', 'Divisi & Anggota', totalMem],
      ['pendaftaran', '📝', 'Pendaftaran & Base', (data.bases || []).length],
      ['updates', '📢', 'Update Bulanan', data.updates.length],
      ['users', '👥', 'Kelola Admin', ''],
    ];
    if (!navItems.some(t => t[0] === state.tab)) state.tab = 'home';

    let bodyHtml = '';

    // 1. RINGKASAN
    if (state.tab === 'home') {
      bodyHtml = `
        <div class="card">
          <div class="card-head">
            <div>
              <h2>👋 Halo, ${esc(state.profile.display_name)}!</h2>
              <p class="sub-txt" style="margin:0">Pilih bagian yang ingin diedit, atau atur status pendaftaran langsung dari sini.</p>
            </div>
            <a class="btn btn-mint" href="index.html">🌐 Buka Website</a>
          </div>
          <div class="stats" style="margin-top:16px">
            <button type="button" class="stat" data-go="fown"><div class="stat-ico">👑</div><div class="stat-val">${data.fown.length}</div><div class="stat-lbl">FOWN (${activeFown} Aktif)</div></button>
            <button type="button" class="stat" data-go="divisi"><div class="stat-ico">🎷</div><div class="stat-val">${data.divisions.length} / ${totalMem}</div><div class="stat-lbl">Divisi &amp; Anggota</div></button>
            <button type="button" class="stat" data-go="pendaftaran"><div class="stat-ico">📝</div><div class="stat-val">${openDivCount} Div · ${openBaseCount} Base</div><div class="stat-lbl">Pendaftaran Open</div></button>
            <button type="button" class="stat" data-go="updates"><div class="stat-ico">📢</div><div class="stat-val">${data.updates.length}</div><div class="stat-lbl">Update Bulanan</div></button>
          </div>
        </div>
        <div class="card">
          <h2>⚡ Kontrol Cepat Pendaftaran</h2>
          <p class="sub-txt">Buka atau tutup tombol daftar di website dalam 1 klik.</p>
          <div class="actions">
            <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_divs">✅ Buka Semua Divisi</button>
            <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_divs">🚫 Tutup Semua Divisi</button>
            <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_bases">🎵 Buka Semua Base</button>
            <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_bases">🚫 Tutup Semua Base</button>
            <button type="button" class="btn-sm btnBulkReg" data-mode="open_all">🔓 Buka Semua</button>
            <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_all">🔒 Tutup Semua</button>
          </div>
        </div>
        <div class="card">
          <h2>🚀 Pintasan Cepat</h2>
          <div class="actions">
            <button type="button" class="btn-ghost" data-go="fown">👑 Edit FOWN</button>
            <button type="button" class="btn-ghost" data-go="divisi">🎷 Edit Anggota Divisi</button>
            <button type="button" class="btn-ghost" data-go="updates" data-add="update">➕ Posting Update Baru</button>
            <button type="button" class="btn-ghost" data-go="pendaftaran" data-add="base">➕ Tambah Base Baru</button>
            <button type="button" class="btn-ghost" data-go="konten">🎨 Edit Hero &amp; Channel</button>
          </div>
        </div>`;
    }

    // 2. TAMPILAN & CHANNEL
    else if (state.tab === 'konten') {
      const st = data.settings;
      const chColors = [['ch-blue', 'Baby Blue'], ['ch-pink', 'Soft Pink'], ['ch-lav', 'Lavender'], ['ch-mint', 'Mint'], ['ch-yellow', 'Butter Yellow']];
      bodyHtml = `
        <div class="card">
          <h2>🎨 Hero &amp; Logo Utama</h2>
          <form id="fHero">
            ${photoBox(st.logo_path, st.site_title || 'T', '#a2d2ff', 'logo_file', null)}
            <div class="grid2">
              <div><label>Judul Website</label><input type="text" name="site_title" value="${esc(st.site_title)}"></div>
              <div><label>Nama Base Utama</label><input type="text" name="base_name" value="${esc(st.base_name)}"></div>
            </div>
            <label>Tagline Hero</label><input type="text" name="tagline" value="${esc(st.tagline)}">
            <div class="grid2">
              <div><label>Link Grup Telegram</label><input type="text" name="telegram_group_url" value="${esc(st.telegram_group_url)}"></div>
              <div><label>Link Channel Telegram (Bubble Kanan Bawah)</label><input type="text" name="telegram_channel_url" value="${esc(st.telegram_channel_url)}"></div>
            </div>
            <div class="actions"><button type="submit">💾 Simpan Hero &amp; Logo</button></div>
          </form>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>📡 Tombol Channel (Atas Footer)</h2>
            <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="channel">${state.openAdd === 'channel' ? '✕ Tutup' : '➕ Tambah Channel'}</button>
          </div>
          ${state.openAdd === 'channel' ? `
          <form class="add-box fChannel" data-id="0">
            <h3 style="margin-top:0">➕ Tambah Channel Baru</h3>
            <div class="grid3">
              <div><label>Nama Channel</label><input type="text" name="name" placeholder="CH OFC / MENFESS" required></div>
              <div><label>Warna Tombol</label><select name="color_class">${chColors.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
              <div><label>Urutan</label><input type="number" name="sort_order" value="${(data.channels || []).length + 1}"></div>
            </div>
            <div class="grid2" style="margin-bottom:8px">
              <div><label>Link Channel</label><input type="text" name="url" placeholder="https://t.me/..." required></div>
            <div style="grid-column:1/-1">${photoBox('', 'C', '#a2d2ff', 'icon_file', null)}</div>
            </div>
            <button type="submit" class="btn-mint btn-sm">Simpan Channel Baru</button>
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
        </div>

        <div class="card">
          <h2>✨ Filosofi &amp; Quote</h2>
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
    }

    // 3. STORY TUNE UP (Accordion rapi)
    else if (state.tab === 'story') {
      const colors = [['--blue', 'Baby Blue', '#a2d2ff'], ['--pink', 'Soft Pink', '#ffb6c1'], ['--lav', 'Lavender', '#cdb4db'], ['--yellow', 'Butter Yellow', '#ffeeb8'], ['--mint', 'Mint', '#bde0c6']];
      const dotOf = cv => (colors.find(x => x[0] === cv)?.[2]) || '#a2d2ff';
      bodyHtml = `<div class="card">
        <div class="card-head">
          <div><h2>📖 Story Tune Up</h2><p class="sub-txt" style="margin:0">Klik judul tahap untuk membuka &amp; mengedit isinya.</p></div>
          <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="story">${state.openAdd === 'story' ? '✕ Tutup' : '➕ Tambah Tahap'}</button>
        </div>
        ${state.openAdd === 'story' ? `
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
    }

    // 4. PDN (Grouped by FOWN / ADMIN / MEMBER)
    else if (state.tab === 'pdn') {
      const cats = ['FOWN', 'ADMIN', 'MEMBER'];
      bodyHtml = `<div class="card">
        <div class="card-head">
          <h2>🎼 Kelola PDN</h2>
          <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="pdn">${state.openAdd === 'pdn' ? '✕ Tutup' : '➕ Tambah PDN'}</button>
        </div>
        ${state.openAdd === 'pdn' ? `
        <form class="add-box grid-pdn fPdn" data-id="0">
          <div><label>Kategori</label><select name="category">${cats.map(c => `<option>${c}</option>`).join('')}</select></div>
          <div><label>Kode PDN</label><input type="text" name="code" required></div>
          <div><label>Keterangan</label><input type="text" name="label"></div>
          <div><label>Urutan</label><input type="number" name="sort_order" value="10"></div>
          <button type="submit" class="btn-mint btn-sm">Tambah</button>
        </form>` : ''}
        ${cats.map(cat => {
          const items = data.pdn.filter(p => p.category === cat);
          return `<h3>${cat === 'FOWN' ? '🎼 FOWN' : cat === 'ADMIN' ? '🎷 ADMIN' : '🎵 MEMBER'}</h3>
            ${items.map(p => `<div class="item-row" style="padding:10px 12px;margin-bottom:8px">
              <form class="grid-pdn fPdn" data-id="${p.id}">
                <div><label>Kategori</label><select name="category">${cats.map(c => `<option ${p.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
                <div><label>Kode</label><input type="text" name="code" value="${esc(p.code)}" required></div>
                <div><label>Keterangan</label><input type="text" name="label" value="${esc(p.label)}"></div>
                <div><label>Urutan</label><input type="number" name="sort_order" value="${p.sort_order}"></div>
                <div style="display:flex;gap:6px"><button type="submit" class="btn-sm">💾</button><button type="button" class="btn-sm btn-pink btnDel" data-tbl="pdn_items" data-id="${p.id}">🗑️</button></div>
              </form>
            </div>`).join('')}`;
        }).join('')}
      </div>`;
    }

    // 5. FOWN (2-column compact cards + search + save all + per-item save)
    else if (state.tab === 'fown') {
      bodyHtml = `<div class="card">
        <div class="card-head">
          <h2>👑 Kelola FOWN</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <input type="text" class="search-input" id="searchFown" placeholder="🔍 Cari nama / jabatan...">
            <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="fown">${state.openAdd === 'fown' ? '✕ Tutup' : '➕ Tambah FOWN'}</button>
            <button type="button" class="btn-sm" id="saveAllFownTop">💾 Simpan Semua</button>
          </div>
        </div>
        ${state.openAdd === 'fown' ? `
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
            ${photoBox(f.photo_path, f.name, f.bg_color, 'photo_file', { tbl: 'fown_members', col: 'photo_path', id: f.id })}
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
        <div class="actions"><button type="button" id="saveAllFownBot">💾 Simpan Semua FOWN</button></div>
      </div>`;
    }

    // 6. DIVISI & ANGGOTA (Pilih 1 divisi di atas agar tidak scroll panjang!)
    else if (state.tab === 'divisi') {
      if (!data.divisions.some(x => x.slug === state.divSlug)) state.divSlug = data.divisions[0]?.slug || '';
      const d = data.divisions.find(x => x.slug === state.divSlug) || data.divisions[0];
      const mems = d ? data.division_members.filter(m => Number(m.division_id) === Number(d.id)) : [];
      bodyHtml = `
        <div class="div-pills">
          ${data.divisions.map(v => {
            const cnt = data.division_members.filter(m => Number(m.division_id) === Number(v.id)).length;
            return `<button type="button" class="div-pill ${v.slug === d?.slug ? 'on' : ''}" data-pick-div="${esc(v.slug)}">${esc(v.icon)} ${esc(v.title)}<small>(${cnt})</small></button>`;
          }).join('')}
        </div>
        ${d ? `
        <div class="card">
          <div class="card-head">
            <h2>${esc(d.icon)} ${esc(d.title)} · PDN ${esc(d.code)}</h2>
            <a class="btn btn-sm btn-ghost" href="index.html#div-${esc(d.slug)}">🌐 Lihat Halaman Divisi</a>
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
            <div class="grid2">
              <div><label>Status Pendaftaran Admin Divisi</label><select name="reg_open">
                <option value="1" ${d.reg_open ? 'selected' : ''}>✅ Buka (Tampilkan Tombol Daftar)</option>
                <option value="0" ${!d.reg_open ? 'selected' : ''}>🚫 Tutup (Dismiss Tombol Daftar)</option>
              </select></div>
              <div><label>Link Pendaftaran Admin Divisi</label><input type="text" name="reg_url" value="${esc(d.reg_url)}"></div>
            </div>
            <div class="actions"><button type="submit">💾 Simpan Divisi &amp; Lead</button></div>
          </form>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>👥 Anggota ${esc(d.title)} (${mems.length})</h2>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <input type="text" class="search-input" id="searchMem" placeholder="🔍 Cari nama / posisi...">
              <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="member">${state.openAdd === 'member' ? '✕ Tutup' : '➕ Tambah Anggota'}</button>
              ${mems.length ? `<button type="button" class="btn-sm btnSaveAllMem" data-div="${d.id}">💾 Simpan Semua</button>` : ''}
            </div>
          </div>
          ${state.openAdd === 'member' ? `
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
            ${photoBox(m.photo_path, m.name, '#b8a0d2', 'photo_file', { tbl: 'division_members', col: 'photo_path', id: m.id })}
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
    }

    // 7. PENDAFTARAN & BASE
    else if (state.tab === 'pendaftaran') {
      const st = data.settings;
      const bases = data.bases || [];
      const nextNum = bases.length + 1;
      bodyHtml = `
        <div class="card">
          <div class="card-head">
            <h2>🎛️ Kontrol Cepat Pendaftaran</h2>
            <a class="btn btn-sm btn-ghost" href="index.html#daftar">🌐 Lihat Bagian Daftar</a>
          </div>
          <div class="actions" style="margin-top:0">
            <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_divs">✅ Buka Semua Divisi</button>
            <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_divs">🚫 Tutup Semua Divisi</button>
            <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_bases">🎵 Buka Semua Base</button>
            <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_bases">🚫 Tutup Semua Base</button>
            <button type="button" class="btn-sm btnBulkReg" data-mode="open_all">🔓 Buka Semua</button>
            <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_all">🔒 Tutup Semua</button>
          </div>
        </div>
        <div class="card">
          <div class="card-head">
            <h2>🏠 Base Member (Base 1: RHYTHM, dst.)</h2>
            <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="base">${state.openAdd === 'base' ? '✕ Tutup' : '➕ Tambah Base'}</button>
          </div>
          ${state.openAdd === 'base' ? `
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
          <h2>📝 Deskripsi Card Pendaftaran</h2>
          <form id="fRegDesc">
            <div class="grid2">
              <div><label>Deskripsi Card Admin Divisi</label><textarea name="admin_reg_desc">${esc(st.admin_reg_desc || '')}</textarea></div>
              <div><label>Deskripsi Card Member</label><textarea name="member_reg_desc">${esc(st.member_reg_desc || '')}</textarea></div>
            </div>
            <div class="actions"><button type="submit">💾 Simpan Deskripsi</button></div>
          </form>
        </div>`;
    }

    // 8. UPDATE BULANAN
    else if (state.tab === 'updates') {
      const cats = ['Event', 'Konten', 'Trend', 'Info'];
      const filtered = state.upFilter === 'Semua' ? data.updates : data.updates.filter(u => u.category === state.upFilter);
      bodyHtml = `<div class="card">
        <div class="card-head">
          <h2>📢 Update Bulanan</h2>
          <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="update">${state.openAdd === 'update' ? '✕ Tutup' : '➕ Tambah Update'}</button>
        </div>
        <div class="div-pills" style="margin-bottom:14px">
          ${['Semua', ...cats].map(c => `<button type="button" class="div-pill btnUpFilter ${state.upFilter === c ? 'on' : ''}" data-cat="${c}">${c}</button>`).join('')}
        </div>
        ${state.openAdd === 'update' ? `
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
          <div style="margin-bottom:8px">
            <label>Link Tambahan (Opsional)</label><input type="text" name="link_url">
          </div>
          <button type="submit" class="btn-mint btn-sm">Posting Update</button>
        </form>` : ''}
        ${filtered.map(u => `<div class="acc-item">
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
        </div>`).join('')}
      </div>`;
    }

    // 9. KELOLA ADMIN
    else if (state.tab === 'users') {
      const [{ data: roles }, { data: profs }] = await Promise.all([
        sb.from('roles').select('*').order('id'),
        sb.from('admin_profiles').select('*, roles(label)').order('created_at'),
      ]);
      const defaultRoleId = roles?.[0]?.id || state.profile.role_id;
      bodyHtml = `<div class="card">
        <div class="card-head">
          <h2>👥 Daftar Admin (Full Akses)</h2>
          <button type="button" class="btn-sm btn-mint toggleAdd" data-kind="user">${state.openAdd === 'user' ? '✕ Tutup' : '➕ Tambah Admin'}</button>
        </div>
        ${state.openAdd === 'user' ? `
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
            <div style="display:flex;gap:6px"><button type="submit" class="btn-sm">💾 Simpan</button>${u.id !== state.user.id ? `<button type="button" class="btn-sm btn-pink btnDelUser" data-id="${esc(u.id)}">Hapus</button>` : ''}</div>
          </form>
        </div>`).join('')}
      </div>`;
    }

    root.innerHTML = `
      <header class="topbar">
        <a class="top-brand" href="index.html">
          <img src="logo-nav.png" alt="Tune Up">
          <span class="brand-txt">ADMIN</span>
        </a>
        <button class="top-toggle" id="topToggle" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
        <div class="top-menu" id="topMenu">
          <span class="badge-role">${esc(state.profile.display_name)} · Admin</span>
          <a class="tbtn" href="index.html">🌐 Lihat Website</a>
          <button class="tbtn" id="btnLogout">Keluar</button>
        </div>
      </header>
      <div class="shell">
        <aside class="sidebar">
          <div class="side-title">Menu Kelola</div>
          ${navItems.map(([k, ico, lbl, cnt]) => `<button type="button" class="nav-btn ${state.tab === k ? 'on' : ''}" data-tab="${k}">
            <span class="n-ico">${ico}</span><span>${lbl}</span>${cnt !== '' ? `<span class="n-cnt">${cnt}</span>` : ''}
          </button>`).join('')}
        </aside>
        <div class="content">
          <div class="m-tabs" id="mTabs">
            ${navItems.map(([k, ico, lbl]) => `<button type="button" class="${state.tab === k ? 'on' : ''}" data-tab="${k}">${ico} ${lbl}</button>`).join('')}
          </div>
          ${bodyHtml}
        </div>
      </div>`;

    bindEvents();
    const activeMobileTab = document.querySelector('#mTabs button.on');
    if (activeMobileTab) activeMobileTab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    if (preserveScroll) window.scrollTo(0, prevY);
  }

  async function upsertSettings(obj) {
    const rows = Object.entries(obj).map(([key_name, value_text]) => ({ key_name, value_text: String(value_text ?? '') }));
    const { error } = await sb.from('site_settings').upsert(rows, { onConflict: 'key_name' });
    if (error) throw error;
  }

  async function saveFownRow(el) {
    const id = Number(el.dataset.id);
    const file = el.querySelector('input[name="photo_file"]')?.files?.[0];
    let photo = el.querySelector('input[name="photo_path"]').value;
    if (file) photo = await window.uploadPhotoToSupabase(file, 'fown_' + id);
    const { error } = await sb.from('fown_members').update({
      name: el.querySelector('input[name="name"]').value.trim(),
      role_title: el.querySelector('input[name="role_title"]').value.trim(),
      row_order: Number(el.querySelector('input[name="row_order"]').value || 1),
      sort_order: Number(el.querySelector('input[name="sort_order"]').value || 1),
      bg_color: el.querySelector('input[name="bg_color"]').value.trim() || '#8ec2f5',
      status: readStatus(el),
      photo_path: photo,
    }).eq('id', id);
    if (error) throw error;
  }

  async function saveMemRow(el) {
    const id = Number(el.dataset.id);
    const divId = Number(el.dataset.div);
    const file = el.querySelector('input[name="photo_file"]')?.files?.[0];
    let photo = el.querySelector('input[name="photo_path"]').value;
    if (file) photo = await window.uploadPhotoToSupabase(file, `divmem_${divId}_${id}`);
    const { error } = await sb.from('division_members').update({
      name: el.querySelector('input[name="name"]').value.trim(),
      role_label: el.querySelector('input[name="role_label"]').value.trim(),
      sort_order: Number(el.querySelector('input[name="sort_order"]').value || 1),
      status: readStatus(el),
      photo_path: photo,
    }).eq('id', id);
    if (error) throw error;
  }

  async function runAction(fn, okMsg, triggerBtn = null) {
    const prevTxt = triggerBtn ? triggerBtn.innerHTML : '';
    if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = '⏳ Menyimpan...'; }
    try {
      await fn();
      showToast(okMsg);
      await renderDashboard(true);
    } catch (e) {
      showToast(e.message || String(e), true);
      if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.innerHTML = prevTxt; }
    }
  }

  function bindEvents() {
    const topToggle = document.getElementById('topToggle'), topMenu = document.getElementById('topMenu');
    topToggle?.addEventListener('click', () => {
      const open = topMenu.classList.toggle('open');
      topToggle.classList.toggle('open', open);
      topToggle.setAttribute('aria-expanded', String(open));
    });

    // Navigasi Tab & Pintasan
    document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
      state.tab = b.dataset.tab; state.openAdd = null; renderDashboard(false);
    }));
    document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
      state.tab = b.dataset.go; state.openAdd = b.dataset.add || null; renderDashboard(false);
    }));
    document.querySelectorAll('.toggleAdd').forEach(b => b.addEventListener('click', () => {
      state.openAdd = state.openAdd === b.dataset.kind ? null : b.dataset.kind;
      renderDashboard(true);
    }));
    document.querySelectorAll('[data-pick-div]').forEach(b => b.addEventListener('click', () => {
      state.divSlug = b.dataset.pickDiv; state.openAdd = null; renderDashboard(false);
    }));
    document.querySelectorAll('.btnUpFilter').forEach(b => b.addEventListener('click', () => {
      state.upFilter = b.dataset.cat; renderDashboard(true);
    }));

    // Accordion
    document.querySelectorAll('.acc-head').forEach(h => h.addEventListener('click', () => {
      h.closest('.acc-item').classList.toggle('open');
    }));

    // Live Search FOWN & Anggota
    const bindSearch = (inputId, itemSel) => {
      document.getElementById(inputId)?.addEventListener('input', e => {
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll(itemSel).forEach(el => {
          el.style.display = !q || (el.dataset.search || '').includes(q) ? '' : 'none';
        });
      });
    };
    bindSearch('searchFown', '.fown-item');
    bindSearch('searchMem', '.mem-item');

    // Swatch Pastel & Live Preview Foto
    document.querySelectorAll('.sw').forEach(sw => sw.addEventListener('click', () => {
      const wrap = sw.closest('.swatches');
      wrap.querySelectorAll('.sw').forEach(x => x.classList.remove('on'));
      sw.classList.add('on');
      wrap.querySelector('input[name="bg_color"]').value = sw.dataset.c;
      const ava = sw.closest('.item-row')?.querySelector('.ava-prev');
      if (ava) ava.style.background = sw.dataset.c;
    }));
    document.querySelectorAll('.file-prev-in').forEach(inp => inp.addEventListener('change', () => {
      const file = inp.files?.[0];
      if (!file) return;
      const ava = inp.closest('.photo-box')?.querySelector('.ava-prev');
      if (!ava) return;
      let img = ava.querySelector('img');
      if (!img) { img = document.createElement('img'); ava.appendChild(img); }
      img.src = URL.createObjectURL(file);
    }));

    // Status Dropdown
    document.querySelectorAll('.st-sel').forEach(sel => sel.addEventListener('change', () => {
      const cust = sel.closest('.st-wrap')?.querySelector('.st-cust');
      if (cust) {
        cust.style.display = sel.value === '__other__' ? 'block' : 'none';
        if (sel.value === '__other__') cust.focus();
      }
    }));

    // Logout
    document.getElementById('btnLogout')?.addEventListener('click', async () => {
      try { await sb.auth.signOut({ scope: 'local' }); } catch (_) {}
      try {
        Object.keys(localStorage).forEach(k => { if (k.startsWith('sb-') && k.includes('auth-token')) localStorage.removeItem(k); });
        Object.keys(sessionStorage).forEach(k => { if (k.startsWith('sb-') && k.includes('auth-token')) sessionStorage.removeItem(k); });
      } catch (_) {}
      state.user = null; state.profile = null; state.perms = [];
      window.location.replace('index.html');
    });

    // Submit Handlers
    document.getElementById('fHero')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(async () => {
        const obj = {
          site_title: fd.get('site_title'), base_name: fd.get('base_name'), tagline: fd.get('tagline'),
          telegram_group_url: fd.get('telegram_group_url'), telegram_channel_url: fd.get('telegram_channel_url'),
        };
        const file = fd.get('logo_file');
        if (file && file.size > 0) obj.logo_path = await window.uploadPhotoToSupabase(file, 'logo_main');
        await upsertSettings(obj);
      }, 'Hero & Logo disimpan!', e.submitter);
    });

    document.querySelectorAll('.fChannel').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      runAction(async () => {
        let iconVal = fd.get('icon_current') || '📢';
        const file = fd.get('icon_file');
        if (file && file.size > 0) iconVal = await window.uploadPhotoToSupabase(file, 'ch_' + (id || 'new'));
        const row = { icon: iconVal, name: fd.get('name'), url: fd.get('url'), color_class: fd.get('color_class') || 'ch-blue', sort_order: Number(fd.get('sort_order') || 1) };
        const { error } = id ? await sb.from('channels').update(row).eq('id', id) : await sb.from('channels').insert(row);
        if (error) throw error;
        state.openAdd = null;
      }, 'Channel disimpan!', e.submitter);
    }));

    document.getElementById('fFilosofi')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(() => upsertSettings({
        filosofi_1: fd.get('filosofi_1'), filosofi_2: fd.get('filosofi_2'), filosofi_3: fd.get('filosofi_3'),
        quote_text: fd.get('quote_text'), closing_text: fd.get('closing_text'),
      }), 'Filosofi & Quote disimpan!', e.submitter);
    });

    document.querySelectorAll('.fStory').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      const row = { title: fd.get('title'), content: fd.get('content'), color_var: fd.get('color_var'), sort_order: Number(fd.get('sort_order') || 0) };
      runAction(async () => {
        const { error } = id ? await sb.from('story_steps').update(row).eq('id', id) : await sb.from('story_steps').insert(row);
        if (error) throw error;
        state.openAdd = null;
      }, 'Story disimpan!', e.submitter);
    }));

    document.querySelectorAll('.fPdn').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      const row = { category: fd.get('category'), code: fd.get('code'), label: fd.get('label'), sort_order: Number(fd.get('sort_order') || 0) };
      runAction(async () => {
        const { error } = id ? await sb.from('pdn_items').update(row).eq('id', id) : await sb.from('pdn_items').insert(row);
        if (error) throw error;
        state.openAdd = null;
      }, 'PDN disimpan!', e.submitter);
    }));

    document.querySelectorAll('.btnSaveOneFown').forEach(b => b.addEventListener('click', () => {
      runAction(() => saveFownRow(b.closest('.fown-item')), 'Data FOWN disimpan!', b);
    }));
    ['saveAllFownTop', 'saveAllFownBot'].forEach(id => document.getElementById(id)?.addEventListener('click', e => {
      const items = [...document.querySelectorAll('.fown-item')];
      runAction(async () => { for (const el of items) await saveFownRow(el); }, `${items.length} data FOWN disimpan serentak!`, e.currentTarget);
    }));
    document.getElementById('fAddFown')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(async () => {
        const file = fd.get('photo_file');
        const photo = (file && file.size > 0) ? await window.uploadPhotoToSupabase(file, 'fown_new') : '';
        const { error } = await sb.from('fown_members').insert({
          name: fd.get('name'), role_title: fd.get('role_title'), row_order: Number(fd.get('row_order') || 5),
          sort_order: Number(fd.get('sort_order') || 1), bg_color: fd.get('bg_color') || '#8ec2f5', status: readStatus(e.target), photo_path: photo,
        });
        if (error) throw error;
        state.openAdd = null;
      }, 'Anggota FOWN ditambahkan!', e.submitter);
    });

    document.querySelectorAll('.btnBulkReg').forEach(b => b.addEventListener('click', () => {
      const m = b.dataset.mode;
      runAction(async () => {
        if (m === 'open_divs' || m === 'open_all') await sb.from('divisions').update({ reg_open: true }).gt('id', 0);
        if (m === 'close_divs' || m === 'close_all') await sb.from('divisions').update({ reg_open: false }).gt('id', 0);
        if (m === 'open_bases' || m === 'open_all') await sb.from('bases').update({ reg_open: true }).gt('id', 0);
        if (m === 'close_bases' || m === 'close_all') await sb.from('bases').update({ reg_open: false }).gt('id', 0);
      }, 'Status pendaftaran diperbarui!', b);
    }));

    document.getElementById('fRegDesc')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(() => upsertSettings({
        admin_reg_desc: fd.get('admin_reg_desc'), member_reg_desc: fd.get('member_reg_desc'),
      }), 'Deskripsi pendaftaran disimpan!', e.submitter);
    });

    document.querySelectorAll('.fBase').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      runAction(async () => {
        const { error } = await sb.from('bases').update({
          base_label: fd.get('base_label'), name: fd.get('name'), description: fd.get('description'),
          reg_open: fd.get('reg_open') === '1', reg_url: fd.get('reg_url'), sort_order: Number(fd.get('sort_order') || 1),
        }).eq('id', id);
        if (error) throw error;
      }, 'Data Base disimpan!', e.submitter);
    }));

    document.getElementById('fAddBase')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(async () => {
        const { error } = await sb.from('bases').insert({
          base_label: fd.get('base_label'), name: fd.get('name'), description: fd.get('description'),
          reg_open: fd.get('reg_open') === '1', reg_url: fd.get('reg_url'), sort_order: Number(fd.get('sort_order') || 2),
        });
        if (error) throw error;
        state.openAdd = null;
      }, 'Base baru ditambahkan!', e.submitter);
    });

    document.querySelectorAll('.fDiv').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      runAction(async () => {
        let photo = fd.get('lead_photo');
        const file = fd.get('lead_photo_file');
        if (file && file.size > 0) photo = await window.uploadPhotoToSupabase(file, 'divlead_' + id);
        let logo = fd.get('logo_path') || '';
        const lfile = fd.get('logo_file');
        if (lfile && lfile.size > 0) logo = await window.uploadPhotoToSupabase(lfile, 'divlogo_' + id);
        const { error } = await sb.from('divisions').update({
          lead_name: fd.get('lead_name'), lead_status: readStatus(f), description: fd.get('description'), lead_photo: photo, logo_path: logo,
          reg_open: fd.get('reg_open') === '1', reg_url: fd.get('reg_url'),
        }).eq('id', id);
        if (error) throw error;
      }, 'Divisi & Lead disimpan!', e.submitter);
    }));

    document.querySelectorAll('.btnSaveOneMem').forEach(b => b.addEventListener('click', () => {
      runAction(() => saveMemRow(b.closest('.mem-item')), 'Anggota disimpan!', b);
    }));
    document.querySelectorAll('.btnSaveAllMem').forEach(b => b.addEventListener('click', () => {
      const items = [...document.querySelectorAll(`.mem-item[data-div="${b.dataset.div}"]`)];
      runAction(async () => { for (const el of items) await saveMemRow(el); }, `${items.length} anggota disimpan serentak!`, b);
    }));
    document.querySelectorAll('.fAddMem').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const divId = Number(f.dataset.div), fd = new FormData(f);
      runAction(async () => {
        const file = fd.get('photo_file');
        const photo = (file && file.size > 0) ? await window.uploadPhotoToSupabase(file, 'divmem_' + divId) : '';
        const { error } = await sb.from('division_members').insert({
          division_id: divId, name: fd.get('name'), role_label: fd.get('role_label'),
          sort_order: Number(fd.get('sort_order') || 5), status: readStatus(f), photo_path: photo,
        });
        if (error) throw error;
        state.openAdd = null;
      }, 'Anggota ditambahkan!', e.submitter);
    }));

    document.querySelectorAll('.fUpdate').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      runAction(async () => {
        let photo = fd.get('photo_path') || '';
        const file = fd.get('photo_file');
        if (file && file.size > 0) photo = await window.uploadPhotoToSupabase(file, 'update_' + (id || 'new'));
        const row = {
          month_label: fd.get('month_label'), category: fd.get('category'), title: fd.get('title'),
          content: fd.get('content'), link_url: fd.get('link_url'), sort_order: Number(fd.get('sort_order') || 0), photo_path: photo,
        };
        const { error } = id ? await sb.from('updates').update(row).eq('id', id) : await sb.from('updates').insert(row);
        if (error) throw error;
        state.openAdd = null;
      }, 'Update bulanan disimpan!', e.submitter);
    }));

    async function callManageUser(payload) {
      const { data: { session } } = await sb.auth.getSession();
      const opts = { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify(payload) };
      let res = await fetch('/api/manage-user', opts);
      if (res.status === 404) res = await fetch('/.netlify/functions/manage-user', opts);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Gagal menghubungi Serverless Function.');
      return json;
    }

    document.getElementById('fAddUser')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(async () => {
        await callManageUser({ action: 'create', email: fd.get('email'), display_name: fd.get('display_name'), role_id: Number(fd.get('role_id')), password: fd.get('password') });
        state.openAdd = null;
      }, 'Admin baru ditambahkan!', e.submitter);
    });

    document.querySelectorAll('.fEditProf').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = f.dataset.id, fd = new FormData(f);
      runAction(async () => {
        const { error } = await sb.from('admin_profiles').update({ display_name: fd.get('display_name'), role_id: Number(fd.get('role_id')) }).eq('id', id);
        if (error) throw error;
        if (fd.get('password')) await callManageUser({ action: 'reset_password', user_id: id, password: fd.get('password') });
      }, 'Data admin disimpan!', e.submitter);
    }));

    document.querySelectorAll('.btnDelUser').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Hapus user admin ini?')) return;
      runAction(() => callManageUser({ action: 'delete', user_id: b.dataset.id }), 'Admin dihapus.', b);
    }));

    document.querySelectorAll('.btnDelPhoto').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Hapus foto ini?')) return;
      runAction(async () => {
        const { error } = await sb.from(b.dataset.tbl).update({ [b.dataset.col]: '' }).eq('id', Number(b.dataset.id));
        if (error) throw error;
        const m = (b.dataset.url || '').match(/\/storage\/v1\/object\/public\/photos\/(.+)$/);
        if (m) await sb.storage.from('photos').remove([decodeURIComponent(m[1])]).catch(() => {});
      }, 'Foto dihapus.', b);
    }));

    document.querySelectorAll('.btnDel').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Hapus data ini?')) return;
      runAction(async () => {
        const { error } = await sb.from(b.dataset.tbl).delete().eq('id', Number(b.dataset.id));
        if (error) throw error;
      }, 'Data dihapus.', b);
    }));
  }

  async function render() {
    if (!state.user || !state.profile) renderLogin();
    else await renderDashboard(false);
  }

  if (sb) {
    sb.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        state.user = null; state.profile = null; state.perms = [];
        renderLogin();
      }
    });
  }

  window.addEventListener('pageshow', async e => {
    if (e.persisted) { await loadSession(); await render(); }
  });

  await loadSession();
  await render();
})();
