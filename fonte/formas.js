// Cada forma devolve posições e cores para N partículas. Nada aqui depende do three.js.
const PI = Math.PI, TAU = PI * 2;
let semente = 7;
const R = () => { semente |= 0; semente = semente + 0x6D2B79F5 | 0; let t = Math.imul(semente ^ semente >>> 15, 1 | semente); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * R();
const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const mistura = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const escala = (c, k) => c.map(v => v * k);
const VERDE = hex(0x3fe08e), ROSA = hex(0xff6fb5), LILAS = hex(0xa98bff), BRANCO = hex(0xf3ecff), CIANO = hex(0x4fd6ff),
  SOL = hex(0xffc46b), LARANJA = hex(0xff8a3c), VERMELHO = hex(0xff4d5e);
const esfera = (r = 1) => { const u = rr(-1, 1), a = R() * TAU, s = Math.sqrt(1 - u * u); return [r * s * Math.cos(a), r * u, r * s * Math.sin(a)]; };
const gira = ([x, y, z], ax, az = 0) => { let c = Math.cos(ax), s = Math.sin(ax); [y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(az); s = Math.sin(az); return [x * c - y * s, x * s + y * c, z]; };
const forma = fn => n => {
  semente = 7;
  const p = new Float32Array(n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const [q, k] = fn(i / n, i); p.set(q, i * 3); c.set(k, i * 3); }
  return { p, c };
};

const poeira = forma(() => [[rr(-9, 9), rr(-5, 5), rr(-9, -3)], escala(R() < .5 ? LILAS : VERDE, rr(.1, .35))]);

const planeta = forma(t => {
  if (t < .6) { const q = esfera(1.5), f = Math.sin(q[1] * 5 + Math.sin(q[0] * 2.2) * .9 + q[2]); return [gira(q, 0, .35), escala(mistura(hex(0x14694a), VERDE, f * .5 + .5), q[0] < -.2 ? 1 : .55)]; }
  if (t < .97) { const a = R() * TAU, dentro = R() < .55, r = dentro ? rr(2.0, 2.45) : rr(2.6, 3.05); return [gira([r * Math.cos(a), rr(-.015, .015), r * Math.sin(a)], .32, .35), escala(dentro ? ROSA : LILAS, rr(.5, 1))]; }
  const q = esfera(.26); return [[q[0] + 2.35, q[1] + 1.75, q[2]], BRANCO];
});

export const CORES_JOIAS = [0xa45cff, 0x3d8bff, 0xff4356, 0xff9838, 0x35e07f, 0xffdb4d];
export const joias = sel => forma((t, i) => {
  const g = i % 6, a = PI / 2 - g * TAU / 6, k = sel === g ? 1.45 : 1;
  const ang = Math.floor(R() * 6) * TAU / 6, b = ang + TAU / 6, topo = R() < .5 ? .78 : -.78;
  let u = R(), v = R();
  if (u + v > 1) { u = 1 - u; v = 1 - v; }
  if (R() < .5) { if (R() < .5) v = 0; else v = 1 - u; }
  const w = 1 - u - v, r = .46;
  const q = [(u * Math.cos(ang) + v * Math.cos(b)) * r * k, w * topo * k, (u * Math.sin(ang) + v * Math.sin(b)) * r * k];
  const luz = (topo > 0 ? 1 : .6) * (.55 + .45 * Math.cos(ang - 2)) + .15;
  return [[q[0] + Math.cos(a) * 1.85, q[1] + Math.sin(a) * 1.75, q[2]], escala(hex(CORES_JOIAS[g]), luz * (sel == null ? 1 : sel === g ? 1.5 : .4))];
});

// baleia-jubarte: cabeça em -x, cauda em +x
const raio = u => u < .3 ? .66 * Math.pow(Math.sin(Math.min(1, (u + .015) / .315) * PI / 2), .62) : .61 * Math.pow(Math.cos((u - .3) / .7 * PI / 2), 1.15) + .05;
const baleia = forma(t => {
  if (t < .60) {
    const u = Math.pow(R(), .85), a = R() * TAU, r = raio(u), s = Math.sin(a);
    const q = [-2.5 + u * 4.5, s * r * (s < 0 ? .92 : .8) + u * u * .35, Math.cos(a) * r * .95];
    let cor = mistura(hex(0x123d8a), CIANO, Math.max(0, s) * .65 + .12);
    if (s < -.25 && u < .55) cor = Math.sin(a * 46) > 0 ? BRANCO : hex(0x2b5fa8);
    return [q, cor];
  }
  if (t < .72) { const s = R() < .5 ? -1 : 1, w = Math.pow(R(), .8), corda = .62 * (1 - w * .82); return [[1.95 + w * .62 + (R() - .25) * corda, .38 + w * .28 + rr(-.015, .015), s * w * 1.25], mistura(CIANO, BRANCO, w * .6)]; }
  if (t < .83) { const s = R() < .5 ? -1 : 1, w = R(), corda = .38 * (1 - w * .65); return [[-1.05 + w * .95 + (R() - .5) * corda, -.32 - w * .95, s * (.5 + w * .75)], mistura(CIANO, BRANCO, w)]; }
  if (t < .85) { const w = R(); return [[.75 + w * .45, .55 + (1 - w) * .22 * R(), rr(-.03, .03)], CIANO]; }
  if (t < .856) { const s = R() < .5 ? -1 : 1; return [[-1.72 + rr(-.03, .03), -.06 + rr(-.03, .03), s * .56], SOL]; }
  if (t < .93) { const x = rr(-3.4, 3.4), z = rr(-2, 2); return [[x, 2.15 + Math.sin(x * 2 + z) * .08, z], escala(CIANO, rr(.3, .9))]; }
  return [[rr(-3.2, 3.2), rr(-2.6, 2), rr(-1.8, 1.8)], escala(R() < .2 ? ROSA : CIANO, rr(.15, .6))];
});

// dupla hélice com uma linha de batimento passando por dentro
const HELICE = hex(0x35d6c0);
const batida = x => { const k = ((x % 1.7) + 1.7) % 1.7; return k < .14 ? -k * 1.6 : k < .28 ? -.22 + (k - .14) * 9 : k < .44 ? 1.04 - (k - .28) * 9 : k < .54 ? -.4 + (k - .44) * 4 : 0; };
const helice = forma(t => {
  if (t < .6) { const y = rr(-2.3, 2.3), s = R() < .5 ? 0 : 1, a = y * 2.1 + s * PI * .86, q = esfera(.085 * Math.cbrt(R())); return [[Math.cos(a) * 1.05 + q[0], y + q[1], Math.sin(a) * 1.05 + q[2]], s ? mistura(ROSA, LILAS, (y + 2.3) / 9) : HELICE]; }
  if (t < .82) { const k = Math.floor(R() * 19), y = -2.25 + k * .25, a = y * 2.1, b = a + PI * .86, u = R(); return [[(Math.cos(a) * (1 - u) + Math.cos(b) * u) * 1.05, y + rr(-.018, .018), (Math.sin(a) * (1 - u) + Math.sin(b) * u) * 1.05], escala(u < .5 ? HELICE : ROSA, .7)]; }
  if (t < .95) { const x = rr(-2.9, 2.9); return [[x, batida(x + .85) * .8 + rr(-.02, .02), rr(-.02, .02)], BRANCO]; }
  return [[rr(-2.6, 2.6), rr(-2.5, 2.5), rr(-1.4, 1.4)], escala(HELICE, rr(.15, .5))];
});

const estacao = forma(t => {
  if (t < .82) {
    let q = esfera(1.8);
    for (let k = 0; k < 6 && Math.abs(q[1]) < .07; k++) q = esfera(1.8);
    const d = [-.52, .55, .65], dot = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / 1.8;
    if (dot > .93) { const f = (dot - .93) / .07; return [q.map((v, i) => v - d[i] * .42 * Math.sqrt(f)), f > .93 ? VERDE : escala(LILAS, .35 + (1 - f) * .9)]; }
    const placa = (Math.floor(q[1] * 7) + Math.floor(Math.atan2(q[2], q[0]) * 5)) & 1;
    return [q, R() < .035 ? VERMELHO : escala(BRANCO, placa ? .62 : .28)];
  }
  if (t < .86) { const a = R() * TAU; return [[1.8 * Math.cos(a), R() < .5 ? .075 : -.075, 1.8 * Math.sin(a)], VERDE]; }
  const k = Math.floor(R() * 3), a = R() * TAU, r = 2.2 + k * .3;
  return [gira([r * Math.cos(a), 0, r * Math.sin(a)], .45 + k * .1, -.25), escala(k === 1 ? VERMELHO : VERDE, Math.sin(a * 3 + k) > 0 ? .8 : .15)];
});

const naEstrela = (x, y, r) => {
  const passo = TAU / 5, a = ((Math.atan2(x, y) % passo) + passo) % passo, f = Math.min(a, passo - a), ri = r * .4;
  const bx = ri * Math.cos(passo / 2), by = ri * Math.sin(passo / 2);
  return Math.hypot(x, y) < (r * by) / (by * Math.cos(f) + (r - bx) * Math.sin(f));
};
const escudo = forma(t => {
  const r = Math.sqrt(R()) * 2.15, a = R() * TAU, x = r * Math.cos(a), y = r * Math.sin(a), z = .55 * (1 - r * r / 4.6);
  if (t > .9) { const k = [2.15, 1.75, 1.35, .95][Math.floor(R() * 4)]; return [[k * Math.cos(a), k * Math.sin(a), .55 * (1 - k * k / 4.6) + .02], BRANCO]; }
  const cor = r > 1.75 ? VERDE : r > 1.35 ? escala(BRANCO, .7) : r > .95 ? ROSA : naEstrela(x, y, .88) ? BRANCO : hex(0x3a249a);
  return [[x, y, z], escala(cor, .5 + .5 * Math.abs(Math.cos(a - .8)))];
});

// continentes aproximados por elipses: latitude, longitude, meia altura, meia largura
const TERRA = [[50, -100, 18, 32], [63, -110, 10, 42], [38, -98, 12, 22], [20, -101, 8, 8], [72, -40, 10, 16], [-5, -60, 14, 18], [-22, -56, 14, 12], [-40, -67, 14, 5], [12, 15, 17, 30], [8, 38, 10, 10], [-12, 25, 18, 13], [-28, 24, 7, 8], [50, 15, 11, 22], [63, 22, 8, 14], [60, 75, 14, 55], [62, 130, 10, 40], [40, 90, 14, 35], [25, 45, 10, 12], [20, 78, 12, 9], [30, 110, 12, 12], [15, 103, 10, 6], [0, 112, 5, 14], [-25, 134, 11, 19], [37, 138, 6, 3], [-19, 47, 7, 3], [54, -3, 5, 3], [-85, 0, 14, 180]];
const geo = (la, lo, r) => { la *= PI / 180; lo *= PI / 180; return [r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)]; };
const FOCOS = [[-23, -47], [40, -74], [55, 37], [51, 0], [35, 139], [1, 103], [-26, 28], [37, -122], [28, 77]];
const LINHAS = [[0, 1], [0, 3], [1, 2], [3, 4], [5, 6], [0, 6], [7, 4], [2, 8], [8, 5], [7, 1]];
const globo = forma(t => {
  if (t < .66) for (let k = 0; k < 40; k++) { const la = Math.asin(rr(-1, 1)) * 180 / PI, lo = rr(-180, 180); if (TERRA.some(([a, b, c, d]) => ((la - a) / c) ** 2 + ((lo - b) / d) ** 2 < 1)) return [geo(la, lo, 1.8), mistura(hex(0x1c7f58), VERDE, R())]; }
  if (t < .78) return [R() < .5 ? geo(Math.round(rr(-5, 5)) * 15, rr(-180, 180), 1.79) : geo(rr(-90, 90), Math.round(rr(-6, 6)) * 30, 1.79), escala(LILAS, .4)];
  if (t < .84) { const f = FOCOS[Math.floor(R() * FOCOS.length)], e = Math.floor(R() * 3) * 2.5, a = R() * TAU; return [geo(f[0] + e * Math.sin(a), f[1] + e * Math.cos(a), 1.83), ROSA]; }
  const [i, j] = LINHAS[Math.floor(R() * LINHAS.length)], a = geo(...FOCOS[i], 1), b = geo(...FOCOS[j], 1), k = R();
  const m = a.map((v, x) => v + (b[x] - v) * k), l = Math.hypot(...m), d = Math.hypot(...a.map((v, x) => v - b[x])), h = 1.82 + Math.sin(k * PI) * d * .42;
  return [m.map(v => v / l * h), mistura(ROSA, SOL, k)];
});

const BOLHAS = [[-1.35, -.1, 0, .85], [-.45, .55, 0, 1.05], [.7, .4, .1, .95], [1.5, -.15, 0, .75], [.1, -.15, .2, .95]];
const nuvem = forma(t => {
  if (t < .68) for (let k = 0; k < 30; k++) {
    const b = BOLHAS[Math.floor(R() * 5)], q = esfera(b[3]), p = [q[0] + b[0], q[1] + b[1], q[2] * .85 + b[2]];
    if (p[1] < -.75) p[1] = -.75;
    if (BOLHAS.every(o => o === b || Math.hypot(p[0] - o[0], p[1] - o[1], (p[2] - o[2]) / .85) > o[3] * .98)) return [[p[0], p[1] + .35, p[2]], mistura(hex(0x5a4bb8), hex(0xcfe8ff), Math.min(1, Math.max(0, (p[1] + .8) / 2.1)))];
  }
  if (t < .86) { const x = rr(-.55, .55), y = rr(-.45, .4), fenda = Math.hypot(x, y - .03) < .13 || (Math.abs(x) < .05 && y < 0 && y > -.25); return [[x, y - .45, 1.35 + (R() < .5 ? .12 : -.12)], fenda ? BRANCO : escala(ROSA, .55 + .45 * R())]; }
  if (t < .92) { const a = R() * PI, r = .36 + rr(-.06, .06); return [[r * Math.cos(a), r * Math.sin(a) * 1.25 - .05, 1.35 + rr(-.06, .06)], BRANCO]; }
  const c = Math.floor(R() * 7); return [[-1.6 + c * .53, -.6 - Math.pow(R(), .8) * 1.6, rr(-.04, .04)], escala(c % 2 ? VERDE : CIANO, R() < .5 ? .9 : .3)];
});

const digital = forma(t => {
  if (t > .93) { const a = R() * TAU; return [[2.25 * Math.cos(a), 2.25 * Math.sin(a), 0], escala(VERDE, .8)]; }
  for (let k = 0; k < 30; k++) {
    const n = 1 + Math.floor(Math.sqrt(R()) * 14), a = R() * TAU, r = n * .135, s = Math.sin(a);
    const x = r * Math.cos(a) * .82 + Math.sin(n * .9) * .03, y = r * s + .02 + Math.sin(a * 3 + n * .7) * .05;
    if (Math.sin(a * 5 + n * 2.4) > .93) continue;
    return [[x + rr(-.018, .018), y + rr(-.018, .018), .5 * (1 - (x * x + y * y) / 4)], mistura(LILAS, ROSA, (y + 2) / 4)];
  }
  return [[0, 0, .5], ROSA];
});

const caixa = (cx, cy, cz, l) => { const e = Math.floor(R() * 3), s = () => (R() < .5 ? -l : l) / 2, q = [s(), s(), s()]; q[e] = rr(-l / 2, l / 2); if (R() < .45) q[(e + 1) % 3] = rr(-l / 2, l / 2); return [q[0] + cx, q[1] + cy, q[2] + cz]; };
const engrenagem = (cx, cy, r, n, cor, fase) => {
  const m = R(), a = m < .8 ? R() * TAU : Math.floor(R() * 5) * TAU / 5 + rr(-.1, .1), d = Math.max(-1, Math.min(1, Math.sin(a * n + fase) * 3)), borda = r + d * r * .1;
  const q = m < .45 ? borda : m < .6 ? r * .25 : m < .8 ? r * rr(.72, .9) : r * rr(.25, .75);
  return [[cx + q * Math.cos(a), cy + q * Math.sin(a), m < .45 ? rr(-.16, .16) : R() < .5 ? .16 : -.16], escala(cor, m < .45 ? 1 : .6)];
};
const PILHA = [[-.95, -1.55, .3, .82, ROSA], [.02, -1.55, .3, .82, SOL], [1.0, -1.55, .3, .82, LILAS], [-.46, -.7, .45, .78, SOL]];
const fabrica = forma(t => {
  if (t < .42) return engrenagem(-.55, .85, 1.3, 14, VERDE, 0);
  if (t < .62) return engrenagem(1.35, 1.35, .72, 8, LILAS, 1.2);
  if (t < .92) { const k = PILHA[Math.floor(R() * 4)]; return [caixa(k[0], k[1], k[2] + .5, k[3]), k[4]]; }
  return [[rr(-2.2, 2.2), -2.02, rr(-.2, 1.4)], escala(VERDE, .7)];
});

// esteira em volta, vista de cima: caixas andando, leitor na entrada e uma rampa de cada cor
const AZUL = hex(0x4f8dff), LIMAO = hex(0xc3ec5a), PAPELAO = hex(0xd9a05b), CORREDOR = [AZUL, LILAS, hex(0x35d6c0), ROSA];
const pista = s => { // s de 0 a 1 dá a volta inteira
  const reta = 2.7, r = .66, curva = PI * r, d = (s % 1) * 2 * (reta + curva);
  if (d < reta) return [d - reta / 2, -r, 0];
  if (d < reta + curva) { const a = (d - reta) / r - PI / 2; return [reta / 2 + r * Math.cos(a), r * Math.sin(a), a + PI / 2]; }
  if (d < 2 * reta + curva) return [reta / 2 - (d - reta - curva), r, PI];
  const a = (d - 2 * reta - curva) / r + PI / 2; return [-reta / 2 + r * Math.cos(a), r * Math.sin(a), a + PI / 2];
};
const cubo = (l, a, f) => { // mais pontos nas quinas, para a caixa se ler de longe
  const lim = [l / 2, a / 2, f / 2], q = lim.map(v => rr(-v, v)), e = Math.floor(R() * 3);
  q[e] = R() < .5 ? -lim[e] : lim[e];
  if (R() < .65) { const o = (e + 1 + Math.floor(R() * 2)) % 3; q[o] = R() < .5 ? -lim[o] : lim[o]; }
  return q;
};
const esteira = forma(t => {
  const [q, cor] = (() => {
    if (t < .3) { // lona com taliscas
      const s = R(), [x, z, a] = pista(s), borda = R() < .45, w = borda ? (R() < .5 ? -.24 : .24) : rr(-.22, .22);
      const talisca = !borda && (s * 46) % 1 < .16;
      return [[x + Math.sin(a) * w, borda ? rr(-.05, .03) : 0, z - Math.cos(a) * w], borda ? escala(BRANCO, .75) : escala(LILAS, talisca ? .8 : .22)];
    }
    if (t < .56) { // caixas, com a tampa na cor da rampa
      const i = Math.floor(R() * 10), [x, z, a] = pista(i / 10 + .035), b = cubo(.32, .24, .32), c = Math.cos(a), s = Math.sin(a);
      return [[x + b[0] * c - b[2] * s, b[1] + .14, z + b[0] * s + b[2] * c], b[1] > .11 ? CORREDOR[i % 4] : PAPELAO];
    }
    if (t < .64) { // leitor
      const u = R() * 1.5, x = -1.12, y = u < .5 ? u * 1.6 : u < 1 ? .8 : (u - 1) * 1.6, z = -.66 + (u < .5 ? -.36 : u < 1 ? rr(-.36, .36) : .36);
      return R() < .22 ? [[x, rr(.05, .75), -.66 + rr(-.3, .3)], VERMELHO] : [[x + rr(-.05, .05), y, z + rr(-.03, .03)], LIMAO];
    }
    const i = Math.floor(R() * 6), lado = i < 3 ? -1 : 1, x = (i % 3 - 1) * 1.02 + .18, k = CORREDOR[(i + (lado > 0 ? 1 : 0)) % 4];
    if (R() < .4) { const u = R(), b = R() < .5; return [[x + (b ? (R() < .5 ? -.2 : .2) : rr(-.2, .2)), -u * .42 + (b ? .05 : 0), lado * (.92 + u * .62)], escala(k, b ? 1 : .5)]; }
    const n = Math.floor(R() * (2 + i % 3)), b = cubo(.42, .2, .34); // pilha na ponta da rampa
    return [[x + b[0], -.46 + n * .22 + b[1], lado * 1.74 + b[2]], mistura(PAPELAO, k, b[1] > .08 ? .8 : .25)];
  })();
  return [gira(q.map(v => v * 1.03), .62), cor];
});

// moeda de um centavo inteira, sobre três servidores: dois de pé e um se despedaçando
const OURO = hex(0xffd24a), COBRE = hex(0x9a5a1c);
const servidor = (cx, l, h) => {
  const bandeja = Math.floor(R() * 3), y = -1.62 + (bandeja - 1) * h, m = R();
  if (m < .1) return { q: [cx - l * .32 + Math.floor(R() * 3) * .1, y, .36], led: true };
  const q = [rr(-l, l) / 2, rr(-h, h) * .42, rr(-.35, .35)], e = Math.floor(R() * 3), lim = [l / 2, h * .42, .35];
  q[e] = R() < .5 ? -lim[e] : lim[e]; if (m < .6) { const o = (e + 1) % 3; q[o] = R() < .5 ? -lim[o] : lim[o]; }
  return { q: [q[0] + cx, q[1] + y, q[2]] };
};
const moeda = forma(t => {
  const cy = .72, r0 = 1.42;
  if (t < .2) { const a = R() * TAU, z = rr(-.13, .13), risco = Math.sin(a * 60) > 0; return [[r0 * Math.cos(a), cy + r0 * Math.sin(a), z], risco ? OURO : COBRE]; }
  if (t < .3) { const a = R() * TAU, r = r0 * (R() < .6 ? 1 : .84) + rr(-.012, .012); return [[r * Math.cos(a), cy + r * Math.sin(a), .13], hex(0xfff0b8)]; }
  if (t < .46) { const a = R() * TAU, r = Math.sqrt(R()) * r0 * .98, x = r * Math.cos(a), y = r * Math.sin(a); return [[x, cy + y, R() < .8 ? .12 : -.12], escala(mistura(COBRE, OURO, (x + y) / 3 + .5), .5)]; }
  if (t < .62) {
    if (R() < .26) return [[rr(-.055, .055), cy + rr(-.88, .88), .2], BRANCO];
    const a = rr(.24, 1.76) * PI, r = rr(.5, .68); return [[r * Math.cos(a), cy + r * Math.sin(a), .2], BRANCO];
  }
  if (t < .96) {
    const k = Math.floor(R() * 3), { q, led } = servidor((k - 1) * 1.5, 1.15, .36);
    if (k < 2) return [q, led ? BRANCO : escala(k ? LILAS : VERDE, rr(.6, 1))];
    const f = Math.pow(R(), 2.2) * 1.5, d = esfera(f * .55);
    return [[q[0] + f * .45 + d[0], q[1] + d[1] + f * .15, q[2] + d[2]], f < .12 ? VERMELHO : mistura(VERMELHO, SOL, Math.min(1, f))];
  }
  return [[rr(-2.3, 2.3), -2.24, rr(-.6, .6)], escala(LILAS, .5)];
});

// camadas de pétalas: quantidade, raio, altura, abertura da borda
const PETALAS = [[2, .22, 1.3, 0], [3, .46, 1.28, .03], [3, .76, 1.15, .1], [4, 1.12, .95, .22], [5, 1.5, .62, .4]];
const rosa = forma(t => {
  if (t < .84) {
    const s = R(), c = s < .08 ? 0 : s < .2 ? 1 : s < .4 ? 2 : s < .66 ? 3 : 4, [n, r, h, ab] = PETALAS[c];
    const k = Math.floor(R() * n), u = rr(-1, 1), naBorda = R() < .34, v = naBorda ? 1 - R() * .02 : Math.sqrt(R());
    const a = (k / n) * TAU + c * 1.1 + u * (PI / n) * 1.3, alto = h * (1 - Math.abs(u) ** 3 * .42), rd = r * (.22 + .78 * Math.sqrt(v)) * (1 + u * .07) + ab * v ** 5;
    const q = gira([rd * Math.cos(a), alto * v - ab * .5 * v ** 6, rd * Math.sin(a)], .85);
    return [[q[0], q[1] + .35, q[2]], naBorda ? hex(0xffc2de) : escala(mistura(hex(0x7a0c45), hex(0xff5fa8), v), .6 + c * .06)];
  }
  if (t < .92) { const y = R(); return [[Math.sin(y * 2.4) * .18 + rr(-.03, .03), .1 - y * 2.4, -.5 + rr(-.03, .03)], VERDE]; }
  const s = R() < .5 ? -1 : 1, u = R(), v = rr(-1, 1) * Math.sin(u * PI) * .24;
  return [[s * u * 1.05 + .1, -1.45 + s * .2 + u * .4 + v, v * .5], Math.abs(v) < .02 ? BRANCO : escala(VERDE, .7)];
});

const portal = forma(t => {
  const a = R() * TAU;
  if (t < .72) { const e = Math.pow(R(), 3), r = 1.95 + (R() - .5) * .16 + e * .5, b = a + e * .5; return [[r * Math.cos(b), r * Math.sin(b), rr(-.12, .12)], mistura(hex(0xfff0b8), LARANJA, Math.min(1, e * 2 + R() * .5))]; }
  const r = Math.sqrt(R()) * 1.75, braco = Math.sin(a * 3 + r * 4) > 0;
  return [[r * Math.cos(a), r * Math.sin(a), -.3 - (1.75 - r) * .9], escala(braco ? LILAS : ROSA, braco ? .8 : .2)];
});

const praia = forma(t => {
  if (t < .2) { const q = esfera(.95); return [[q[0] + .55, q[1] + .95, q[2] - .6], mistura(LARANJA, SOL, (q[1] + 1) / 2)]; }
  if (t < .29) { const q = esfera(.5); return [[q[0] - 1.35, q[1] + 1.55, q[2] - .3], mistura(ROSA, hex(0xffd2e6), q[1] + .5)]; }
  if (t < .9) {
    const z = Math.pow(R(), .8) * 5 - 2.5, x = (R() + R() - 1) * 3.9, reflexo = Math.abs(x - .55) < .7 || Math.abs(x + 1.35) < .4;
    return [[x, -.75 - (z + 2.5) * .2 + Math.sin(x * 2.5 + z * 3) * .05, z], reflexo && R() < .6 ? mistura(SOL, ROSA, R()) : mistura(hex(0x1c3f7a), hex(0x35c7c0), (z + 2.5) / 5)];
  }
  const s = Math.floor(R() * 4), x = rr(-2.6, 2.6); return [[x, 1.2 + s * .33 + Math.sin(x * 2 + s) * .05, -1.6], escala(mistura(ROSA, LILAS, s / 3), .35)];
});

// giro: roda sozinha · base: ângulo inicial · mar, nado e varre: movimentos feitos no shader · fundo: cor do espaço no setor
export const FORMAS = {
  poeira: { f: poeira, fundo: 0x05060b },
  planeta: { f: planeta, giro: .1, fundo: 0x080a12 },
  joias: { f: joias(null), fundo: 0x0c0816 },
  baleia: { f: baleia, base: -.5, nado: 1, fundo: 0x031525 },
  esteira: { f: esteira, base: -.3, fundo: 0x080c12 },
  moeda: { f: moeda, base: -.3, fundo: 0x0f0b06 },
  helice: { f: helice, giro: .22, fundo: 0x04120f },
  estacao: { f: estacao, base: .1, varre: 1, fundo: 0x0d070d },
  escudo: { f: escudo, base: -.35, fundo: 0x0a0818 },
  globo: { f: globo, giro: .16, base: .8, fundo: 0x05100f },
  nuvem: { f: nuvem, base: .18, fundo: 0x0a0c1c },
  digital: { f: digital, base: .25, varre: 1, fundo: 0x0e0714 },
  fabrica: { f: fabrica, base: .4, fundo: 0x07110d },
  rosa: { f: rosa, giro: .18, fundo: 0x12060f },
  portal: { f: portal, rola: .5, base: -.3, fundo: 0x110a08 },
  praia: { f: praia, mar: 1, fundo: 0x160a1a },
};
