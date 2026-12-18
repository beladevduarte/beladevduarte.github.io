// Brilho do cursor, luz nos cartões e sons. Nada aqui é necessário para ler a página.
const raiz = document.documentElement;
const CORES = { normal: ['#3fe08e', '#ff8fc7', '#b9a4f5', '#ffffff'], kuromi: ['#ff6fb5', '#ffb3d9', '#b58cff', '#ffffff'] };

/* ---------- rastro de faíscas e halo ---------- */
export function brilho(ligado) {
  const tela = document.querySelector('#faiscas'), halo = document.querySelector('#halo'), c = tela.getContext('2d');
  let f = [], rodando = false, ux = 0, uy = 0, ant = 0, dpr = 1;
  const mede = () => { dpr = Math.min(devicePixelRatio || 1, 2); tela.width = innerWidth * dpr; tela.height = innerHeight * dpr; };
  mede(); addEventListener('resize', mede);
  const nova = (x, y, v) => {
    const a = Math.random() * 6.283, p = raiz.classList.contains('kuromi') ? CORES.kuromi : CORES.normal, k = Math.random() * v;
    f.push({ x, y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, d: .6 + Math.random() * .8, r: 3 + Math.random() * 7, g: Math.random() * 1.57, c: p[Math.floor(Math.random() * p.length)] });
    if (f.length > 140) f.shift();
  };
  const estrela = (x, y, r) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? r * .22 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); };
  function quadro(agora) {
    const dt = Math.min(.05, (agora - ant) / 1000); ant = agora;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight); c.globalCompositeOperation = 'lighter';
    f = f.filter(p => (p.t += dt) < p.d);
    for (const p of f) {
      const k = 1 - p.t / p.d; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 26 * dt;
      c.fillStyle = p.c; c.globalAlpha = k * .26; c.beginPath(); c.arc(p.x, p.y, p.r * 2.4 * k, 0, 6.283); c.fill();
      c.globalAlpha = k; c.save(); c.translate(p.x, p.y); c.rotate(p.g + p.t); estrela(0, 0, p.r * k); c.restore();
    }
    if (f.length) requestAnimationFrame(quadro); else rodando = false;
  }
  const acorda = () => { if (!rodando) { rodando = true; ant = performance.now(); requestAnimationFrame(quadro); } };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    halo.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; halo.classList.add('on');
    const cartao = e.target.closest?.('.painel,.joia,.princ>div,.livro,.ed,.grad');
    for (let el = cartao; el; el = el.parentElement?.closest('.painel,.livro')) { const b = el.getBoundingClientRect(); el.style.setProperty('--mx', `${e.clientX - b.left}px`); el.style.setProperty('--my', `${e.clientY - b.top}px`); }
    if (!ligado()) return;
    const d = Math.hypot(e.clientX - ux, e.clientY - uy);
    if (d > 9) { const n = Math.min(4, Math.ceil(d / 16)); for (let i = 1; i <= n; i++) nova(ux + (e.clientX - ux) * i / n, uy + (e.clientY - uy) * i / n, 34); ux = e.clientX; uy = e.clientY; acorda(); }
  }, { passive: true });
  raiz.addEventListener('pointerleave', () => halo.classList.remove('on'));
  const explode = (x, y, n = 18, v = 190) => { if (!ligado()) return; for (let i = 0; i < n; i++) nova(x, y, v); acorda(); };
  addEventListener('pointerdown', e => explode(e.clientX, e.clientY));
  return { explode };
}

/* ---------- sons sintetizados na hora, sem arquivo de áudio; começam desligados ---------- */
export function sons() {
  let ctx = null, saida = null, on = false;
  const tom = (de, ate, dur, { tipo = 'sine', vol = .16, em = 0, vib = 0 } = {}) => {
    if (!on) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + em;
    o.type = tipo; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + dur);
    if (vib) { const l = ctx.createOscillator(), q = ctx.createGain(); l.frequency.value = 5; q.gain.value = vib; l.connect(q).connect(o.frequency); l.start(t); l.stop(t + dur); }
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.08, dur * .3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(saida); o.start(t); o.stop(t + dur + .05);
  };
  const ruido = (dur, de, ate, vol = .2) => {
    if (!on) return;
    const n = ctx.sampleRate * dur, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
    s.buffer = b; f.type = 'bandpass'; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(ate, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(saida); s.start(t);
  };
  return {
    alterna() { on = !on; if (on) { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (!saida) { saida = ctx.createGain(); saida.gain.value = .7; saida.connect(ctx.destination); } ctx.resume(); tom(520, 780, .18); tom(780, 1040, .22, { em: .12 }); } return on; },
    onda: () => tom(900, 320, .7, { vol: .1 }),
    baleia: () => { tom(170, 330, 1.3, { vol: .2, vib: 7 }); tom(330, 210, 1.5, { vol: .18, em: 1.15, vib: 9 }); tom(240, 470, .9, { vol: .12, em: 2.5, vib: 12 }); },
    buraco: () => tom(150, 38, 1.8, { tipo: 'triangle', vol: .3 }),
    nova: () => { ruido(1.1, 2400, 120, .35); tom(90, 40, .9, { vol: .3 }); },
    estalo: () => { ruido(.07, 3200, 1800, .6); setTimeout(() => ruido(1.6, 1500, 300, .14), 160); },
    salto: () => ruido(1.1, 220, 2600, .16),
    sabre: () => { tom(70, 128, .5, { tipo: 'sawtooth', vol: .07 }); tom(72, 131, .5, { tipo: 'sawtooth', vol: .07 }); },
    estrela: () => [660, 880, 1320].forEach((n, i) => tom(n, n * 1.01, .22, { em: i * .08, vol: .12 })),
    joia: n => tom([392, 440, 523, 587, 659, 784][n], [392, 440, 523, 587, 659, 784][n], .5, { vol: .1 }),
    robo: () => [700, 1100, 850].forEach((n, i) => tom(n, n * 1.3, .09, { em: i * .1, tipo: 'square', vol: .035 })),
  };
}
