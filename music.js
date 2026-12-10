// Melodi latar instrumental lembut, lucu & ceria (Pop Pastel Music Box) — Web Audio API
(function () {
  if (location.pathname.toLowerCase().includes('admin')) return;
  let ctx = null, playing = false, timer = null, master = null;
  let step = Number(sessionStorage.getItem('tuneup_bgm_step') || 0);
  let userMuted = sessionStorage.getItem('tuneup_bgm_muted') === '1';
  const wasPlaying = sessionStorage.getItem('tuneup_bgm_playing') === '1';

  // Frekuensi nada (C Major / Pastel Pop — lembut & ceria)
  const N = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77, C6: 1046.50,
  };

  // Melodi 32 ketukan (looping halus, riang & dreamy)
  const MELODY = [
    'E5', null, 'G5', 'A5', 'G5', null, 'E5', 'D5',
    'C5', null, 'D5', 'E5', 'G5', null, 'E5', null,
    'A5', null, 'G5', 'E5', 'F5', null, 'E5', 'D5',
    'E5', 'G5', 'A5', 'G5', 'E5', null, 'D5', null,
    'C5', 'E5', 'G5', null, 'A5', 'G5', 'E5', null,
    'F5', 'A5', 'G5', 'E5', 'D5', null, 'E5', null,
    'G5', null, 'A5', 'C6', 'B5', 'A5', 'G5', 'E5',
    'D5', 'E5', 'G5', 'E5', 'C5', null, null, null,
  ];

  // Akor lembut berganti tiap 8 ketukan: Cmaj7 -> Am7 -> Fmaj7 -> G6
  const CHORDS = [
    ['C4', 'E4', 'G4', 'B4'],
    ['A4', 'C5', 'E5'],
    ['F4', 'A4', 'C5', 'E5'],
    ['G4', 'B4', 'D5', 'E5'],
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2600;
      master = ctx.createGain();
      master.gain.value = 0.22;
      filter.connect(master);
      master.connect(ctx.destination);
      ctx._dest = filter;
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  // Suara music-box / kalimba lucu
  function playBell(freq, dur, vol = 0.28) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.14, now);
    g2.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.6);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    osc.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(ctx._dest);

    osc.start(now); osc2.start(now);
    osc.stop(now + dur + 0.05); osc2.stop(now + dur + 0.05);
  }

  // Pad akor pastel super lembut
  function playChord(notes, dur) {
    const now = ctx.currentTime;
    notes.forEach(name => {
      const freq = N[name];
      if (!freq) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.06, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g);
      g.connect(ctx._dest);
      osc.start(now);
      osc.stop(now + dur + 0.06);
    });
  }

  function tick() {
    if (!playing) return;
    const note = MELODY[step % MELODY.length];
    if (note && N[note]) playBell(N[note], 0.62, 0.28);
    if (step % 8 === 0) {
      const ch = CHORDS[Math.floor((step % 32) / 8)];
      playChord(ch, 2.2);
    }
    step = (step + 1) % MELODY.length;
    sessionStorage.setItem('tuneup_bgm_step', String(step));
  }

  function updateBtn() {
    const btn = document.getElementById('bgmBtn');
    if (!btn) return;
    btn.classList.toggle('playing', playing);
    btn.innerHTML = playing
      ? `<span class="bgm-ico">🎵</span><span>Musik On</span>`
      : `<span class="bgm-ico">🔇</span><span>Musik Off</span>`;
    btn.title = playing ? 'Matikan musik latar' : 'Putar melodi latar';
  }

  function startBgm() {
    ensureCtx();
    if (playing) return;
    playing = true;
    userMuted = false;
    sessionStorage.setItem('tuneup_bgm_muted', '0');
    sessionStorage.setItem('tuneup_bgm_playing', '1');
    tick();
    timer = setInterval(tick, 285); // ~105 BPM (ceria & santai)
    updateBtn();
  }

  function stopBgm() {
    playing = false;
    userMuted = true;
    sessionStorage.setItem('tuneup_bgm_muted', '1');
    sessionStorage.setItem('tuneup_bgm_playing', '0');
    if (timer) { clearInterval(timer); timer = null; }
    updateBtn();
  }

  function mountBtn() {
    if (document.getElementById('bgmBtn')) { updateBtn(); return; }
    const btn = document.createElement('button');
    btn.id = 'bgmBtn';
    btn.type = 'button';
    btn.className = 'bgm-float';
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (playing) stopBgm(); else startBgm();
    });
    document.body.appendChild(btn);
    updateBtn();
  }
  window.mountBgmBtn = mountBtn;

  function init() {
    mountBtn();

    // Jika sebelumnya sudah menyala di halaman lain, langsung lanjutkan setelah ctx.resume() selesai
    if (wasPlaying && !userMuted) {
      try {
        ensureCtx();
        const tryResume = () => { if (ctx && ctx.state === 'running' && !userMuted && !playing) startBgm(); };
        if (ctx.state === 'running') tryResume();
        else ctx.resume().then(tryResume).catch(() => {});
      } catch (_) {}
    }

    // Fallback: otomatis mulai/lanjut pada interaksi pertama di halaman baru (kecuali sedang di-mute)
    const autoStart = () => {
      if (!userMuted && !playing) startBgm();
      window.removeEventListener('pointerdown', autoStart);
      window.removeEventListener('touchstart', autoStart);
      window.removeEventListener('keydown', autoStart);
    };
    window.addEventListener('pointerdown', autoStart, { passive: true });
    window.addEventListener('touchstart', autoStart, { passive: true });
    window.addEventListener('keydown', autoStart, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
