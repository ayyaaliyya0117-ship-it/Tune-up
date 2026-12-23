// Controller Utama Admin Panel TUNE UP (State, Auth Session, Event & CRUD)
(async function () {
  const V = window.AdminViews;
  const root = document.getElementById('root');
  const toastEl = document.getElementById('adminToast');

  let sb = window.getSupabase();
  let state = {
    user: null,
    profile: null,
    tab: 'home',
    divSlug: '',
    upFilter: 'Semua',
    pdnOpen: {},
    openAdd: null,
    err: '',
  };

  function showToast(msg, isErr = false) {
    if (!toastEl || !msg) return;
    toastEl.textContent = (isErr ? '❌ ' : '✅ ') + msg;
    toastEl.className = 'show ' + (isErr ? 'bad' : 'ok');
    clearTimeout(window._admToastTimer);
    window._admToastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
  }

  function readStatus(el) {
    const sel = el.querySelector('select[name="status_select"]')?.value || 'Aktif';
    if (sel === '__other__') return el.querySelector('input[name="status_custom"]')?.value.trim() || 'Aktif';
    return sel;
  }

  async function loadSession() {
    if (!sb) return;
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { state.user = null; state.profile = null; return; }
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
  }

  function renderLogin() {
    root.innerHTML = V.renderLoginHtml({ sb, err: state.err });
    document.getElementById('loginForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      state.err = '';
      const btn = e.target.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.textContent = '⏳ Masuk...'; }
      const fd = new FormData(e.target);
      const { error } = await sb.auth.signInWithPassword({
        email: String(fd.get('email')).trim(),
        password: String(fd.get('password')),
      });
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

    const navGroups = [
      {
        label: 'Utama',
        items: [['home', '🏠', 'Ringkasan', '']],
      },
      {
        label: 'Konten Website',
        items: [
          ['konten', '🎨', 'Hero & Filosofi', ''],
          ['channels', '📡', 'Channel Footer', (data.channels || []).length],
          ['story', '📖', 'Story Tune Up', data.stories.length],
          ['updates', '📢', 'Update Bulanan', data.updates.length],
        ],
      },
      {
        label: 'Struktur Tim',
        items: [
          ['pdn', '🎼', 'Kode PDN', data.pdn.length],
          ['fown', '👑', 'FOWN', data.fown.length],
          ['divisi', '🎷', 'Divisi & Anggota', totalMem],
        ],
      },
      {
        label: 'Operasional',
        items: [
          ['pendaftaran', '📝', 'Pendaftaran & Base', (data.bases || []).length],
          ['users', '👥', 'Kelola Admin', ''],
        ],
      },
    ];
    const flatNav = navGroups.flatMap(g => g.items);

    if (!flatNav.some(t => t[0] === state.tab)) state.tab = 'home';
    if (!data.divisions.some(x => x.slug === state.divSlug)) state.divSlug = data.divisions[0]?.slug || '';

    const ctx = {
      profile: state.profile,
      user: state.user,
      data,
      divSlug: state.divSlug,
      upFilter: state.upFilter,
      pdnOpen: state.pdnOpen,
      openAdd: state.openAdd,
      stats: { totalMem, activeFown, openDivCount, openBaseCount },
    };

    if (state.tab === 'users') {
      const [{ data: roles }, { data: profs }] = await Promise.all([
        sb.from('roles').select('*').order('id'),
        sb.from('admin_profiles').select('*, roles(label)').order('created_at'),
      ]);
      ctx.profs = profs;
      ctx.defaultRoleId = roles?.[0]?.id || state.profile.role_id;
    }

    const bodyHtml = V.tabs[state.tab](ctx);
    root.innerHTML = V.renderShellHtml({ profile: state.profile, navGroups, flatNav, tab: state.tab, bodyHtml });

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

  async function saveRegDivRow(el) {
    const id = Number(el.dataset.id);
    const { error } = await sb.from('divisions').update({
      reg_open: el.querySelector('select[name="reg_open"]').value === '1',
      reg_url: el.querySelector('input[name="reg_url"]').value.trim(),
    }).eq('id', id);
    if (error) throw error;
  }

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
    if (!res.ok) throw new Error(json.error || 'Gagal menghubungi Serverless Function.');
    return json;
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

    // Navigasi & Filter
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
    document.getElementById('divPicker')?.addEventListener('change', e => {
      state.divSlug = e.target.value; state.openAdd = null; renderDashboard(false);
    });
    document.querySelectorAll('.btnUpFilter').forEach(b => b.addEventListener('click', () => {
      state.upFilter = b.dataset.cat; renderDashboard(true);
    }));
    document.querySelectorAll('.acc-head').forEach(h => h.addEventListener('click', () => {
      const open = h.closest('.acc-item').classList.toggle('open');
      const pdnCat = h.dataset.pdnToggle;
      if (pdnCat) {
        state.pdnOpen[pdnCat] = open;
        const arr = h.querySelector('.acc-arrow');
        if (arr) arr.textContent = open ? 'Tutup ▴' : 'Buka ▾';
      }
    }));

    // Live Search
    [['searchFown', '.fown-item'], ['searchMem', '.mem-item']].forEach(([inputId, itemSel]) => {
      document.getElementById(inputId)?.addEventListener('input', e => {
        const q = e.target.value.trim().toLowerCase();
        document.querySelectorAll(itemSel).forEach(el => {
          el.style.display = !q || (el.dataset.search || '').includes(q) ? '' : 'none';
        });
      });
    });

    // Swatch Pastel, Live Preview Foto & Status Custom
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
      state.user = null; state.profile = null;
      window.location.replace('index.html');
    });

    // Form & Button CRUD Handlers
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
        state.pdnOpen[row.category] = true;
        state.openAdd = null;
      }, 'PDN disimpan!', e.submitter);
    }));

    document.querySelectorAll('.btnSaveOneFown').forEach(b => b.addEventListener('click', () => {
      runAction(() => saveFownRow(b.closest('.fown-item')), 'Data FOWN disimpan!', b);
    }));
    document.getElementById('saveAllFown')?.addEventListener('click', e => {
      const items = [...document.querySelectorAll('.fown-item')];
      runAction(async () => { for (const el of items) await saveFownRow(el); }, `${items.length} data FOWN disimpan serentak!`, e.currentTarget);
    });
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

    // Pendaftaran Divisi & Base
    document.getElementById('adminRegDisplay')?.addEventListener('change', e => {
      const val = e.target.value;
      runAction(() => upsertSettings({ admin_reg_display: val }), 'Tampilan pendaftaran Admin Divisi disimpan!');
    });
    document.getElementById('memberRegDisplay')?.addEventListener('change', e => {
      const val = e.target.value;
      runAction(() => upsertSettings({ member_reg_display: val }), 'Tampilan pendaftaran Member disimpan!');
    });
    document.getElementById('updatesDisplay')?.addEventListener('change', e => {
      const val = e.target.value;
      runAction(() => upsertSettings({ updates_display: val }), 'Tampilan Update Bulanan disimpan!');
    });
    document.querySelectorAll('.btnBulkReg').forEach(b => b.addEventListener('click', () => {
      const m = b.dataset.mode;
      runAction(async () => {
        if (m === 'open_divs') await sb.from('divisions').update({ reg_open: true }).gt('id', 0);
        if (m === 'close_divs') await sb.from('divisions').update({ reg_open: false }).gt('id', 0);
        if (m === 'open_bases') await sb.from('bases').update({ reg_open: true }).gt('id', 0);
        if (m === 'close_bases') await sb.from('bases').update({ reg_open: false }).gt('id', 0);
      }, 'Status pendaftaran diperbarui!', b);
    }));
    document.querySelectorAll('.btnSaveOneRegDiv').forEach(b => b.addEventListener('click', () => {
      runAction(() => saveRegDivRow(b.closest('.reg-div-item')), 'Pendaftaran divisi disimpan!', b);
    }));
    document.getElementById('saveAllRegDiv')?.addEventListener('click', e => {
      const items = [...document.querySelectorAll('.reg-div-item')];
      runAction(async () => { for (const el of items) await saveRegDivRow(el); }, 'Semua pendaftaran divisi disimpan!', e.currentTarget);
    });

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

    // Profil Divisi & Lead (tanpa duplikasi pendaftaran)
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
          lead_name: fd.get('lead_name'), lead_status: readStatus(f), description: fd.get('description'),
          lead_photo: photo, logo_path: logo,
        }).eq('id', id);
        if (error) throw error;
      }, 'Profil Divisi & Lead disimpan!', e.submitter);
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
        state.user = null; state.profile = null;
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
