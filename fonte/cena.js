import { WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, ShaderMaterial, Points, LineSegments, Group, AdditiveBlending, Color, Vector2, Vector3 } from 'three';
import { FORMAS, joias } from './formas.js';
import { brilho, sons } from './magia.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const raiz = document.documentElement, lerp = (a, b, t) => a + (b - a) * t, lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
const guarda = {
  ler: k => { try { return localStorage.getItem(k); } catch { return null; } },
  por: (k, v) => { try { localStorage.setItem(k, v); } catch { /* navegador sem armazenamento */ } },
};
raiz.classList.add('js');

/* ---------- movimento: respeita o sistema, mas quem visita pode ligar ---------- */
let mov = guarda.ler('mov') ? guarda.ler('mov') === '1' : !matchMedia('(prefers-reduced-motion: reduce)').matches;
const bMov = $('#mov');
const pintaMov = () => { raiz.classList.toggle('parado', !mov); bMov.setAttribute('aria-pressed', mov); $('span', bMov).textContent = mov ? 'Movimento ligado' : 'Ligar movimento'; };
bMov.onclick = () => { mov = !mov; guarda.por('mov', mov ? '1' : '0'); pintaMov(); fala(mov ? 'Motores ligados.' : 'Motores em repouso.'); };

const som = sons(), luz = brilho(() => mov), bSom = $('#som');
bSom.onclick = () => { const on = som.alterna(); bSom.setAttribute('aria-pressed', on); fala(on ? 'Som ligado. Clique na baleia.' : 'Silêncio no espaço.'); };

/* ---------- unidade K ---------- */
const kr = $('#kr'), balao = $('#balao');
let tFala;
function fala(txt, ms = 5200) { balao.textContent = txt; balao.classList.add('on'); clearTimeout(tFala); tFala = setTimeout(() => balao.classList.remove('on'), ms); }
const extras = ['Segure o clique no espaço vazio. Depois solte.', 'Estrela cadente? Clique nela. Cinco abrem um segredo.', 'Ligue o som lá em cima e clique na baleia.', 'Arraste a figura para girar.', 'Dizem que digitar o nome de uma certa coelhinha punk muda tudo por aqui.', 'O sabre ao lado mostra quanto da viagem já foi.', 'Clique no cabo do sabre. Confie.', 'Bip bop. Tradução: contrate a Isabela.'];
let iExtra = 0;
$('#kr-b').onclick = () => { kr.classList.remove('pula'); void kr.offsetWidth; kr.classList.add('pula'); som.robo(); fala(extras[iExtra++ % extras.length]); };

/* ---------- sabre de progresso ---------- */
const CORES = ['#3fe08e', '#ff6fb5', '#a98bff'];
let iCor = +guarda.ler('sabre') || 0;
const pintaSabre = () => raiz.style.setProperty('--sabre', CORES[iCor % 3]);
$('#cabo').onclick = () => { iCor = (iCor + 1) % 3; guarda.por('sabre', iCor); pintaSabre(); som.sabre(); };

/* ---------- cena ---------- */
const setores = $$('[data-forma]');
let gl = null;
try { gl = cria(); raiz.classList.add('gl'); } catch { $('#espaco').remove(); }

