(async function () {
  const esc = window.esc;
  const root = document.getElementById('root');
  const ALL_PERMS = {
    hero: 'Edit Hero & Logo',
    filosofi: 'Edit Filosofi & Quote',
    story: 'Edit Story Squad',
    pdn: 'Edit PDN',
    fown: 'Edit Jajaran FOWN',
    divisi: 'Edit Divisi & Anggota',
    updates: 'Edit Update Bulanan',
    users: 'Kelola Users & Role',
  };

  let sb = window.getSupabase();
  let state = { user: null, profile: null, perms: [], tab: '', flash: '', err: '' };

  const hasPerm = p => state.perms.includes(p);
  const setMsg = (flash = '', err = '') => { state.flash = flash; state.err = err; };
  const STATUS_PRESETS = ['Aktif', 'Nonaktif', 'Hiatus'];
  function statusField(val, labelText = 'Status') {
    const v = (val || 'Aktif').trim() || 'Aktif';
    const isPreset = STATUS_PRESETS.includes(v);
    return `<div class="st-wrap">
      <label>${labelText}</label>
      <select name="status_select" class="st-sel">
        ${STATUS_PRESETS.map(p => `<option value="${p}" ${v === p ? 'selected' : ''}>${p}</option>`).join('')}
        <option value="__other__" ${!isPreset ? 'selected' : ''}>Other (Tulis sendiri...)</option>
      </select>
      <input type="text" name="status_custom" class="st-cust" placeholder="Tulis status (mis. Cuti, Trial, Alumni)" value="${!isPreset ? esc(v) : ''}" style="margin-top:6px;display:${!isPreset ? 'block' : 'none'}">
    </div>`;
  }
  function readStatus(el) {
    const sel = el.querySelector('select[name="status_select"]')?.value || 'Aktif';
    if (sel === '__other__') {
      return el.querySelector('input[name="status_custom"]')?.value.trim() || 'Aktif';
    }
    return sel;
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
      setMsg('', 'Akun ini belum terdaftar di tabel admin_profiles.');
      return;
    }
    state.profile = prof;
    // 1 role tunggal: Admin memiliki akses penuh ke semua fitur
    state.perms = Object.keys(ALL_PERMS);
  }

  function renderLogin() {
    const notCfg = !sb ? `<div class="alert bad">Supabase belum dikonfigurasi. Isi <code>SUPABASE_URL</code> dan <code>SUPABASE_ANON_KEY</code> di <code>config.js</code> terlebih dahulu (lihat <code>README.md</code>).</div>` : '';
    root.innerHTML = `
      <div class="login-box">
        <h2 style="text-align:center;font-size:1.5rem">🎵 TUNE UP ADMIN</h2>
        <p style="text-align:center;opacity:.75;margin-bottom:18px;font-size:.9rem">Masuk untuk mengedit website tanpa coding</p>
        ${notCfg}
        ${state.err ? `<div class="alert bad">${esc(state.err)}</div>` : ''}
        <form id="loginForm">
          <label>Email Admin</label>
          <input type="email" name="email" required autofocus ${!sb ? 'disabled' : ''}>
          <label>Password</label>
          <input type="password" name="password" required ${!sb ? 'disabled' : ''}>
          <div style="margin-top:18px;display:flex;gap:10px;align-items:center">
            <button type="submit" style="flex:1" ${!sb ? 'disabled' : ''}>Masuk</button>
            <a href="index.html" class="btn btn-pink" onclick="event.preventDefault();window.location.replace('index.html')">← Website</a>
          </div>
        </form>
      </div>`;
    document.getElementById('loginForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      setMsg();
      const fd = new FormData(e.target);
      const { error } = await sb.auth.signInWithPassword({ email: String(fd.get('email')).trim(), password: String(fd.get('password')) });
      if (error) { setMsg('', 'Email atau password salah.'); render(); return; }
      await loadSession();
      if (state.profile) setMsg('Selamat datang, ' + state.profile.display_name + '!');
      render();
    });
  }

  async function renderDashboard() {
    const tabs = [];
    if (hasPerm('hero') || hasPerm('filosofi')) tabs.push(['konten', '🎨 Logo & Filosofi']);
    if (hasPerm('story')) tabs.push(['story', '📖 Story Tune Up']);
    if (hasPerm('pdn')) tabs.push(['pdn', '🎼 PDN']);
    if (hasPerm('fown')) tabs.push(['fown', '👑 FOWN']);
    if (hasPerm('divisi')) tabs.push(['divisi', '🎷 Divisi & Anggota']);
    if (hasPerm('divisi') || hasPerm('hero')) tabs.push(['pendaftaran', '📝 Pendaftaran & Base']);
    if (hasPerm('updates') || hasPerm('story')) tabs.push(['updates', '📢 Update Bulanan']);
    if (hasPerm('users')) tabs.push(['users', '👥 Kelola Admin']);
    if (!tabs.some(t => t[0] === state.tab)) state.tab = tabs[0]?.[0] || '';

    const data = await window.fetchSiteData();
    let bodyHtml = '';

    if (state.tab === 'konten') {
      const st = data.settings;
      if (hasPerm('hero')) {
        bodyHtml += `<div class="card"><h2>🎨 Pengaturan Hero &amp; Logo</h2>
          <form id="fHero">
            <div class="grid3">
              <div><label>Judul Website</label><input type="text" name="site_title" value="${esc(st.site_title)}"></div>
              <div><label>Nama Base</label><input type="text" name="base_name" value="${esc(st.base_name)}"></div>
              <div><label>Upload Logo Baru (Opsional)</label><input type="file" name="logo_file" accept="image/*"></div>
            </div>
            <label>Tagline Hero</label><input type="text" name="tagline" value="${esc(st.tagline)}">
            <div class="grid2">
              <div><label>Link Grup Telegram</label><input type="text" name="telegram_group_url" value="${esc(st.telegram_group_url)}"></div>
              <div><label>Link Channel Telegram (Bubble Kanan Bawah)</label><input type="text" name="telegram_channel_url" value="${esc(st.telegram_channel_url)}"></div>
            </div>
            <div class="actions"><button type="submit">Simpan Hero</button></div>
          </form></div>`;
        const chColors = [['ch-blue', 'Baby Blue'], ['ch-pink', 'Soft Pink'], ['ch-lav', 'Lavender'], ['ch-mint', 'Mint'], ['ch-yellow', 'Butter Yellow']];
        const isImgUrl = v => /^https?:\/\/|^photos\/|\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(String(v || '').trim());
        bodyHtml += `<div class="card"><h2>📡 Kelola Tombol Channel (Atas Footer)</h2>
          ${(data.channels || []).map(c => {
            const hasPhoto = isImgUrl(c.icon);
            return `<div class="item-row"><form class="fChannel" data-id="${c.id}">
              <input type="hidden" name="icon_current" value="${esc(c.icon || '')}">
              <div class="grid3">
                <div><label>Nama Channel</label><input type="text" name="name" value="${esc(c.name)}" required></div>
                <div><label>Warna Tombol</label><select name="color_class">${chColors.map(([v, l]) => `<option value="${v}" ${c.color_class === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
                <div><label>Urutan</label><input type="number" name="sort_order" value="${c.sort_order}"></div>
              </div>
              <div class="grid2">
                <div><label>Link Channel</label><input type="text" name="url" value="${esc(c.url)}" placeholder="https://t.me/..." required></div>
                <div><label>Upload Foto Bulat Channel</label><input type="file" name="icon_file" accept="image/*"></div>
              </div>
              <div class="actions">
                ${hasPhoto ? `<img class="thumb" src="${esc(c.icon)}" onerror="this.style.display='none'"><button type="button" class="btn-sm btn-pink btnDelPhoto" data-tbl="channels" data-col="icon" data-id="${c.id}" data-url="${esc(c.icon)}">🗑️ Hapus Foto</button>` : '<span style="font-size:.78rem;opacity:.65">Belum ada foto (upload di atas)</span>'}
                <button type="submit" class="btn-sm">Simpan</button>
                <button type="button" class="btn-sm btn-pink btnDel" data-tbl="channels" data-id="${c.id}">Hapus</button>
              </div>
            </form></div>`;
          }).join('')}
          <h3>➕ Tambah Channel Baru</h3>
          <form class="item-row fChannel" data-id="0">
            <div class="grid3">
              <div><label>Nama Channel</label><input type="text" name="name" placeholder="CH OFC / MENFESS / dll" required></div>
              <div><label>Warna Tombol</label><select name="color_class">${chColors.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
              <div><label>Urutan</label><input type="number" name="sort_order" value="${(data.channels || []).length + 1}"></div>
            </div>
            <div class="grid2">
              <div><label>Link Channel</label><input type="text" name="url" placeholder="https://t.me/..." required></div>
              <div><label>Upload Foto Bulat Channel</label><input type="file" name="icon_file" accept="image/*"></div>
            </div>
            <div class="actions"><button type="submit" class="btn-mint">➕ Tambah Channel</button></div>
          </form></div>`;
      }
      if (hasPerm('filosofi')) {
        bodyHtml += `<div class="card"><h2>✨ Filosofi &amp; Quote</h2>
          <form id="fFilosofi">
            <label>Paragraf 1</label><textarea name="filosofi_1">${esc(st.filosofi_1)}</textarea>
            <label>Paragraf 2</label><textarea name="filosofi_2">${esc(st.filosofi_2)}</textarea>
            <label>Paragraf 3</label><textarea name="filosofi_3">${esc(st.filosofi_3)}</textarea>
            <div class="grid2">
              <div><label>Quote Story</label><input type="text" name="quote_text" value="${esc(st.quote_text)}"></div>
              <div><label>Kalimat Penutup Story</label><input type="text" name="closing_text" value="${esc(st.closing_text)}"></div>
            </div>
            <div class="actions"><button type="submit">Simpan Filosofi</button></div>
          </form></div>`;
      }
      if (hasPerm('hero') || hasPerm('divisi')) {
        bodyHtml += `<div class="card"><h2>📝 Pengaturan Pendaftaran Member</h2>
          <form id="fMemReg">
            <div class="grid2">
              <div><label>Judul Card Member</label><input type="text" name="member_reg_title" value="${esc(st.member_reg_title)}"></div>
              <div><label>Status Pendaftaran</label><select name="member_reg_status">
                <option value="open" ${st.member_reg_status === 'open' ? 'selected' : ''}>Buka (Open Recruitment)</option>
                <option value="closed" ${st.member_reg_status === 'closed' ? 'selected' : ''}>Tutup (Dismiss Tombol)</option>
              </select></div>
            </div>
            <label>Link Form / Telegram Pendaftaran Member</label><input type="text" name="member_reg_url" value="${esc(st.member_reg_url)}">
            <label>Deskripsi Pendaftaran Member</label><textarea name="member_reg_desc">${esc(st.member_reg_desc)}</textarea>
            <div class="actions"><button type="submit">Simpan Pendaftaran Member</button></div>
          </form></div>`;
      }
    } else if (state.tab === 'story') {
      const colors = [['--blue', 'Baby Blue'], ['--pink', 'Soft Pink'], ['--lav', 'Lavender'], ['--yellow', 'Butter Yellow'], ['--mint', 'Mint']];
      bodyHtml = `<div class="card"><h2>📖 Edit Story Squad</h2>
        ${data.stories.map(s => `<div class="item-row"><form class="fStory" data-id="${s.id}">
          <div class="grid3">
            <div><label>Judul Tahap</label><input type="text" name="title" value="${esc(s.title)}" required></div>
            <div><label>Warna Ikon</label><select name="color_var">${colors.map(([v, l]) => `<option value="${v}" ${s.color_var === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
            <div><label>Urutan</label><input type="number" name="sort_order" value="${s.sort_order}"></div>
          </div>
          <label>Isi Cerita</label><textarea name="content" required>${esc(s.content)}</textarea>
          <div class="actions"><button type="submit" class="btn-sm">Simpan</button><button type="button" class="btn-sm btn-pink btnDel" data-tbl="story_steps" data-id="${s.id}">Hapus</button></div>
        </form></div>`).join('')}
        <h3>➕ Tambah Tahap Story Baru</h3>
        <form class="item-row fStory" data-id="0">
          <div class="grid3">
            <div><label>Judul Tahap</label><input type="text" name="title" required></div>
            <div><label>Warna Ikon</label><select name="color_var">${colors.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
            <div><label>Urutan</label><input type="number" name="sort_order" value="10"></div>
          </div>
          <label>Isi Cerita</label><textarea name="content" required></textarea>
          <div class="actions"><button type="submit" class="btn-mint">Tambah Story</button></div>
        </form></div>`;
    } else if (state.tab === 'pdn') {
      const cats = ['FOWN', 'ADMIN', 'MEMBER'];
      bodyHtml = `<div class="card"><h2>🎼 Edit PDN (FOWN / ADMIN / MEMBER)</h2>
        ${data.pdn.map(p => `<div class="item-row"><form class="grid-row fPdn" data-id="${p.id}">
          <div><label>Kategori</label><select name="category">${cats.map(c => `<option ${p.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
          <div><label>Kode</label><input type="text" name="code" value="${esc(p.code)}" required></div>
          <div><label>Keterangan</label><input type="text" name="label" value="${esc(p.label)}"></div>
          <div><label>Urutan</label><input type="number" name="sort_order" value="${p.sort_order}"></div>
          <div style="display:flex;gap:6px"><button type="submit" class="btn-sm">Simpan</button><button type="button" class="btn-sm btn-pink btnDel" data-tbl="pdn_items" data-id="${p.id}">Hapus</button></div>
        </form></div>`).join('')}
        <h3>➕ Tambah Item PDN</h3>
        <form class="item-row grid-row fPdn" data-id="0">
          <div><label>Kategori</label><select name="category">${cats.map(c => `<option>${c}</option>`).join('')}</select></div>
          <div><label>Kode</label><input type="text" name="code" required></div>
          <div><label>Keterangan</label><input type="text" name="label"></div>
          <div><label>Urutan</label><input type="number" name="sort_order" value="10"></div>
          <button type="submit" class="btn-mint">Tambah</button>
        </form></div>`;
    } else if (state.tab === 'fown') {
      bodyHtml = `<div class="card">
        <div class="flex-bar"><h2 style="margin:0">👑 Edit Jajaran FOWN</h2><button type="button" class="btn-mint" id="saveAllFownTop">💾 Simpan Semua FOWN</button></div>
        <div id="fownList">${data.fown.map(f => `<div class="item-row fown-item" data-id="${f.id}">
          <input type="hidden" name="photo_path" value="${esc(f.photo_path)}">
          <div class="grid3">
            <div><label>Nama</label><input type="text" name="name" value="${esc(f.name)}" required></div>
            <div><label>Jabatan (Role)</label><input type="text" name="role_title" value="${esc(f.role_title)}" required></div>
            <div><label>Baris Tingkat (1=Atas)</label><input type="number" name="row_order" value="${f.row_order}"></div>
          </div>
          <div class="grid3">
            <div><label>Urutan di Baris</label><input type="number" name="sort_order" value="${f.sort_order}"></div>
            <div><label>Warna Lingkaran</label><input type="text" name="bg_color" value="${esc(f.bg_color)}"></div>
            <div><label>Ganti Foto (Opsional)</label><input type="file" name="photo_file" accept="image/*"></div>
          </div>
          ${statusField(f.status, 'Status FOWN')}
          <div class="actions">
            ${f.photo_path ? `<img class="thumb" src="${esc(f.photo_path)}" onerror="this.style.display='none'"><button type="button" class="btn-sm btn-pink btnDelPhoto" data-tbl="fown_members" data-col="photo_path" data-id="${f.id}" data-url="${esc(f.photo_path)}">🗑️ Hapus Foto</button>` : ''}
            <button type="button" class="btn-sm btnSaveOneFown">Simpan</button>
            <button type="button" class="btn-sm btn-pink btnDel" data-tbl="fown_members" data-id="${f.id}">Hapus</button>
          </div>
        </div>`).join('')}</div>
        <div class="actions"><button type="button" class="btn-mint" id="saveAllFownBot">💾 Simpan Semua Jajaran FOWN</button></div>
        <h3>➕ Tambah Jajaran FOWN</h3>
        <form id="fAddFown" class="item-row">
          <div class="grid3">
            <div><label>Nama</label><input type="text" name="name" required></div>
            <div><label>Jabatan</label><input type="text" name="role_title" placeholder="OWNER / CO-OWNER" required></div>
            <div><label>Baris Tingkat</label><input type="number" name="row_order" value="5"></div>
          </div>
          <div class="grid3">
            <div><label>Urutan</label><input type="number" name="sort_order" value="1"></div>
            <div><label>Warna Lingkaran</label><input type="text" name="bg_color" value="#8ec2f5"></div>
            <div><label>Upload Foto</label><input type="file" name="photo_file" accept="image/*"></div>
          </div>
          ${statusField('Aktif', 'Status FOWN')}
          <div class="actions"><button type="submit" class="btn-mint">Tambah FOWN</button></div>
        </form></div>`;
    } else if (state.tab === 'divisi') {
      const memOpen = (data.settings.member_reg_status || 'open') === 'open';
      bodyHtml = `<div class="card">
        <h2>🎛️ Kontrol Cepat Status Pendaftaran</h2>
        <p style="font-size:.85rem;opacity:.8;margin-bottom:12px">Status Member saat ini: <b>${memOpen ? '✅ BUKA' : '🚫 TUTUP'}</b></p>
        <div class="actions">
          <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_divs">✅ Buka Semua Admin Divisi</button>
          <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_divs">🚫 Tutup Semua Admin Divisi</button>
          <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_member">🎵 Buka Pendaftaran Member</button>
          <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_member">🚫 Tutup Pendaftaran Member</button>
          <button type="button" class="btn-sm btnBulkReg" data-mode="open_all">✅ Buka Semua</button>
          <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_all">🔒 Tutup Semua</button>
        </div></div>`;

      data.divisions.forEach(d => {
        const mems = data.division_members.filter(m => Number(m.division_id) === Number(d.id));
        bodyHtml += `<div class="card">
          <h2>${esc(d.icon)} ${esc(d.title)} (${esc(d.code)})</h2>
          <form class="item-row fDiv" data-id="${d.id}">
            <input type="hidden" name="lead_photo" value="${esc(d.lead_photo)}">
            <input type="hidden" name="logo_path" value="${esc(d.logo_path || '')}">
            <div class="grid3">
              <div><label>Nama Lead Divisi</label><input type="text" name="lead_name" value="${esc(d.lead_name)}" required></div>
              ${statusField(d.lead_status, 'Status Lead')}
              <div><label>Ganti Foto Lead (Halaman Anggota)</label><input type="file" name="lead_photo_file" accept="image/*"></div>
            </div>
            <div class="grid2">
              <div><label>Upload Logo Divisi (Halaman Utama)</label><input type="file" name="logo_file" accept="image/*"></div>
              <div style="display:flex;align-items:end;gap:8px;padding-bottom:4px">
                ${d.logo_path ? `<img class="thumb" src="${esc(d.logo_path)}" onerror="this.style.display='none'"><button type="button" class="btn-sm btn-pink btnDelPhoto" data-tbl="divisions" data-col="logo_path" data-id="${d.id}" data-url="${esc(d.logo_path)}">🗑️ Hapus Logo</button>` : '<span style="font-size:.78rem;opacity:.65">Logo divisi pakai ikon bawaan</span>'}
              </div>
            </div>
            <label>Deskripsi Divisi</label><textarea name="description">${esc(d.description)}</textarea>
            <div class="grid2">
              <div><label>Status Pendaftaran Admin Divisi</label><select name="reg_open">
                <option value="1" ${d.reg_open ? 'selected' : ''}>✅ Buka (Tampilkan Tombol Daftar)</option>
                <option value="0" ${!d.reg_open ? 'selected' : ''}>🚫 Tutup (Dismiss Tombol Daftar)</option>
              </select></div>
              <div><label>Link Pendaftaran Admin Divisi</label><input type="text" name="reg_url" value="${esc(d.reg_url)}"></div>
            </div>
            <div class="actions">
              ${d.lead_photo ? `<img class="thumb" src="${esc(d.lead_photo)}" onerror="this.style.display='none'"><button type="button" class="btn-sm btn-pink btnDelPhoto" data-tbl="divisions" data-col="lead_photo" data-id="${d.id}" data-url="${esc(d.lead_photo)}">🗑️ Hapus Foto</button>` : ''}
              <button type="submit" class="btn-sm">Simpan Lead &amp; Divisi</button>
              <a class="btn btn-sm btn-mint" href="${esc(d.page_file)}">Lihat Struktur</a>
            </div>
          </form>
          <div class="flex-bar" style="margin-top:14px">
            <h3 style="margin:0">Anggota ${esc(d.title)}</h3>
            ${mems.length ? `<button type="button" class="btn-sm btn-mint btnSaveAllMem" data-div="${d.id}">💾 Simpan Semua Anggota</button>` : ''}
          </div>
          <div class="div-mem-list" data-div="${d.id}">${mems.map(m => `<div class="item-row mem-item" data-id="${m.id}" data-div="${d.id}">
            <input type="hidden" name="photo_path" value="${esc(m.photo_path)}">
            <div class="grid2">
              <div><label>Nama</label><input type="text" name="name" value="${esc(m.name)}" required></div>
              <div><label>Posisi / Tugas</label><input type="text" name="role_label" value="${esc(m.role_label)}" required></div>
            </div>
            <div class="grid3">
              <div><label>Urutan</label><input type="number" name="sort_order" value="${m.sort_order}"></div>
              ${statusField(m.status, 'Status Anggota')}
              <div><label>Ganti Foto</label><input type="file" name="photo_file" accept="image/*"></div>
            </div>
            <div class="actions">
              ${m.photo_path ? `<img class="thumb" src="${esc(m.photo_path)}" onerror="this.style.display='none'"><button type="button" class="btn-sm btn-pink btnDelPhoto" data-tbl="division_members" data-col="photo_path" data-id="${m.id}" data-url="${esc(m.photo_path)}">🗑️ Hapus Foto</button>` : ''}
              <button type="button" class="btn-sm btnSaveOneMem">Simpan</button>
              <button type="button" class="btn-sm btn-pink btnDel" data-tbl="division_members" data-id="${m.id}">Hapus</button>
            </div>
          </div>`).join('')}</div>
          ${mems.length ? `<div class="actions" style="margin-bottom:14px"><button type="button" class="btn-sm btn-mint btnSaveAllMem" data-div="${d.id}">💾 Simpan Semua Anggota ${esc(d.title)}</button></div>` : ''}
          <form class="item-row fAddMem" data-div="${d.id}">
            <div class="grid2">
              <div><label>Nama Anggota Baru</label><input type="text" name="name" required></div>
              <div><label>Posisi / Tugas</label><input type="text" name="role_label" required></div>
            </div>
            <div class="grid3">
              <div><label>Urutan</label><input type="number" name="sort_order" value="5"></div>
              ${statusField('Aktif', 'Status Anggota')}
              <div><label>Foto (Opsional)</label><input type="file" name="photo_file" accept="image/*"></div>
            </div>
            <div class="actions"><button type="submit" class="btn-sm btn-mint">+ Tambah Anggota</button></div>
          </form>
        </div>`;
      });
    } else if (state.tab === 'pendaftaran') {
      const st = data.settings;
      const bases = data.bases || [];
      const nextNum = bases.length + 1;
      bodyHtml = `<div class="card">
        <div class="flex-bar"><h2 style="margin:0">📝 Deskripsi Halaman Pendaftaran</h2><a class="btn btn-sm btn-mint" href="index.html#daftar">Lihat Bagian Daftar</a></div>
        <form id="fRegDesc">
          <label>Deskripsi Pendaftaran Admin Divisi</label>
          <textarea name="admin_reg_desc">${esc(st.admin_reg_desc || '')}</textarea>
          <label>Deskripsi Umum Pendaftaran Member</label>
          <textarea name="member_reg_desc">${esc(st.member_reg_desc || '')}</textarea>
          <div class="actions"><button type="submit">Simpan Deskripsi Pendaftaran</button></div>
        </form>
      </div>
      <div class="card">
        <h2>🎛️ Kontrol Cepat Status Pendaftaran</h2>
        <div class="actions">
          <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_divs">✅ Buka Semua Admin Divisi</button>
          <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_divs">🚫 Tutup Semua Admin Divisi</button>
          <button type="button" class="btn-sm btn-mint btnBulkReg" data-mode="open_bases">🎵 Buka Semua Base</button>
          <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_bases">🚫 Tutup Semua Base</button>
          <button type="button" class="btn-sm btnBulkReg" data-mode="open_all">✅ Buka Semua</button>
          <button type="button" class="btn-sm btn-pink btnBulkReg" data-mode="close_all">🔒 Tutup Semua</button>
        </div>
      </div>
      <div class="card">
        <h2>🏠 Daftar Base Member (RHYTHM = Base 1, dst.)</h2>
        ${bases.map(b => `<div class="item-row"><form class="fBase" data-id="${b.id}">
          <div class="grid3">
            <div><label>Label Base</label><input type="text" name="base_label" value="${esc(b.base_label)}" placeholder="Base 1" required></div>
            <div><label>Nama Base</label><input type="text" name="name" value="${esc(b.name)}" placeholder="RHYTHM" required></div>
            <div><label>Urutan</label><input type="number" name="sort_order" value="${b.sort_order}"></div>
          </div>
          <label>Deskripsi Base</label><textarea name="description">${esc(b.description)}</textarea>
          <div class="grid2">
            <div><label>Status Pendaftaran</label><select name="reg_open">
              <option value="1" ${b.reg_open ? 'selected' : ''}>✅ Buka (Tampilkan Tombol Daftar)</option>
              <option value="0" ${!b.reg_open ? 'selected' : ''}>🚫 Tutup (Dismiss Tombol Daftar)</option>
            </select></div>
            <div><label>Link Form / Telegram Pendaftaran Base</label><input type="text" name="reg_url" value="${esc(b.reg_url)}" placeholder="https://t.me/..."></div>
          </div>
          <div class="actions">
            <button type="submit" class="btn-sm">Simpan Base</button>
            <button type="button" class="btn-sm btn-pink btnDel" data-tbl="bases" data-id="${b.id}">Hapus Base</button>
          </div>
        </form></div>`).join('')}
        <h3>➕ Tambah Base Baru</h3>
        <form id="fAddBase" class="item-row">
          <div class="grid3">
            <div><label>Label Base</label><input type="text" name="base_label" value="Base ${nextNum}" required></div>
            <div><label>Nama Base Baru</label><input type="text" name="name" placeholder="Contoh: MELODY / HARMONY" required></div>
            <div><label>Urutan</label><input type="number" name="sort_order" value="${nextNum}"></div>
          </div>
          <label>Deskripsi Base</label><textarea name="description" placeholder="Deskripsi singkat untuk base baru..."></textarea>
          <div class="grid2">
            <div><label>Status Pendaftaran</label><select name="reg_open">
              <option value="1">✅ Buka (Tampilkan Tombol Daftar)</option>
              <option value="0">🚫 Tutup (Dismiss Tombol Daftar)</option>
            </select></div>
            <div><label>Link Form / Telegram Pendaftaran Base</label><input type="text" name="reg_url" placeholder="https://t.me/..."></div>
          </div>
          <div class="actions"><button type="submit" class="btn-mint">➕ Tambah Base</button></div>
        </form>
      </div>`;
    } else if (state.tab === 'updates') {
      const cats = ['Event', 'Konten', 'Trend', 'Info'];
      bodyHtml = `<div class="card"><h2>📢 Kelola Update Bulanan</h2>
        ${data.updates.map(u => `<div class="item-row"><form class="fUpdate" data-id="${u.id}">
          <input type="hidden" name="photo_path" value="${esc(u.photo_path)}">
          <div class="grid3">
            <div><label>Bulan</label><input type="text" name="month_label" value="${esc(u.month_label)}" required></div>
            <div><label>Kategori</label><select name="category">${cats.map(c => `<option ${u.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
            <div><label>Urutan</label><input type="number" name="sort_order" value="${u.sort_order}"></div>
          </div>
          <label>Judul Update</label><input type="text" name="title" value="${esc(u.title)}" required>
          <label>Isi / Deskripsi</label><textarea name="content" required>${esc(u.content)}</textarea>
          <div class="grid2">
            <div><label>Link Tambahan (Opsional)</label><input type="text" name="link_url" value="${esc(u.link_url)}"></div>
            <div><label>Upload Foto / Poster</label><input type="file" name="photo_file" accept="image/*"></div>
          </div>
          <div class="actions">
            ${u.photo_path ? `<img class="thumb" src="${esc(u.photo_path)}" onerror="this.style.display='none'">` : ''}
            <button type="button" class="btn-sm btn-pink btnDelPhoto" data-tbl="updates" data-col="photo_path" data-id="${u.id}" data-url="${esc(u.photo_path || '')}" ${u.photo_path ? '' : 'disabled style="opacity:.45;cursor:not-allowed"'}>🗑️ Hapus Foto</button>
            <button type="submit" class="btn-sm">Simpan</button>
            <button type="button" class="btn-sm btn-pink btnDel" data-tbl="updates" data-id="${u.id}">Hapus</button>
          </div>
        </form></div>`).join('')}
        <h3>➕ Tambah Update Baru</h3>
        <form class="item-row fUpdate" data-id="0">
          <div class="grid3">
            <div><label>Bulan</label><input type="text" name="month_label" placeholder="Desember 2026" required></div>
            <div><label>Kategori</label><select name="category">${cats.map(c => `<option>${c}</option>`).join('')}</select></div>
            <div><label>Urutan</label><input type="number" name="sort_order" value="1"></div>
          </div>
          <label>Judul Update</label><input type="text" name="title" required>
          <label>Isi / Deskripsi</label><textarea name="content" required></textarea>
          <div class="grid2">
            <div><label>Link Tambahan (Opsional)</label><input type="text" name="link_url"></div>
            <div><label>Upload Foto / Poster</label><input type="file" name="photo_file" accept="image/*"></div>
          </div>
          <div class="actions"><button type="submit" class="btn-mint">Tambah Update</button></div>
        </form></div>`;
    } else if (state.tab === 'users') {
      const [{ data: roles }, { data: profs }] = await Promise.all([
        sb.from('roles').select('*').order('id'),
        sb.from('admin_profiles').select('*, roles(label)').order('created_at'),
      ]);
      const defaultRoleId = roles?.[0]?.id || state.profile.role_id;
      bodyHtml = `<div class="card"><h2>👥 Daftar Admin (Full Akses)</h2>
        ${(profs || []).map(u => `<div class="item-row"><form class="grid-user fEditProf" data-id="${esc(u.id)}">
          <input type="hidden" name="role_id" value="${defaultRoleId}">
          <div><label>Email</label><input type="email" value="${esc(u.email)}" disabled></div>
          <div><label>Nama Tampilan</label><input type="text" name="display_name" value="${esc(u.display_name)}" required></div>
          <div><label>Role</label><input type="text" value="Admin" disabled></div>
          <div><label>Password Baru (Opsional)</label><input type="password" name="password" placeholder="Opsional"></div>
          <div style="display:flex;gap:6px"><button type="submit" class="btn-sm">Simpan</button>${u.id !== state.user.id ? `<button type="button" class="btn-sm btn-pink btnDelUser" data-id="${esc(u.id)}">Hapus</button>` : ''}</div>
        </form></div>`).join('')}
        <h3>➕ Tambah Admin Baru</h3>
        <form id="fAddUser" class="item-row grid-user">
          <input type="hidden" name="role_id" value="${defaultRoleId}">
          <div><label>Email</label><input type="email" name="email" required></div>
          <div><label>Nama Tampilan</label><input type="text" name="display_name" required></div>
          <div><label>Role</label><input type="text" value="Admin" disabled></div>
          <div><label>Password</label><input type="password" name="password" required minlength="6"></div>
          <button type="submit" class="btn-mint">Tambah Admin</button>
        </form></div>`;
    }

    root.innerHTML = `
      <div class="topbar">
        <a class="top-brand" href="index.html">
          <img src="logo-nav.png" alt="Tune Up">
          <span>ADMIN</span>
        </a>
        <button class="top-toggle" id="topToggle" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
        <div class="top-menu" id="topMenu">
          <span class="badge-role">${esc(state.profile.display_name)} · Admin</span>
          <a class="tbtn" href="index.html">Lihat Website</a>
          <button class="tbtn" id="btnLogout">Keluar</button>
        </div>
      </div>
      <div class="wrap">
        ${state.flash ? `<div class="alert ok">${esc(state.flash)}</div>` : ''}
        ${state.err ? `<div class="alert bad">${esc(state.err)}</div>` : ''}
        <div class="tabs-bar">
          <button type="button" class="tab-nav" id="tabPrev" aria-label="Geser kiri">‹</button>
          <div class="tabs" id="adminTabs">${tabs.map(([k, l]) => `<button class="${state.tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>
          <button type="button" class="tab-nav" id="tabNext" aria-label="Geser kanan">›</button>
        </div>
        <div class="tab-panel">${bodyHtml}</div>
      </div>`;

    bindEvents();
    const activeTab = document.querySelector('#adminTabs button.on');
    if (activeTab) activeTab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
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

  async function runAction(fn, okMsg) {
    try { setMsg(); await fn(); setMsg(okMsg); }
    catch (e) { setMsg('', 'Error: ' + (e.message || e)); }
    render();
  }

  function bindEvents() {
    const topToggle = document.getElementById('topToggle'), topMenu = document.getElementById('topMenu');
    topToggle?.addEventListener('click', () => {
      const open = topMenu.classList.toggle('open');
      topToggle.classList.toggle('open', open);
      topToggle.setAttribute('aria-expanded', String(open));
    });
    const adminTabs = document.getElementById('adminTabs');
    document.getElementById('tabPrev')?.addEventListener('click', () => adminTabs?.scrollBy({ left: -200, behavior: 'smooth' }));
    document.getElementById('tabNext')?.addEventListener('click', () => adminTabs?.scrollBy({ left: 200, behavior: 'smooth' }));

    document.querySelectorAll('.st-sel').forEach(sel => sel.addEventListener('change', () => {
      const cust = sel.closest('.st-wrap')?.querySelector('.st-cust');
      if (cust) {
        cust.style.display = sel.value === '__other__' ? 'block' : 'none';
        if (sel.value === '__other__') cust.focus();
      }
    }));
    document.getElementById('btnLogout')?.addEventListener('click', async () => {
      try { await sb.auth.signOut({ scope: 'local' }); } catch (_) {}
      try {
        Object.keys(localStorage).forEach(k => { if (k.startsWith('sb-') && k.includes('auth-token')) localStorage.removeItem(k); });
        Object.keys(sessionStorage).forEach(k => { if (k.startsWith('sb-') && k.includes('auth-token')) sessionStorage.removeItem(k); });
      } catch (_) {}
      state.user = null; state.profile = null; state.perms = []; state.tab = ''; setMsg();
      window.location.replace('index.html');
    });
    document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
      state.tab = b.dataset.tab; setMsg(); render();
    }));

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
      }, 'Pengaturan Hero & Logo berhasil disimpan.');
    });

    document.querySelectorAll('.fChannel').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      runAction(async () => {
        let iconVal = fd.get('icon_current') || '📢';
        const file = fd.get('icon_file');
        if (file && file.size > 0) iconVal = await window.uploadPhotoToSupabase(file, 'ch_' + (id || 'new'));
        const row = {
          icon: iconVal, name: fd.get('name'), url: fd.get('url'),
          color_class: fd.get('color_class') || 'ch-blue', sort_order: Number(fd.get('sort_order') || 1),
        };
        const { error } = id ? await sb.from('channels').update(row).eq('id', id) : await sb.from('channels').insert(row);
        if (error) throw error;
      }, 'Data Channel berhasil disimpan.');
    }));

    document.getElementById('fFilosofi')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(() => upsertSettings({
        filosofi_1: fd.get('filosofi_1'), filosofi_2: fd.get('filosofi_2'), filosofi_3: fd.get('filosofi_3'),
        quote_text: fd.get('quote_text'), closing_text: fd.get('closing_text'),
      }), 'Filosofi & Quote berhasil diperbarui.');
    });

    document.getElementById('fMemReg')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(() => upsertSettings({
        member_reg_title: fd.get('member_reg_title'), member_reg_status: fd.get('member_reg_status'),
        member_reg_url: fd.get('member_reg_url'), member_reg_desc: fd.get('member_reg_desc'),
      }), 'Pengaturan Pendaftaran Member berhasil disimpan.');
    });

    document.querySelectorAll('.fStory').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      const row = { title: fd.get('title'), content: fd.get('content'), color_var: fd.get('color_var'), sort_order: Number(fd.get('sort_order') || 0) };
      runAction(async () => {
        const { error } = id ? await sb.from('story_steps').update(row).eq('id', id) : await sb.from('story_steps').insert(row);
        if (error) throw error;
      }, 'Story Squad berhasil disimpan.');
    }));

    document.querySelectorAll('.fPdn').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      const row = { category: fd.get('category'), code: fd.get('code'), label: fd.get('label'), sort_order: Number(fd.get('sort_order') || 0) };
      runAction(async () => {
        const { error } = id ? await sb.from('pdn_items').update(row).eq('id', id) : await sb.from('pdn_items').insert(row);
        if (error) throw error;
      }, 'Data PDN berhasil disimpan.');
    }));

    document.querySelectorAll('.btnSaveOneFown').forEach(b => b.addEventListener('click', () => {
      runAction(() => saveFownRow(b.closest('.fown-item')), 'Data FOWN berhasil disimpan.');
    }));
    ['saveAllFownTop', 'saveAllFownBot'].forEach(id => document.getElementById(id)?.addEventListener('click', () => {
      const items = [...document.querySelectorAll('.fown-item')];
      runAction(async () => { for (const el of items) await saveFownRow(el); }, `Semua perubahan Jajaran FOWN (${items.length} data) berhasil disimpan serentak!`);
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
      }, 'Anggota FOWN ditambahkan.');
    });

    document.querySelectorAll('.btnBulkReg').forEach(b => b.addEventListener('click', () => {
      const m = b.dataset.mode;
      runAction(async () => {
        if (m === 'open_divs' || m === 'open_all') await sb.from('divisions').update({ reg_open: true }).gt('id', 0);
        if (m === 'close_divs' || m === 'close_all') await sb.from('divisions').update({ reg_open: false }).gt('id', 0);
        if (m === 'open_bases' || m === 'open_all') await sb.from('bases').update({ reg_open: true }).gt('id', 0);
        if (m === 'close_bases' || m === 'close_all') await sb.from('bases').update({ reg_open: false }).gt('id', 0);
        if (m === 'open_member' || m === 'open_all') await upsertSettings({ member_reg_status: 'open' });
        if (m === 'close_member' || m === 'close_all') await upsertSettings({ member_reg_status: 'closed' });
      }, 'Status pendaftaran diperbarui.');
    }));

    document.getElementById('fRegDesc')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(() => upsertSettings({
        admin_reg_desc: fd.get('admin_reg_desc'),
        member_reg_desc: fd.get('member_reg_desc'),
      }), 'Deskripsi halaman pendaftaran disimpan.');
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
      }, 'Data Base berhasil disimpan.');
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
      }, 'Base baru berhasil ditambahkan!');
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
      }, 'Data Divisi & Lead berhasil diperbarui.');
    }));

    document.querySelectorAll('.btnSaveOneMem').forEach(b => b.addEventListener('click', () => {
      runAction(() => saveMemRow(b.closest('.mem-item')), 'Data anggota divisi berhasil disimpan.');
    }));
    document.querySelectorAll('.btnSaveAllMem').forEach(b => b.addEventListener('click', () => {
      const items = [...document.querySelectorAll(`.mem-item[data-div="${b.dataset.div}"]`)];
      runAction(async () => { for (const el of items) await saveMemRow(el); }, `Semua anggota divisi (${items.length} data) berhasil disimpan serentak!`);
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
      }, 'Anggota divisi ditambahkan.');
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
      }, 'Update bulanan berhasil disimpan.');
    }));

    document.querySelectorAll('.fRole').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = Number(f.dataset.id), fd = new FormData(f);
      const perms = fd.getAll('perms');
      runAction(async () => {
        const { error } = await sb.from('roles').update({ label: fd.get('label'), permissions: perms }).eq('id', id);
        if (error) throw error;
      }, 'Hak akses role diperbarui.');
    }));

    async function callManageUser(payload) {
      const { data: { session } } = await sb.auth.getSession();
      const opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token },
        body: JSON.stringify(payload),
      };
      let res = await fetch('/api/manage-user', opts);
      if (res.status === 404) res = await fetch('/.netlify/functions/manage-user', opts);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'Gagal menghubungi Serverless Function (pastikan SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY sudah diset di Vercel/Netlify).');
      return json;
    }

    document.getElementById('fAddUser')?.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      runAction(() => callManageUser({
        action: 'create', email: fd.get('email'), display_name: fd.get('display_name'),
        role_id: Number(fd.get('role_id')), password: fd.get('password'),
      }), 'User admin baru berhasil dibuat.');
    });

    document.querySelectorAll('.fEditProf').forEach(f => f.addEventListener('submit', e => {
      e.preventDefault();
      const id = f.dataset.id, fd = new FormData(f);
      runAction(async () => {
        const { error } = await sb.from('admin_profiles').update({
          display_name: fd.get('display_name'), role_id: Number(fd.get('role_id')),
        }).eq('id', id);
        if (error) throw error;
        if (fd.get('password')) {
          await callManageUser({ action: 'reset_password', user_id: id, password: fd.get('password') });
        }
      }, 'Data user berhasil diperbarui.');
    }));

    document.querySelectorAll('.btnDelUser').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Hapus user admin ini?')) return;
      runAction(() => callManageUser({ action: 'delete', user_id: b.dataset.id }), 'User admin dihapus.');
    }));

    document.querySelectorAll('.btnDelPhoto').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Hapus foto ini?')) return;
      runAction(async () => {
        const { error } = await sb.from(b.dataset.tbl).update({ [b.dataset.col]: '' }).eq('id', Number(b.dataset.id));
        if (error) throw error;
        const url = b.dataset.url || '';
        const m = url.match(/\/storage\/v1\/object\/public\/photos\/(.+)$/);
        if (m) { await sb.storage.from('photos').remove([decodeURIComponent(m[1])]).catch(() => {}); }
      }, 'Foto berhasil dihapus.');
    }));

    document.querySelectorAll('.btnDel').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Hapus data ini?')) return;
      runAction(async () => {
        const { error } = await sb.from(b.dataset.tbl).delete().eq('id', Number(b.dataset.id));
        if (error) throw error;
      }, 'Data berhasil dihapus.');
    }));
  }

  async function render() {
    if (!state.user || !state.profile) renderLogin();
    else await renderDashboard();
  }

  if (sb) {
    sb.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) {
        state.user = null; state.profile = null; state.perms = []; state.tab = '';
        renderLogin();
      }
    });
  }

  window.addEventListener('pageshow', async e => {
    if (e.persisted) {
      await loadSession();
      await render();
    }
  });

  await loadSession();
  await render();
})();
