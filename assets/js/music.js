// Melodi latar instrumental lembut, lucu, ceria & mengalir halus (Web Audio lookahead scheduler)
(function () {
  if (location.pathname.toLowerCase().includes('admin')) return;
  let ctx = null, playing = false, rafTimer = null, master = null, dest = null;
  let step = Number(sessionStorage.getItem('tuneup_bgm_step') || 0);
  let nextTime = 0;
  let userMuted = false;
  try { userMuted = localStorage.getItem('tuneup_bgm_muted') === '1'; } catch (_) {}

  const STEP_SEC = 0.27; // ~111 BPM, ringan & ceria

  const N = {
    C3: 130.81, F3: 174.61, G3: 196.00, A3: 220.00,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77, C6: 1046.50,
  };

  // 4 bar x 8 ketukan = 32 ketukan (Cmaj7 -> Am7 -> Fmaj7 -> G6)
  const PROG = [
    { bass: 'C3', pad: ['C4', 'E4', 'G4', 'B4'], arp: ['C4', 'G4', 'B4', 'E5', 'G4', 'B4', 'E5', 'G4'] },
    { bass: 'A3', pad: ['A3', 'C4', 'E4', 'G4'], arp: ['A3', 'E4', 'G4', 'C5', 'E4', 'G4', 'C5', 'E4'] },
    { bass: 'F3', pad: ['F3', 'A3', 'C4', 'E4'], arp: ['F3', 'C4', 'E4', 'A4', 'C4', 'E4', 'A4', 'C4'] },
    { bass: 'G3', pad: ['G3', 'B4', 'D4', 'E4'], arp: ['G3', 'D4', 'E4', 'B4', 'D4', 'E4', 'G4', 'D4'] },
  ];

  // Melodi utama ceria & lucu (dengan sustain panjang sehingga menyambung halus)
  const MELODY = [
    ['E5', 2], null, ['G5', 1], ['A5', 1], ['G5', 2], null, ['E5', 1], ['D5', 1],
    ['C5', 2], null, ['D5', 1], ['E5', 1], ['G5', 3], null, null, ['E5', 1],
    ['A5', 2], null, ['G5', 1], ['E5', 1], ['F5', 2], null, ['E5', 1], ['D5', 1],
    ['E5', 1], ['G5', 1], ['A5', 1], ['G5', 1], ['E5', 2], null, ['D5', 2], null,
    ['C5', 1], ['E5', 1], ['G5', 2], null, ['A5', 1], ['G5', 1], ['E5', 2], null,
    ['F5', 1], ['A5', 1], ['G5', 1], ['E5', 1], ['D5', 2], null, ['E5', 2], null,
    ['G5', 2], null, ['A5', 1], ['C6', 1], ['B5', 1], ['A5', 1], ['G5', 1], ['E5', 1],
    ['D5', 1], ['E5', 1], ['G5', 1], ['E5', 1], ['C5', 4], null, null, null,
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      lp.Q.value = 0.7;
      master = ctx.createGain();
      master.gain.value = 0.24;
      lp.connect(master);
      master.connect(ctx.destination);
      dest = lp;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  // Melodi celesta / piano pastel bersustain (legato, tidak tajam)
  function playLead(freq, at, dur) {
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    const g2 = ctx.createGain();
    o1.type = 'sine'; o1.frequency.setValueAtTime(freq, at);
    o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, at);
    g2.gain.setValueAtTime(0.09, at);
    g2.gain.exponentialRampToValueAtTime(0.001, at + dur * 0.7);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.24, at + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur + 0.45);
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
    o1.start(at); o2.start(at);
    o1.stop(at + dur + 0.5); o2.stop(at + dur + 0.5);
  }

  // Arpeggio lembut yang terus mengalir di latar
  function playArp(freq, at) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, at);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.075, at + 0.035);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.85);
    o.connect(g); g.connect(dest);
    o.start(at); o.stop(at + 0.9);
  }

  // Pad akor hangat & bass lembut yang overlap halus (tidak pernah hening)
  function playPad(chord, at, dur) {
    const all = [chord.bass, ...chord.pad];
    all.forEach((name, idx) => {
      const freq = N[name];
      if (!freq) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = idx === 0 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(freq, at);
      const peak = idx === 0 ? 0.11 : 0.042;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(peak, at + 0.35);
      g.gain.setValueAtTime(peak * 0.85, at + dur - 0.35);
      g.gain.exponentialRampToValueAtTime(0.0008, at + dur + 0.45);
      o.connect(g); g.connect(dest);
      o.start(at); o.stop(at + dur + 0.5);
    });
  }

  function scheduleStep(s, at) {
    const barIdx = Math.floor((s % 32) / 8);
    const beatInBar = s % 8;
    const ch = PROG[barIdx];

    if (beatInBar === 0) playPad(ch, at, STEP_SEC * 8);

    const arpNote = ch.arp[beatInBar];
    if (arpNote && N[arpNote]) playArp(N[arpNote], at);

    const mel = MELODY[s % MELODY.length];
    if (mel && N[mel[0]]) playLead(N[mel[0]], at, STEP_SEC * mel[1]);
  }

  function scheduler() {
    if (!playing || !ctx) return;
    // Jadwalkan 0.6 detik ke depan di hardware audio clock agar 100% anti-jeda saat pindah tampilan/scroll
    while (nextTime < ctx.currentTime + 0.6) {
      scheduleStep(step, nextTime);
      nextTime += STEP_SEC;
      step = (step + 1) % MELODY.length;
      sessionStorage.setItem('tuneup_bgm_step', String(step));
    }
    rafTimer = setTimeout(scheduler, 100);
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
    try { localStorage.setItem('tuneup_bgm_muted', '0'); } catch (_) {}
    sessionStorage.setItem('tuneup_bgm_playing', '1');
    nextTime = ctx.currentTime + 0.05;
    scheduler();
    updateBtn();
  }

  function stopBgm() {
    playing = false;
    userMuted = true;
    try { localStorage.setItem('tuneup_bgm_muted', '1'); } catch (_) {}
    sessionStorage.setItem('tuneup_bgm_playing', '0');
    if (rafTimer) { clearTimeout(rafTimer); rafTimer = null; }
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

  function bindGate(gate) {
    const go = gate.querySelector('#bgmGateGo');
    if (!go || go.dataset.bound) return;
    go.dataset.bound = '1';
    go.addEventListener('click', () => {
      try { localStorage.setItem('tuneup_entered', '1'); } catch (_) {}
      startBgm();
      document.body.classList.remove('gate-open');
      gate.classList.add('hide');
      setTimeout(() => gate.remove(), 380);
    });
  }

  function showWelcomeGate() {
    let gate = document.getElementById('bgmGate');
    if (!gate) {
      gate = document.createElement('div');
      gate.id = 'bgmGate';
      gate.className = 'bgm-gate';
      gate.innerHTML = `
        <div class="bgm-gate-card">
          <img src="logo-nav.png" alt="Tune Up" class="bgm-gate-logo">
          <p class="bgm-gate-sub">Different voices, different stories, one rhythm.</p>
          <button type="button" class="bgm-gate-go" id="bgmGateGo">🎵 Lihat Website Tune Up</button>
        </div>`;
      document.body.appendChild(gate);
    }
    document.body.classList.add('gate-open');
    bindGate(gate);
  }

  function init() {
    mountBtn();
    let hasEntered = false;
    try { hasEntered = localStorage.getItem('tuneup_entered') === '1'; } catch (_) {}

    if (!hasEntered) {
      // Pengunjung baru (atau setelah hapus data/sampah browser): tampilkan layar "Lihat Website Tune Up"
      showWelcomeGate();
    } else {
      // Sudah pernah masuk: langsung tampilkan website tanpa kembali ke layar pembuka saat reload / buka ulang
      document.body.classList.remove('gate-open');
      document.getElementById('bgmGate')?.remove();
      if (!userMuted) {
        const resumeOnGesture = () => {
          if (!playing && !userMuted) startBgm();
          ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => window.removeEventListener(ev, resumeOnGesture, true));
        };
        try {
          ensureCtx();
          if (ctx && ctx.state === 'running') startBgm();
          else ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => window.addEventListener(ev, resumeOnGesture, true));
        } catch (_) {
          ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => window.addEventListener(ev, resumeOnGesture, true));
        }
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