function cria() {
  const r = new WebGLRenderer({ canvas: $('#espaco'), antialias: false, powerPreference: 'high-performance' });
  const cena = new Scene(), cam = new PerspectiveCamera(45, 1, .1, 120);
  cam.position.z = 8;
  const movel = Math.min(innerWidth, innerHeight) < 700, N = movel ? 9000 : 20000;
  const u = { uT: { value: 0 }, uMix: { value: 0 }, uPx: { value: 1 }, uMouse: { value: new Vector2(99, 99) }, uOnda: { value: new Vector3(0, 0, 9) }, uPo: { value: 0 }, uNado: { value: 0 }, uMar: { value: 0 }, uVarre: { value: 0 }, uBuraco: { value: 0 }, uForca: { value: 1 }, uKuromi: { value: 0 } };

  const g = new BufferGeometry(), atr = k => { const a = new BufferAttribute(new Float32Array(N * 3), 3); g.setAttribute(k, a); return a; };
  const pA = atr('position'), pB = atr('pb'), cA = atr('ca'), cB = atr('cb');
  g.setAttribute('rnd', new BufferAttribute(new Float32Array(N * 3).map(() => Math.random()), 3));
  const mat = new ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `
attribute vec3 pb, ca, cb, rnd; varying vec3 vC; varying float vA;
uniform float uT, uMix, uPx, uPo, uNado, uMar, uVarre, uBuraco, uForca, uKuromi; uniform vec2 uMouse; uniform vec3 uOnda;
void main() {
  // troca de forma: cada partícula parte num momento diferente e faz uma curva no caminho
  float m = smoothstep(rnd.x * .45, rnd.x * .45 + .55, uMix), meio = sin(m * 3.14159);
  vec3 p = mix(position, pb, m);
  p += vec3(sin(p.y * 2. + rnd.y * 6.), cos(p.x * 2. + rnd.z * 6.), sin(p.x + p.y + rnd.x * 6.)) * meio * .85;
  p.y += sin(p.x * 1.25 - uT * 1.7) * .17 * smoothstep(-2.4, 2.4, p.x) * uNado * step(p.y, 2.);
  p.y += (sin(p.x * 1.6 + uT * 1.3) + sin(p.z * 2.2 - uT)) * .07 * uMar * step(p.y, -.6);
  p += normalize(rnd - .5 + vec3(.35, .12, 0.)) * uPo * (1.5 + rnd.y * 5.);
  p += (rnd - .5) * .02;
  vec4 w = modelMatrix * vec4(p, 1.);
  // cursor empurra, clique solta uma onda, segurar abre um buraco negro
  vec2 d = w.xy - uMouse; float l = length(d);
  w.xy += normalize(d + 1e-4) * exp(-l * l * 2.6) * .55 * (1. - clamp(uBuraco, 0., 1.));
  float puxa = uBuraco * exp(-l * .16) * (.72 + rnd.y * .25), ang = uBuraco * (2.2 + rnd.x) / (l * .5 + .45) + uT * .9 * max(uBuraco, 0.) * (.5 + rnd.z);
  vec2 h = d * (1. - puxa) + normalize(d + 1e-4) * .34 * max(uBuraco, 0.);
  w.xy = mix(w.xy, uMouse + mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * h, step(.004, abs(uBuraco)));
  w.z *= 1. - .7 * clamp(uBuraco, 0., 1.);
  vec2 o = w.xy - uOnda.xy; float lo = length(o), e = (lo - uOnda.z * 3.2) * 2.2;
  float f = exp(-e * e) * max(0., 1. - uOnda.z * .55);
  w.xyz += vec3(normalize(o + 1e-4), .8) * f * .6 * uForca;
  float q = (p.y - sin(uT * .8) * 2.) * 7., v = exp(-q * q) * uVarre;
  vC = mix(ca, cb, m) * (1. + f * 1.2 + v * 1.6) + v * vec3(.1, .5, .3);
  float claro = dot(vC, vec3(.35, .45, .2));
  vC = mix(vC, mix(vec3(1., .36, .68), vec3(.66, .5, 1.), step(.55, rnd.x)) * (claro * 1.5 + .12), uKuromi);
  vC += vec3(1., .55, .25) * max(uBuraco, 0.) * exp(-l * .9) * .5;
  vA = (.55 + .45 * rnd.z) * (1. - uPo * .75) * mix(.22, 1., smoothstep(-1.6, 1.2, w.z)); // o lado de trás apaga, e a figura ganha volume
  vec4 mv = viewMatrix * w;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * (.7 + rnd.y * .9) * (1. + v * .6) / -mv.z;
}`,
    fragmentShader: `varying vec3 vC; varying float vA; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vC, smoothstep(.5, .05, d) * vA); }`,
  });
  const corpo = new Group(), pts = new Points(g, mat);
  pts.frustumCulled = false; corpo.add(pts); cena.add(corpo);

  /* estrelas que viram riscos de hiperespaço conforme a velocidade da rolagem */
  const E = movel ? 500 : 1100, eg = new BufferGeometry(), ep = new Float32Array(E * 6), ef = new Float32Array(E * 2), ec = new Float32Array(E * 6);
  const tons = [[1, 1, 1], [.75, .65, 1], [1, .6, .82], [.5, 1, .78]];
  for (let i = 0; i < E; i++) {
    const a = Math.random() * 6.283, d = 2.5 + Math.random() * 26, q = [Math.cos(a) * d, Math.sin(a) * d * .75, -Math.random() * 90], c = tons[Math.random() < .6 ? 0 : 1 + Math.floor(Math.random() * 3)];
    ep.set([...q, ...q], i * 6); ef.set([0, 1], i * 2); ec.set([...c, ...c], i * 6);
  }
  eg.setAttribute('position', new BufferAttribute(ep, 3)); eg.setAttribute('fim', new BufferAttribute(ef, 1)); eg.setAttribute('cor', new BufferAttribute(ec, 3));
  const eu = { uZ: { value: 0 }, uR: { value: .1 } };
  const estrelas = new LineSegments(eg, new ShaderMaterial({
    uniforms: eu, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: `attribute float fim; attribute vec3 cor; uniform float uZ, uR; varying vec3 vC; varying float vA;
void main() { vec3 p = position; p.z = mod(p.z + uZ, 90.) - 84.; float b = smoothstep(-84., -50., p.z); p.z -= fim * uR; vC = cor; vA = b * (1. - fim * .85); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec3 vC; varying float vA; void main() { gl_FragColor = vec4(vC, vA * .8); }`,
  }));
  estrelas.frustumCulled = false; cena.add(estrelas);

  const cache = {}, pega = k => cache[k] ||= FORMAS[k].f(N);
  let par = '', dobra = 0, zE = 0, velS = 0, yAnt = scrollY, giro = 0, girV = 0, incl = 0, onda = 9, po = 0, poAlvo = 0, t = 0, ant = performance.now(), L = 1, A = 1, arrasta = false, bur = 0, burV = 0, burAlvo = 0, kuromi = 0, lento = 0, quadros = 0, teto = 1.75;
  const mouse = { x: 99, y: 99, nx: 0, ny: 0 }, corF = new Color(), corB = new Color();

  const tamanho = () => {
    const w = innerWidth, h = innerHeight;
    if (w === L && (h === A || (movel && Math.abs(h - A) < 120))) return; // barra do navegador no celular não redimensiona
    L = w; A = h;
    const dpr = Math.min(devicePixelRatio || 1, teto);
    r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); u.uPx.value = h * dpr * (movel ? .034 : .03);
  };
  const ALT = 2 * 8 * Math.tan(Math.PI / 8);
  const mundo = (x, y) => [(x / L * 2 - 1) * ALT / 2 * L / A, -(y / A * 2 - 1) * ALT / 2];
  const carrega = (a, b) => {
    const k = a + '>' + b; if (k === par) return; par = k;
    const x = pega(a), y = pega(b);
    pA.array.set(x.p); cA.array.set(x.c); pB.array.set(y.p); cB.array.set(y.c);
    pA.needsUpdate = pB.needsUpdate = cA.needsUpdate = cB.needsUpdate = true;
  };
  const lugar = el => {
    const W = ALT * L / A, lado = el.dataset.lado;
    if (lado === 'fora') return { x: 0, y: 0, s: 1 };
    if (L < 900) return { x: 0, y: ALT * .23, s: Math.min(.62, W / 5.6) };
    return { x: lado === 'e' ? -W * .25 : W * .25, y: el.id === 'inicio' ? 0 : .3, s: Math.min(1.04, W * .46 / 5.5) };
  };
  const angulo = f => (f.base || 0) + (f.giro ? t * f.giro : Math.sin(t * .35) * .16);

  function quadro(agora) {
    requestAnimationFrame(quadro);
    // máquina lenta: baixa a resolução da cena em vez de deixar a rolagem travar
    const real = agora - ant; if (real < 250) { lento += real; if (++quadros === 70) { if (lento / 70 > 27 && teto > .75) { teto = teto > 1 ? 1 : .75; L = 0; } lento = quadros = 0; } }
    const dt = Math.min(.05, real / 1000); ant = agora; tamanho();
    if (mov) t += dt;
    const y = scrollY, v = (y - yAnt) / Math.max(dt, .008) / A; yAnt = y; velS = lerp(velS, v, .12);

    // entre quais setores a tela está, e quanto falta para o próximo
    const meio = A * .5, topos = setores.map(s => s.getBoundingClientRect().top);
    let i = 0; topos.forEach((p, k) => { if (p < meio) i = k; });
    const j = Math.min(i + 1, setores.length - 1), m = j === i ? 0 : 1 - lim((topos[j] - meio) / (A * .45));
    const a = setores[i], b = setores[j], fa = FORMAS[a.dataset.forma], fb = FORMAS[b.dataset.forma], k = suave(m), la = lugar(a), lb = lugar(b);
    carrega(a.dataset.forma, b.dataset.forma);
    u.uMix.value = m;
    corpo.position.set(lerp(la.x, lb.x, k), lerp(la.y, lb.y, k), 0);
    corpo.scale.setScalar(lerp(la.s, lb.s, k));
    u.uNado.value = lerp(fa.nado || 0, fb.nado || 0, k);
    u.uMar.value = lerp(fa.mar || 0, fb.mar || 0, k);
    u.uVarre.value = mov ? lerp(fa.varre || 0, fb.varre || 0, k) : 0;

    giro += girV; girV *= .94; if (!arrasta) giro *= .985;
    incl = lerp(incl, mov ? mouse.ny * .12 : 0, .05);
    corpo.rotation.set(incl, lerp(angulo(fa), angulo(fb), k) + giro + (mov ? mouse.nx * .16 : 0), lerp(fa.rola ? t * fa.rola : 0, fb.rola ? t * fb.rola : 0, k));

    u.uT.value = t; u.uMouse.value.set(mouse.x, mouse.y);
    onda += dt; u.uOnda.value.z = onda;
    // mola: ao soltar, passa do ponto e explode antes de voltar ao lugar
    burV += ((burAlvo - bur) * (burAlvo ? 9 : 60) - burV * (burAlvo ? 5 : 5.5)) * dt; bur = Math.max(-.9, bur + burV * dt); if (!burAlvo && Math.abs(bur) + Math.abs(burV) < .004) bur = burV = 0; u.uBuraco.value = bur;
    kuromi = lerp(kuromi, raiz.classList.contains('kuromi') ? 1 : 0, .05); u.uKuromi.value = kuromi;
    po = lerp(po, poAlvo, .04); u.uPo.value = po;
    dobra = Math.max(0, dobra - dt * .9);
    const risco = mov ? Math.min(26, Math.abs(velS) * 2.2) + suave(dobra) * 34 : 0;
    zE += mov ? dt * (1.2 + Math.min(40, Math.abs(velS) * 5) + dobra * 70) : 0;
    eu.uZ.value = zE; eu.uR.value = lerp(eu.uR.value, .12 + risco, .15);
    r.setClearColor(corF.set(fa.fundo).lerp(corB.set(fb.fundo), k).lerp(corB.set(0x14061a), kuromi * .85), 1);
    r.render(cena, cam);
  }

  /* cursor, arraste e clique no espaço */
  const livre = e => !e.target.closest('a,button,input,label,summary,.painel,.solido,nav,#kr,#sabre');
  let px = 0, ini = 0, tSeg = 0, segurou = false;
  const solta = () => { clearTimeout(tSeg); arrasta = false; raiz.classList.remove('arrasta'); if (burAlvo) { burAlvo = 0; segurou = true; som.nova(); luz.explode(ini, iniY, 60, 420); } };
  let iniY = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    [mouse.x, mouse.y] = mundo(e.clientX, e.clientY); mouse.nx = e.clientX / L * 2 - 1; mouse.ny = e.clientY / A * 2 - 1;
    if (arrasta && Math.abs(e.clientX - ini) > 8) clearTimeout(tSeg);
    if (burAlvo) { ini = e.clientX; iniY = e.clientY; } else if (arrasta) { girV = (e.clientX - px) * .0045; px = e.clientX; }
  }, { passive: true });
  addEventListener('pointerdown', e => { ini = e.clientX; if (livre(e) && e.pointerType === 'mouse') { arrasta = true; segurou = false; iniY = e.clientY; px = e.clientX; raiz.classList.add('arrasta'); clearTimeout(tSeg); if (mov) tSeg = setTimeout(() => { burAlvo = 1; girV = 0; som.buraco(); }, 320); } });
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta); addEventListener('blur', solta);
  addEventListener('click', e => {
    if (!livre(e) || Math.abs(e.clientX - ini) > 6 || pegaEstrela(e.clientX, e.clientY)) return;
    const [x, y] = mundo(e.clientX, e.clientY); u.uOnda.value.set(x, y, 0); onda = 0; u.uForca.value = segurou ? 2.2 : 1;
    if (!segurou) { if (par.startsWith('baleia')) { som.baleia(); if (bSom.getAttribute('aria-pressed') === 'true') fala('Ela respondeu.'); } else som.onda(); }
  });
  raiz.addEventListener('pointerleave', () => { mouse.x = mouse.y = 99; });
  requestAnimationFrame(quadro);

  return {
    dobra: () => { if (mov) { dobra = 1; som.salto(); } },
    estalo: () => { poAlvo = 1; setTimeout(() => { poAlvo = 0; }, 1500); },
    joia: s => { cache.joias = joias(s)(N); par = ''; },
  };
}

