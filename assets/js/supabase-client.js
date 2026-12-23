// Client Supabase + Fallback Data Lokal (agar website tetap tampil meski Supabase belum dikonfigurasi)
window.TUNEUP_DEFAULT = {
  settings: {
    site_title: 'TUNE UP',
    tagline: 'Different voices, different stories, one rhythm.',
    base_name: 'RHYTHM',
    logo_path: 'logo.jpg',
    telegram_group_url: 'https://t.me/tuneup_rhythm',
    telegram_channel_url: 'https://t.me/tuneup_channel',
    ch_ofc_url: 'https://t.me/tuneup_channel',
    ch_menfess_url: 'https://t.me/tuneup_menfess',
    ch_shitpost_url: 'https://t.me/tuneup_shitpost',
    filosofi_1: 'Logo TUNE UP menggambarkan squad yang penuh kreativitas, semangat, dan kebersamaan. Dua karakter yang memainkan gitar dan bernyanyi melambangkan keberanian berekspresi, kepercayaan diri, serta kemampuan untuk saling melengkapi. Elemen musik dan ornamen dekoratif mencerminkan keberagaman bakat, imajinasi, dan energi yang dinamis.',
    filosofi_2: 'Warna Baby Blue sebagai warna utama melambangkan ketenangan, kebebasan, dan kreativitas. Dipadukan dengan soft pink, lavender, butter yellow, dan mint yang merepresentasikan kelembutan, keceriaan, kehangatan, serta kesegaran. Perpaduan warna pastel ini mencerminkan squad yang ramah, penuh warna, dan positif.',
    filosofi_3: 'TUNE UP bukan sekadar tentang menjadi lebih baik, tetapi tentang tumbuh bersama, menciptakan harmoni, dan menyebarkan kebahagiaan. Setiap perbedaan menjadi melodi yang saling melengkapi, menciptakan kebersamaan yang indah dan bermakna.',
    quote_text: '“Different voices, different stories, but one rhythm that brings us together.”',
    closing_text: 'Tune Up bukan tentang siapa yang paling bersinar di atas panggung. Ini tentang bagaimana setiap orang bisa menjadi bagian dari sebuah melodi yang sama.',
    member_reg_title: 'Gabung Jadi Member Note!',
    member_reg_desc: 'Yuk jadi bagian dari harmoni TUNE UP di Base RHYTHM! Terbuka untuk kamu yang suka musik, ramah, aktif, dan ingin tumbuh bersama.',
    member_reg_url: 'https://t.me/tuneup_rhythm',
    member_reg_status: 'open',
    admin_reg_desc: 'Pilih divisi yang sesuai dengan minat dan bakatmu untuk ikut membangun TUNE UP.',
    admin_reg_display: 'all',
    member_reg_display: 'all',
    updates_display: 'show',
  },
  stories: [
    { id: 1, title: '2026 — AWAL MULA', content: 'Tune Up berawal dari sebuah studio musik kecil di sudut kota pada tahun 2026. Tempat yang awalnya hanya menjadi ruang pelarian bagi beberapa anak muda dengan kegemaran yang sama terhadap musik. Tidak ada rencana besar ataupun ambisi untuk menjadi terkenal. Mereka hanya ingin bermain musik, menciptakan lagu dan menikmati waktu bersama.', color_var: '--blue', sort_order: 1 },
    { id: 2, title: 'PERTEMUAN PERTAMA', content: 'Pertemuan pertama mereka terjadi secara tidak sengaja ketika beberapa musisi muda dengan latar belakang berbeda bertemu dalam sebuah sesi latihan terbuka. Ada yang terbiasa bermain gitar, mengisi melodi melalui keyboard, menjaga tempo lewat drum, hingga menghidupkan suasana melalui vokal. Dari beberapa sesi latihan yang awalnya hanya untuk bersenang-senang, terbentuklah sebuah kelompok musik bernama Tune Up pada tahun 2027.', color_var: '--pink', sort_order: 2 },
    { id: 3, title: '2027 — MAKNA NAMA', content: 'Nama Tune Up dipilih sebagai simbol proses menyelaraskan nada, memperbaiki ritme, dan menemukan harmoni di antara perbedaan. Seiring berjalannya waktu, mereka mulai berani membawakan karya sendiri, mengikuti pertunjukan musik lokal, hingga tampil di beberapa panggung kecil. Genre pop menjadi identitas utama mereka, dengan sentuhan pop-rock dan alternative yang memberikan warna tersendiri pada setiap karya.', color_var: '--lav', sort_order: 3 },
    { id: 4, title: 'TANTANGAN', content: 'Perjalanan mereka tentu tidak selalu berjalan mulus. Perbedaan pendapat, kesibukan masing-masing, dan proses kreatif sering kali menjadi tantangan. Namun, Tune Up tidak dibangun hanya berdasarkan kemampuan bermusik, melainkan juga rasa saling percaya dan keinginan untuk tumbuh bersama.', color_var: '--yellow', sort_order: 4 },
    { id: 5, title: 'KINI', content: 'Kini, Tune Up menjadi ruang bagi siapa pun yang ingin mengekspresikan diri melalui musik. Tidak terbatas pada siapa yang paling mahir memainkan alat musik, tetapi tentang bagaimana setiap individu punya bagian dalam menciptakan sebuah harmoni. Bagi mereka, musik bukan sekadar suara yang dimainkan bersama, melainkan bahasa untuk menyampaikan cerita, perasaan, dan kenangan.', color_var: '--mint', sort_order: 5 },
  ],
  pdn: [
    { id: 1, category: 'FOWN', code: 'ɢᴇɴᴇ', label: 'Genesis / MFO', sort_order: 1 },
    { id: 2, category: 'FOWN', code: 'ᴍᴀᴇꜱ', label: 'Maestro / FO', sort_order: 2 },
    { id: 3, category: 'FOWN', code: 'ᴍᴀɢɴ', label: 'Magnate / CFO', sort_order: 3 },
    { id: 4, category: 'FOWN', code: 'ɪᴍᴘʀ', label: 'Impresario / OWN', sort_order: 4 },
    { id: 5, category: 'FOWN', code: 'ᴍᴀɴᴅ', label: 'Mandate / COWN', sort_order: 5 },
    { id: 6, category: 'ADMIN', code: 'ᴄᴇʟʟ', label: 'Cello / CORE', sort_order: 1 },
    { id: 7, category: 'ADMIN', code: 'ꜱᴀx', label: 'Saxophone / SEKRE', sort_order: 2 },
    { id: 8, category: 'ADMIN', code: 'ᴘɪᴀ', label: 'Piano / MPPS', sort_order: 3 },
    { id: 9, category: 'ADMIN', code: 'ʙᴀꜱꜱ', label: 'Bass / SFS', sort_order: 4 },
    { id: 10, category: 'ADMIN', code: 'ɢᴜɪᴛ', label: 'Guitar / EDITING', sort_order: 5 },
    { id: 11, category: 'ADMIN', code: 'ʜᴀʀᴘ', label: 'Harp / KONTEN', sort_order: 6 },
    { id: 12, category: 'MEMBER', code: '𝐍𝐨𝐭𝐞', label: '', sort_order: 1 },
    { id: 13, category: 'MEMBER', code: '𝐍𝐎𝐓𝐄', label: '', sort_order: 2 },
    { id: 14, category: 'MEMBER', code: 'ɴᴏᴛᴇ', label: '', sort_order: 3 },
  ],
  fown: [
    { id: 1, role_title: 'MAIN FOWNDER', row_order: 1, name: 'Nama Main Fownder', photo_path: 'photos/main.jpg', bg_color: '#f4a0b8', sort_order: 1 },
    { id: 2, role_title: 'FOWNDER', row_order: 2, name: 'Juned', photo_path: 'photos/juned.jpg', bg_color: '#8ec2f5', sort_order: 1 },
    { id: 3, role_title: 'CFO-FOWNDER', row_order: 3, name: 'Kay', photo_path: 'photos/kay.jpg', bg_color: '#f4a0b8', sort_order: 1 },
    { id: 4, role_title: 'CFO-FOWNDER', row_order: 3, name: 'Ody', photo_path: 'photos/ody.jpg', bg_color: '#b8a0d2', sort_order: 2 },
    { id: 5, role_title: 'OWNER', row_order: 4, name: 'Deric', photo_path: 'photos/deric.jpg', bg_color: '#8fcfa5', sort_order: 1 },
    { id: 6, role_title: 'OWNER', row_order: 4, name: 'Shei', photo_path: 'photos/shei.jpg', bg_color: '#f0cf74', sort_order: 2 },
    { id: 7, role_title: 'CO-OWNER', row_order: 5, name: 'Agit', photo_path: 'photos/agit.jpg', bg_color: '#8ec2f5', sort_order: 1 },
  ],
  divisions: [
    { id: 1, slug: 'sekre', page_file: 'secretary.html', title: 'SECRETARY', icon: '🎷', code: 'SAX', description: 'Mengurus bagian administrasi seperti data member, absensi, jadwal, arsip, dan hal penting lainnya.', lead_name: 'Alya', lead_photo: 'photos/sekre-ketua.jpg', reg_url: 'https://t.me/tuneup_rhythm', reg_open: true, sort_order: 1 },
    { id: 2, slug: 'core', page_file: 'core.html', title: 'CORE TEAM', icon: '🎻', code: 'CELL', description: 'Tim inti yang membantu mengatur, menjaga, dan mengembangkan squad bersama founder.', lead_name: 'Raka', lead_photo: 'photos/core-ketua.jpg', reg_url: 'https://t.me/tuneup_rhythm', reg_open: true, sort_order: 2 },
    { id: 3, slug: 'sfs', page_file: 'sfs.html', title: 'SFS DIVISION', icon: '🎸', code: 'BASS', description: 'Divisi yang mengurus share for share atau promosi squad agar lebih dikenal dan ramai.', lead_name: 'Naya', lead_photo: 'photos/sfs-ketua.jpg', reg_url: 'https://t.me/tuneup_rhythm', reg_open: true, sort_order: 3 },
    { id: 4, slug: 'mpps', page_file: 'mpps.html', title: 'MPPS DIVISION', icon: '🎹', code: 'PIA', description: 'Divisi yang mengurus manfes squad serta memastikan manfes berjalan dengan baik dan teratur.', lead_name: 'Kevin', lead_photo: 'photos/mpps-ketua.jpg', reg_url: 'https://t.me/tuneup_rhythm', reg_open: true, sort_order: 4 },
    { id: 5, slug: 'konten', page_file: 'content.html', title: 'CONTENT DIVISION', icon: '🎶', code: 'HARP', description: 'Divisi yang membuat ide, konsep, postingan, dan konten untuk kebutuhan squad.', lead_name: 'Luna', lead_photo: 'photos/konten-ketua.jpg', reg_url: 'https://t.me/tuneup_rhythm', reg_open: true, sort_order: 5 },
    { id: 6, slug: 'editing', page_file: 'editing.html', title: 'EDITING DIVISION', icon: '🎬', code: 'GUIT', description: 'Divisi yang fokus pada proses editing seperti video, foto, banner, dan desain lainnya untuk squad.', lead_name: 'Satria', lead_photo: 'photos/editing-ketua.jpg', reg_url: 'https://t.me/tuneup_rhythm', reg_open: true, sort_order: 6 },
  ],
  division_members: [
    { id: 1, division_id: 1, name: 'Rani', role_label: 'DATA MEMBER', photo_path: 'photos/sekre-s1.jpg', sort_order: 1 },
    { id: 2, division_id: 1, name: 'Bima', role_label: 'ABSENSI & JADWAL', photo_path: 'photos/sekre-s2.jpg', sort_order: 2 },
    { id: 3, division_id: 1, name: 'Salsa', role_label: 'ARSIP', photo_path: 'photos/sekre-s3.jpg', sort_order: 3 },
    { id: 4, division_id: 2, name: 'Fajar', role_label: 'ANGGOTA CORE', photo_path: 'photos/core-s1.jpg', sort_order: 1 },
    { id: 5, division_id: 2, name: 'Putri', role_label: 'ANGGOTA CORE', photo_path: 'photos/core-s2.jpg', sort_order: 2 },
    { id: 6, division_id: 2, name: 'Gilang', role_label: 'ANGGOTA CORE', photo_path: 'photos/core-s3.jpg', sort_order: 3 },
    { id: 7, division_id: 3, name: 'Tasya', role_label: 'STAFF SFS', photo_path: 'photos/sfs-s1.jpg', sort_order: 1 },
    { id: 8, division_id: 3, name: 'Dimas', role_label: 'STAFF SFS', photo_path: 'photos/sfs-s2.jpg', sort_order: 2 },
    { id: 9, division_id: 3, name: 'Mira', role_label: 'STAFF PROMOSI', photo_path: 'photos/sfs-s3.jpg', sort_order: 3 },
    { id: 10, division_id: 4, name: 'Yoga', role_label: 'STAFF MANFES', photo_path: 'photos/mpps-s1.jpg', sort_order: 1 },
    { id: 11, division_id: 4, name: 'Citra', role_label: 'STAFF MANFES', photo_path: 'photos/mpps-s2.jpg', sort_order: 2 },
    { id: 12, division_id: 4, name: 'Rafi', role_label: 'STAFF MANFES', photo_path: 'photos/mpps-s3.jpg', sort_order: 3 },
    { id: 13, division_id: 5, name: 'Zahra', role_label: 'IDE & KONSEP', photo_path: 'photos/konten-s1.jpg', sort_order: 1 },
    { id: 14, division_id: 5, name: 'Bayu', role_label: 'CAPTION & POSTINGAN', photo_path: 'photos/konten-s2.jpg', sort_order: 2 },
    { id: 15, division_id: 5, name: 'Nabila', role_label: 'KONTEN KREATOR', photo_path: 'photos/konten-s3.jpg', sort_order: 3 },
    { id: 16, division_id: 6, name: 'Farel', role_label: 'VIDEO EDITOR', photo_path: 'photos/editing-s1.jpg', sort_order: 1 },
    { id: 17, division_id: 6, name: 'Anya', role_label: 'FOTO EDITOR', photo_path: 'photos/editing-s2.jpg', sort_order: 2 },
    { id: 18, division_id: 6, name: 'Dito', role_label: 'DESAIN & BANNER', photo_path: 'photos/editing-s3.jpg', sort_order: 3 },
  ],
  updates: [
    { id: 1, month_label: 'Desember 2026', category: 'Event', title: 'Acoustic Night & Jamming Session', content: 'Malam keakraban bareng seluruh member RHYTHM! Bawa lagu favoritmu dan jamming bareng di voice chat.', photo_path: '', link_url: '', sort_order: 1 },
    { id: 2, month_label: 'Desember 2026', category: 'Konten', title: 'Video Perkenalan Jajaran & Divisi', content: 'Konten spesial pengenalan pengurus dan divisi Tune Up sudah tayang di channel. Yuk tonton dan ramaikan!', photo_path: '', link_url: '', sort_order: 2 },
    { id: 3, month_label: 'Desember 2026', category: 'Trend', title: 'Challenge Cover 15 Detik #TuneUpVibe', content: 'Ikutan trend bulanan kita: nyanyi atau main instrumen 15 detik pakai nuansa pop pastel. Karya terbaik masuk highlight!', photo_path: '', link_url: '', sort_order: 3 },
  ],
  bases: [
    { id: 1, base_label: 'Base 1', name: 'RHYTHM', description: 'Base utama keluarga besar TUNE UP! Terbuka untuk kamu yang suka musik, ramah, aktif, dan ingin tumbuh bersama.', reg_url: 'https://t.me/tuneup_rhythm', reg_open: true, sort_order: 1 },
  ],
  channels: [
    { id: 1, icon: '📢', name: 'CH OFC', url: 'https://t.me/tuneup_channel', color_class: 'ch-blue', sort_order: 1 },
    { id: 2, icon: '💌', name: 'CH MENFESS', url: 'https://t.me/tuneup_menfess', color_class: 'ch-pink', sort_order: 2 },
    { id: 3, icon: '🎲', name: 'SHITPOST', url: 'https://t.me/tuneup_shitpost', color_class: 'ch-lav', sort_order: 3 },
  ],
};