/* ---------- joias da stack ---------- */
const cartas = $$('[data-joia]'), vistas = new Set();
let atualJoia = null;
const escolhe = c => {
  if (c === atualJoia) return; atualJoia = c;
  cartas.forEach(o => o.classList.toggle('on', o === c)); gl?.joia(+c.dataset.joia); som.joia(+c.dataset.joia);
  vistas.add(c); if (vistas.size === 6 && !$('#estalo').classList.contains('pronto')) { $('#estalo').classList.add('pronto'); fala('As seis joias reunidas. Agora pode estalar.'); }
};
cartas.forEach(c => { c.onclick = () => escolhe(c); c.onpointerenter = e => { if (e.pointerType === 'mouse') escolhe(c); }; });
$('#estalo').onclick = () => { gl?.estalo(); som.estalo(); fala('Estalou. E tudo volta, porque tem backup.'); };

/* ---------- galeria de telas ---------- */
$$('.galeria').forEach(gal => {
  const img = $('img', gal), leg = $('figcaption', gal), bs = $$('button', gal);
  bs.forEach(b => { b.onclick = () => { img.src = b.dataset.src; img.alt = leg.textContent = b.dataset.alt; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
});

$$('a[href^="#"]').forEach(a => a.addEventListener('click', () => gl?.dobra()));

/* ---------- estrelas cadentes e modo Kuromi ---------- */
const cadente = $('#cadente'), laco = $('#laco');
let pegas = 0, voo = null;
function pegaEstrela(x, y) {
  if (!voo || voo.playState !== 'running') return false;
  const b = cadente.getBoundingClientRect(); if (Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2) > 60) return false;
  voo.cancel(); voo = null; pegas++; luz.explode(x, y, 50, 360); som.estrela();
  if (pegas === 5) viraKuromi(true); else if (pegas < 5) fala(`Estrela ${pegas} de 5!`); else fala(`Mais uma! Já são ${pegas}.`);
  return true;
}
function passaEstrela() {
  setTimeout(passaEstrela, 7000 + Math.random() * 7000);
  if (!mov || document.hidden || !cadente.animate) return;
  const ida = Math.random() < .5 ? 1 : -1, x = ida > 0 ? -8 : 108, y = 14 + Math.random() * 30;
  voo = cadente.animate([{ transform: `translate(${x}vw,${y}vh) scaleX(${ida})`, opacity: 1 }, { transform: `translate(${x + ida * 116}vw,${y + 24}vh) scaleX(${ida})`, opacity: 1 }], { duration: innerWidth < 900 ? 4200 : 6000 });
}
setTimeout(passaEstrela, 5000);
function viraKuromi(on) {
  raiz.classList.toggle('kuromi', on); laco.hidden = false; laco.setAttribute('aria-pressed', on); som.estrela();
  luz.explode(innerWidth / 2, innerHeight / 2, 110, 620);
  fala(on ? 'Modo Kuromi! O universo agora é preto, rosa e lilás.' : 'De volta às cores da galáxia.');
}
laco.onclick = () => viraKuromi(!raiz.classList.contains('kuromi'));
let digitado = '';
addEventListener('keydown', e => {
  if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
  digitado = (digitado + e.key.toLowerCase()).slice(-6);
  if (digitado === 'kuromi') viraKuromi(!raiz.classList.contains('kuromi'));
  if (/for[cç]a$/.test(digitado)) { gl?.dobra(); fala('A Força é intensa em você.'); }
});

/* ---------- inclinação 3D das capas e das telas ---------- */
$$('.livro>a,.galeria').forEach(el => {
  const img = $('img', el);
  el.addEventListener('pointermove', e => { if (!mov || e.pointerType !== 'mouse' || e.target !== img) return; const b = el.getBoundingClientRect(); img.style.transform = `rotateY(${((e.clientX - b.left) / b.width - .5) * 16}deg) rotateX(${(.5 - (e.clientY - b.top) / img.offsetHeight) * 10}deg)`; });
  el.addEventListener('pointerleave', () => { img.style.transform = ''; });
});

/* ---------- efeitos ligados à rolagem ---------- */
const letreiro = $('#letreiro'), texto = $('.texto', letreiro), rota = $('#trajetoria'), trilho = $('#trilho'), nave = $('#nave');
const palcos = $$('main>section,header');
const guias = [$$('.links a'), $$('#marcos a')], falas = $$('[data-fala]'), ditas = new Set();
let pedido = false;
const topo = e => e.getBoundingClientRect();
function rola() {
  pedido = false;
  const H = innerHeight;
  raiz.style.setProperty('--p', lim(scrollY / (raiz.scrollHeight - H)));
  const b = topo(letreiro); texto.style.setProperty('--q', lim(-b.top / (b.height - H)));
  if (raiz.classList.contains('rota')) { const c = topo(rota), q = lim(-c.top / (c.height - H)); trilho.style.transform = `translateX(${-q * (trilho.scrollWidth - trilho.parentElement.clientWidth)}px)`; nave.style.left = `${q * 100}%`; }
  for (const grupo of guias) { let on = null; for (const a of grupo) if (topo($(a.getAttribute('href'))).top < H * .45) on = a; for (const a of grupo) a.classList.toggle('on', a === on); }
  const aqui = palcos.findLast(s => topo(s).top < H * .5);
  kr.classList.toggle('esq', !!aqui?.classList.contains('fig-e') && innerWidth >= 900);
  for (const s of falas) { const c = topo(s); if (c.top < H * .4 && c.bottom > H * .5 && !ditas.has(s)) { ditas.add(s); if (innerWidth >= 900) fala(s.dataset.fala); } /* no celular ela só fala quando tocam nela */ }
}
const pede = () => { if (!pedido) { pedido = true; requestAnimationFrame(rola); } };
const mede = () => { raiz.classList.toggle('rota', innerWidth >= 900 && innerHeight >= 560); if (!raiz.classList.contains('rota')) trilho.style.transform = ''; pede(); };
addEventListener('scroll', pede, { passive: true }); addEventListener('resize', mede);

const olhos = $('#olhos');
addEventListener('pointermove', e => { const b = topo(kr), dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2, d = Math.hypot(dx, dy) || 1; olhos.style.transform = `translate(${dx / d * 3.5}px,${dy / d * 2.5}px)`; }, { passive: true });

pintaMov(); pintaSabre(); mede();
if (!mov) { const h = $('#inicio'); ditas.add(h); fala('Seu sistema pediu menos animação. Para decolar de verdade, ligue o movimento lá em cima.', 9000); }