window.esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
window.nl2br = s => window.esc(s).replace(/\n/g, '<br>');

window.isSupabaseConfigured = function () {
  const c = window.TUNEUP_CONFIG || {};
  return Boolean(c.SUPABASE_URL && c.SUPABASE_ANON_KEY && !c.SUPABASE_URL.includes('YOUR-PROJECT-ID') && !c.SUPABASE_ANON_KEY.includes('YOUR-SUPABASE'));
};

window.getSupabase = function () {
  if (!window.isSupabaseConfigured() || !window.supabase) return null;
  if (!window._sbClient) {
    window._sbClient = window.supabase.createClient(window.TUNEUP_CONFIG.SUPABASE_URL, window.TUNEUP_CONFIG.SUPABASE_ANON_KEY);
  }
  return window._sbClient;
};

window.fetchSiteData = async function () {
  const sb = window.getSupabase();
  if (!sb) return JSON.parse(JSON.stringify(window.TUNEUP_DEFAULT));
  try {
    const [sRes, stRes, pRes, fRes, dRes, dmRes, uRes, bRes, cRes] = await Promise.all([
      sb.from('site_settings').select('*'),
      sb.from('story_steps').select('*').order('sort_order').order('id'),
      sb.from('pdn_items').select('*').order('sort_order').order('id'),
      sb.from('fown_members').select('*').order('row_order').order('sort_order').order('id'),
      sb.from('divisions').select('*').order('sort_order').order('id'),
      sb.from('division_members').select('*').order('sort_order').order('id'),
      sb.from('updates').select('*').order('sort_order').order('id', { ascending: false }),
      sb.from('bases').select('*').order('sort_order').order('id'),
      sb.from('channels').select('*').order('sort_order').order('id'),
    ]);
    const settings = { ...window.TUNEUP_DEFAULT.settings };
    (sRes.data || []).forEach(r => { settings[r.key_name] = r.value_text; });
    return {
      settings,
      stories: stRes.data?.length ? stRes.data : window.TUNEUP_DEFAULT.stories,
      pdn: pRes.data?.length ? pRes.data : window.TUNEUP_DEFAULT.pdn,
      fown: fRes.data?.length ? fRes.data : window.TUNEUP_DEFAULT.fown,
      divisions: dRes.data?.length ? dRes.data : window.TUNEUP_DEFAULT.divisions,
      division_members: dmRes.data || window.TUNEUP_DEFAULT.division_members,
      updates: uRes.data || [],
      bases: (!bRes.error && bRes.data?.length) ? bRes.data : window.TUNEUP_DEFAULT.bases,
      channels: (!cRes.error && cRes.data) ? cRes.data : window.TUNEUP_DEFAULT.channels,
    };
  } catch (err) {
    console.warn('Gagal memuat dari Supabase, menggunakan data bawaan:', err);
    return JSON.parse(JSON.stringify(window.TUNEUP_DEFAULT));
  }
};

window.uploadPhotoToSupabase = async function (file, prefix) {
  if (!file) return null;
  const sb = window.getSupabase();
  if (!sb) throw new Error('Supabase belum dikonfigurasi di config.js');
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${ext}`;
  const { error } = await sb.storage.from('photos').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = sb.storage.from('photos').getPublicUrl(path);
  return data.publicUrl;
};
