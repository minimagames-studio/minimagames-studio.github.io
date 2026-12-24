/* MinimaGames: el lago de la portada, la consola-zorro con un Zlisko pequeño y el selector de personaje. */
(() => {
const D = document, $ = s => D.querySelector(s), R = D.body.dataset.raiz, T = JSON.parse($('#textos').textContent), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches
const img = n => { const i = new Image(); i.src = R + 'img/' + n; return i }, IH = img('heroes.png'), IM = img('mascotas.png'), IC = img('cosas.png')
const cv = (w, h) => { const c = D.createElement('canvas'); c.width = w; c.height = h; return c }
const DIR = { ab: 0, ar: 1, iz: 2, de: 3 }, POSE = { respira: 4, desliza: 5, celebra: 8, saluda: 9, choque: 11 }, ROCA = [0, 1, 2, 3, 4, 5, 6]
const heroe = (g, id, dir, pose, x, y) => g.drawImage(IH, (DIR[dir] * 12 + pose) * 32, id * 36, 32, 36, x | 0, y | 0, 32, 36)
const masc = (g, id, lado, pose, x, y) => g.drawImage(IM, pose * 32, id * 68 + lado * 34, 32, 34, x | 0, y | 0, 32, 34)
const cosa = (g, i, x, y) => g.drawImage(IC, i * 32, 0, 32, 32, x | 0, y | 0, 32, 32)
const azar = s => () => { s = Math.imul(s ^ s >>> 15, 1 | s); s ^= s + Math.imul(s ^ s >>> 7, 61 | s); return ((s ^ s >>> 14) >>> 0) / 4294967296 }
let elegido = 0
const bucle = (el, fps, f) => { let ve = false, u = 0, t0 = performance.now(); const p = t => { if (!ve) return; if (t - u >= 1000 / fps - 2) { f((t - t0) / 1000, Math.min(.1, (t - u) / 1000)); u = t } requestAnimationFrame(p) }; new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !ve) { ve = true; u = performance.now(); requestAnimationFrame(p) } else ve = v }).observe(el) }
const listo = i => i.complete && i.naturalWidth

/* ---------- portada ---------- */
const ci = $('#lago')
if (ci) {
  const g = ci.getContext('2d'); let W, H, Y, fondo, est, nieve, gente
  const monta = () => {
    const e = innerWidth < 700 ? 3 : 4; W = ci.width = Math.ceil(ci.clientWidth / e); H = ci.height = Math.ceil(ci.clientHeight / e); Y = H - 52
    fondo = cv(W, H); const b = fondo.getContext('2d'), r = azar(11), col = ['#081510', '#0a1a14', '#0c211a', '#0f2a21', '#13352a', '#194335', '#205442']
    for (let y = 0; y < Y; y++) for (let x = 0; x < W; x++) { const v = y / Y * (col.length - 1), k = v | 0; b.fillStyle = col[k + (v - k > [.2, .7, .95, .45][(x & 1) + 2 * (y & 1)] ? 1 : 0)]; b.fillRect(x, y, 1, 1) }
    est = Array.from({ length: W * Y / 420 | 0 }, () => [r() * W | 0, r() * Y * .7 | 0, r() * 6, r()])
    const mx = W * .83 | 0, my = Y * (innerWidth < 1000 ? .66 : .3) | 0; b.fillStyle = '#eafbf0'; for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) if (x * x + y * y < 118) { b.fillStyle = (x + 5) ** 2 + (y + 3) ** 2 < 9 || (x - 4) ** 2 + (y - 4) ** 2 < 6 || (x - 3) ** 2 + (y + 5) ** 2 < 3 ? '#a9e5bf' : '#eafbf0'; b.fillRect(mx + x, my + y, 1, 1) }
    const sierra = (base, alto, paso, c, luz, n) => { let h = [], q = azar(n); for (let i = 0; i <= W / paso + 2; i++) h.push(q()); for (let x = 0; x < W; x++) { const i = x / paso | 0, f = x / paso - i, a = h[i] * (1 - f) + h[i + 1] * f, pico = Math.abs(f - .5) * 2, y = base - alto * (.35 + a * .65) - (1 - pico) * alto * .35 + (q() * 2 | 0) | 0; b.fillStyle = c; b.fillRect(x, y, 1, Y - y); if (luz) { b.fillStyle = luz; b.fillRect(x, y, 1, Math.max(0, alto * .2 - pico * alto * .1 + ((x * 7) % 5)) | 0) } } }
    sierra(Y, H * .19, 46, '#1f5141', '#5fae8c', 5); sierra(Y, H * .12, 30, '#17402f', '#357a5d', 9); sierra(Y, 14, 13, '#0e281d', '', 3)
    b.fillStyle = '#d9f4ef'; b.fillRect(0, Y - 3, W, 5); b.fillStyle = '#93cfd6'; b.fillRect(0, Y + 2, W, 2)
    const hi = ['#8fcfdb', '#9ed8e2', '#aee0e9', '#bfe9f2']; for (let y = Y + 4; y < H; y++) for (let x = 0; x < W; x++) { const v = (y - Y - 4) / (H - Y - 12) * 3, k = Math.min(3, v | 0); b.fillStyle = hi[Math.min(3, k + (v - k > [.25, .75, .95, .5][(x & 1) + 2 * (y & 1)] ? 1 : 0))]; b.fillRect(x, y, 1, 1) }
    b.fillStyle = '#e4f8fb'; for (let i = 0; i < W / 16; i++) { const x = r() * W | 0, y = Y + 8 + r() * (H - Y - 18) | 0, n = 3 + r() * 8 | 0; for (let k = 0; k < n; k++) b.fillRect(x + k, y - k, 2, 1) }
    if (listo(IC)) { for (let x = -8; x < W; x += 13 + r() * 26) { const c = r() < .8 ? 7 + (r() * 3 | 0) : r() * 4 | 0; cosa(b, c, x, Y - 29 + r() * 3) } }
    nieve = Array.from({ length: W * H / 1500 | 0 }, () => [r() * W, r() * H, .3 + r() * .8, r() * 6])
    const n = Math.max(3, Math.min(7, W / 55 | 0)); gente = Array.from({ length: n }, (_, i) => ({ h: [0, 4, 1, 7, 3, 10, 6][i], m: [0, -1, 1, 2, -1, 4, 5][i], x: W * (i + .4) / n, y: Y + 9 + [16, 4, 22, 9, 19, 5, 13][i], v: 13 + i * 2.3 % 7, d: 0, s: 2 + i * 1.7 }))
  }
  const pinta = (t, dt) => {
    if (!fondo) return; g.drawImage(fondo, 0, 0)
    for (const [x, y, f, k] of est) { const a = Math.sin(t * (1 + k) + f); if (a > -.6 && g.getImageData) { g.fillStyle = a > .75 ? '#fff' : '#86cfa6'; g.fillRect(x, y, 1, 1); if (a > .9 && k > .85) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3) } } }
    for (let c = 0; c < 2; c++) for (let x = 0; x < W; x += 2) { const o = Math.sin(x * .021 + t * .22 + c * 2) * 13 + Math.sin(x * .053 - t * .17) * 6, y = Y * (.2 + c * .13) + o, l = 15 + Math.sin(x * .11 + t * .7 + c) * 8; for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(${c ? '90,214,190' : '80,226,146'},${(.2 - k * .045) * (.6 + .4 * Math.sin(x * .03 - t * .4 + c))})`; g.fillRect(x, y - k * l * .55 | 0, 2, l * .55 | 0) } }
    if (listo(IH) && listo(IM)) for (const p of [...gente].sort((a, b) => a.y - b.y)) {
      p.s -= dt; if (p.s < 0) { p.d = p.d ? 0 : 1; p.s = p.d ? 1.1 : 3 + Math.random() * 5 } p.x += p.v * (p.d ? 5 : 1) * dt; if (p.x > W + 40) { p.x = -60; p.h = Math.random() * 12 | 0 }
      const an = p.d ? POSE.desliza : (t * 7 + p.v | 0) % 4, am = p.d ? 14 + (t * 6 & 1) : (t * 9 + p.v | 0) % 6
      g.fillStyle = 'rgba(25,70,120,.25)'; g.fillRect(p.x + 9 | 0, p.y - 2, 14, 3)
      g.save(); g.globalAlpha = .22; g.translate(0, 2 * p.y - 1 | 0); g.scale(1, -1); heroe(g, p.h, 'de', an, p.x, p.y - 34); if (p.m >= 0) masc(g, p.m, 1, am, p.x - 25, p.y - 27); g.restore()
      if (p.m >= 0) masc(g, p.m, 1, am, p.x - 25, p.y - 27); heroe(g, p.h, 'de', an, p.x, p.y - 34)
      if (p.d) { g.fillStyle = '#fff'; for (let k = 0; k < 6; k++) g.fillRect(p.x + 6 - k * 6 - Math.random() * 4 | 0, p.y - 1 - Math.random() * 3 | 0, 3, 1) }
    }
    g.fillStyle = '#fff'; for (const n of nieve) { n[1] += n[2] * 16 * dt; n[0] += Math.sin(t + n[3]) * 6 * dt; if (n[1] > H) { n[1] = -2; n[0] = Math.random() * W } g.fillRect(n[0] | 0, n[1] | 0, n[2] > .85 ? 2 : 1, n[2] > .85 ? 2 : 1) }
  }
  const pon = () => { monta(); pinta(0, 0) }; let an = 0; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; pon() } }); an = innerWidth
  Promise.all([IH, IM, IC].map(i => i.decode().catch(() => 0))).then(pon); if (!quieto) bucle(ci, 24, pinta)
}

/* ---------- consola ---------- */
const zo = $('#zorro')
if (zo) {
  const cu = zo.querySelector('canvas'), pa = zo.querySelector('.pantalla'), g = pa.getContext('2d'), bt = {}; zo.querySelectorAll('button').forEach(b => bt[b.dataset.k] = b)
  const C = { o: '#0b1a11', v: '#35c176', l: '#7be3a6', s: '#1c8450', b: '#eafbf0', bs: '#a9e5bf', n: '#12271c' }
  let ancho, pul = {}
  const carcasa = () => {
    const w = ancho ? 216 : 140, h = ancho ? 152 : 200, k = cu.getContext('2d'); cu.width = w; cu.height = h
    const T0 = 25, m = Array.from({ length: h }, () => new Uint8Array(w)), esq = 9
    for (let y = T0; y < h - 1; y++) { const a = Math.max(0, esq - (y - T0)), z = Math.max(0, (ancho ? 34 : 34) - (h - 2 - y)), q = Math.max(a > 0 ? Math.ceil(esq - Math.sqrt(esq * esq - a * a)) : 0, z > 0 ? Math.ceil(z * (ancho ? 1.15 : .7)) : 0); for (let x = 1 + q; x < w - 1 - q; x++) m[y][x] = 1 }
    const oj = ancho ? 40 : 34; for (let y = 1; y < T0 + 11; y++) { const f = Math.min(1, (y - 1) / (T0 + 4)), a = 5 + f * oj | 0; for (let x = 1 + (y < 4 ? 4 - y : 0); x < a; x++) { m[y][x] = m[y][w - 1 - x] = 1 } if (y > T0) for (let x = 1; x < 6; x++) m[y][x] = m[y][w - 1 - x] = 1 }
    const cor = ancho ? 82 : 134   // mejillas claras, como en el logotipo
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y][x]) {
      const v = (yy, xx) => m[yy] && m[yy][xx], bor = !v(y - 1, x) || !v(y + 1, x) || !v(y, x - 1) || !v(y, x + 1), d = Math.min(x, w - 1 - x)
      const me = ancho ? y > cor + Math.max(0, d - 34) * .78 : y > cor + 4 + Math.max(0, d - 30) * 1.25
      let c = me ? C.b : C.v; if (!v(y - 2, x) || !v(y - 3, x)) c = me ? '#fff' : C.l; if (!v(y + 2, x) || !v(y + 3, x) || !v(y + 4, x)) c = me ? C.bs : C.s; if (bor) c = C.o
      if (!bor && y > 9 && y < T0 + 6 && d > 5 && d < 4 + (y - 8) * (ancho ? 1.15 : 1)) c = C.s
      k.fillStyle = c; k.fillRect(x, y, 1, 1)
    }
    const caja = (x, y, a, b, c) => { k.fillStyle = c; k.fillRect(x + 1, y, a - 2, b); k.fillRect(x, y + 1, a, b - 2) }
    const S = ancho ? [54, 33] : [16, 38]; caja(S[0] - 6, S[1] - 5, 120, 102, C.o); caja(S[0] - 5, S[1] - 4, 118, 100, C.n); k.fillStyle = '#1f4030'; k.fillRect(S[0] - 4, S[1] - 4, 116, 1)
    const P = (el, x, y, a, b) => { const s = el.style; s.left = x / w * 100 + '%'; s.top = y / h * 100 + '%'; s.width = a / w * 100 + '%'; s.height = b / h * 100 + '%' }
    P(pa, S[0], S[1], 108, 92)
    const cx = ancho ? 25 : 33, cy = ancho ? 84 : 163, z = ancho ? 13 : 15   // cruceta
    k.fillStyle = C.o; k.fillRect(cx - z / 2 - 1 | 0, cy - z * 1.5 - 1 | 0, z + 2, z * 3 + 2); k.fillRect(cx - z * 1.5 - 1 | 0, cy - z / 2 - 1 | 0, z * 3 + 2, z + 2)
    const te = (n, x, y) => { const p = pul[n], X = Math.floor(x - z / 2), Yy = Math.floor(y - z / 2); k.fillStyle = p ? C.n : '#24503b'; k.fillRect(X, Yy, z, z); if (!p) { k.fillStyle = '#3a7557'; k.fillRect(X, Yy, z, 1) } k.fillStyle = p ? C.v : C.bs; const mx = X + (z >> 1), my = Yy + (z >> 1), v = { ar: [0, -1], ab: [0, 1], iz: [-1, 0], de: [1, 0] }[n]; if (v) for (let i = 0; i < 3; i++) { const l = 2 * i + 1; v[0] ? k.fillRect(mx + v[0] * (2 - i), my - i, 1, l) : k.fillRect(mx - i, my + v[1] * (2 - i), l, 1) } if (bt[n]) P(bt[n], X, Yy, z, z) }
    te('c', cx, cy); te('ar', cx, cy - z); te('ab', cx, cy + z); te('iz', cx - z, cy); te('de', cx + z, cy)
    const disco = (n, x, y, r, c, s) => { const p = pul[n]; for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) { const q = i * i + j * j; if (q <= (r + 1) * (r + 1) + r) { k.fillStyle = q > r * r + r - 1 ? C.o : p ? s : j > r - 3 ? s : j < 2 - r ? C.l : c; k.fillRect(x + i, y + j, 1, 1) } } P(bt[n], x - r - 2, y - r - 2, 2 * r + 5, 2 * r + 5) }
    const L = { A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'] }, let_ = (n, x, y) => { k.fillStyle = C.o; L[n].forEach((f, j) => [...f].forEach((q, i) => q === '#' && k.fillRect(x - 1 + i, y - 2 + j, 1, 1))) }
    const A = ancho ? [197, 74] : [118, 150], B = ancho ? [184, 95] : [97, 167], r = ancho ? 8 : 9; disco('A', ...A, r, C.v, C.s); disco('B', ...B, r, '#ffcf4a', '#c98f1c'); let_('A', ...A); let_('B', ...B)
    const nx = w / 2, ny = ancho ? h - 14 : h - 14, na = 12; k.fillStyle = pul.S ? C.s : C.o; for (let j = 0; j < 9; j++) { const q = j < 1 ? na - 1 : j < 4 ? na : na - (j - 3) * 2; k.fillRect(nx - q, ny - 3 + j, q * 2, 1) } k.fillStyle = '#5b8871'; k.fillRect(nx - 7, ny - 2, 5, 1); k.fillRect(nx - 8, ny - 1, 2, 1); P(bt.S, nx - 13, ny - 7, 26, 15)
  }
  const mide = () => { const w = D.documentElement.clientWidth; ancho = w > 760; const u = ancho ? Math.max(3, Math.min(4, Math.floor((w - 40) / 216 * 2) / 2, Math.floor((innerHeight - 24) / 152 * 2) / 2)) : Math.min(4, Math.floor((w - 16) / 140 * 4) / 4); zo.style.width = (ancho ? 216 : 140) * u + 'px'; zo.style.height = (ancho ? 152 : 200) * u + 'px'; carcasa() }
  mide(); addEventListener('resize', mide)

  /* juego: tablero de 9x7; se resbala hasta chocar y la salida te recoge al pasar */
  const X = 9, N = 7, V = { iz: [-1, 0], de: [1, 0], ar: [0, -1], ab: [0, 1] }, Q = 24, HU = 16
  let modo = 'titulo', nivel = 1, mapa, pj, pet, mov, cogidas, cola, chis = [], tw = 0, son = false, ac
  const libre = (m, x, y) => x >= 0 && y >= 0 && x < X && y < N && !m.r[y * X + x]
  const resbala = (m, x, y, d) => { const [a, b] = V[d], c = []; while (libre(m, x + a, y + b)) { x += a; y += b; c.push(y * X + x); if (y * X + x === m.f) break } return c }
  const resuelve = m => { const de = new Map([[m.i, null]]), q = [m.i]; for (const p of q) { if (p === m.f) { const c = []; let k = p; while (de.get(k)) { c.unshift(...de.get(k).c); k = de.get(k).p; c.n = (c.n || 0) + 1 } return { n: c.n, c: [...new Set(c)] } } for (const d in V) { const c = resbala(m, p % X, p / X | 0, d); if (c.length && !de.has(c[c.length - 1])) { de.set(c[c.length - 1], { p, c }); q.push(c[c.length - 1]) } } } }
  const crea = n => { const r = azar(n * 7919 + 13), meta = Math.min(8, 2 + Math.ceil(n * .6)); let mejor; for (let k = 0; k < 900; k++) { const m = { r: new Int8Array(X * N) }, c = 6 + r() * 8 | 0; for (let i = 0; i < c; i++) m.r[r() * X * N | 0] = 1 + (r() * ROCA.length | 0); m.i = r() * X * N | 0; m.f = r() * X * N | 0; if (m.i === m.f) continue; m.r[m.i] = m.r[m.f] = 0; const s = resuelve(m); if (!s) continue; if (!mejor || Math.abs(s.n - meta) < Math.abs(mejor.n - meta)) { mejor = m; m.n = s.n; m.c = s.c.filter(p => p !== m.f && p !== m.i); if (s.n === meta) break } } const c = mejor.c, mo = new Set([.2, .5, .85].map(f => c[f * c.length | 0]).filter(p => p !== undefined)); mejor.mo = [...mo]; return mejor }
  const pon = () => { pj = { x: mapa.i % X, y: mapa.i / X | 0, d: 'ab', c: [], p: 0, t: 0 }; pet = { x: pj.x, y: pj.y }; mov = 0; cogidas = new Set(); cola = null }
  const empieza = n => { nivel = n; mapa = crea(n); pon(); modo = 'juega'; tw = 0 }
  const nota = (f, d, k = 0, f2) => { if (!son) return; const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + k; o.type = 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.linearRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(.045, t); v.gain.linearRampToValueAtTime(0, t + d); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + d) }
  const pulsa = k => {
    if (V[k]) { if (modo === 'juega') cola = k; return }
    if (k === 'B') { if (modo === 'juega') { pon(); nota(200, .12, 0, 120) } return }
    if (modo === 'titulo') { empieza(1); nota(440, .08); nota(660, .12, .08) } else if (modo === 'gana' && tw > .5) empieza(nivel + 1)
  }
  const paso = dt => {
    tw += dt; chis = chis.filter(c => (c.v -= dt) > 0)
    if (modo !== 'juega') return
    if (!pj.c.length && cola) { const d = cola; cola = null; pj.d = d; const c = resbala(mapa, pj.x, pj.y, d); if (c.length) { mov++; pj.c = c; pj.p = 0; nota(300, .14, 0, 620) } else { pj.t = .18; nota(110, .07) } }
    pj.t = Math.max(0, pj.t - dt)
    if (pj.c.length) { pj.p += dt * 11; while (pj.p >= 1 && pj.c.length) { pj.p--; const q = pj.c.shift(); pj.x = q % X; pj.y = q / X | 0; for (let i = 0; i < 2; i++) chis.push({ x: pj.x * Q + 6 + Math.random() * 12, y: pj.y * Q + 19 + Math.random() * 4, v: .35 }); if (mapa.mo.includes(q) && !cogidas.has(q)) { cogidas.add(q); nota(880, .06); nota(1320, .1, .06) } if (q === mapa.f) { modo = 'gana'; tw = 0; pj.c = [];[523, 659, 784, 1047].forEach((f, i) => nota(f, .12, i * .1)) } else if (!pj.c.length) { pj.p = 0; pj.t = .16; nota(130, .06) } } if (!pj.c.length) pj.p = 0 }
  }
  let suelo
  const hielo = () => { suelo = cv(X * Q, N * Q); const s = suelo.getContext('2d'), r = azar(4); s.fillStyle = '#7fc3ea'; s.fillRect(0, 0, 216, 168); for (let i = 0; i < 9; i++) { const x = r() * 216, y = r() * 168, a = 14 + r() * 26; s.fillStyle = i & 1 ? '#74b9e4' : '#8bccef'; for (let j = -a; j < a; j++) { const w = Math.sqrt(a * a - j * j) * 1.4 | 0; s.fillRect(x - w | 0, y + j * .5 | 0, 2 * w, 1) } } s.fillStyle = '#a9dcf6'; for (let k = -168; k < 216; k += 34) for (let j = 0; j < 168; j++) if ((j + k * 3) % 23 > 4) s.fillRect(k + j, j, 1, 1); s.fillStyle = '#d8f1fd'; for (let i = 0; i < 60; i++) s.fillRect(r() * 216 | 0, r() * 168 | 0, 1, 1); s.fillStyle = 'rgba(255,255,255,.13)'; for (let y = 0; y < N; y++) for (let x = 0; x < X; x++) if ((x + y) & 1) s.fillRect(x * Q, y * Q, Q, Q); s.fillStyle = '#4d86bd'; s.fillRect(0, 0, 216, 3); s.fillStyle = '#c9ecfb'; s.fillRect(0, 3, 216, 1) }
  const puerta = (x, y, t) => { g.fillStyle = '#22355f'; g.fillRect(x + 2, y - 5, 20, 28); g.fillRect(x + 4, y - 7, 16, 2); g.fillStyle = '#f2fbff'; g.fillRect(x + 3, y - 4, 18, 26); g.fillRect(x + 5, y - 6, 14, 2); g.fillStyle = '#14306b'; g.fillRect(x + 6, y, 12, 22); g.fillRect(x + 8, y - 2, 8, 2); for (let i = 0; i < 9; i++) { const a = i * .8 - t * 4, r = i * .62; g.fillStyle = i & 1 ? '#6fe3ff' : '#2f8ce8'; g.fillRect(x + 11 + Math.cos(a) * r | 0, y + 10 + Math.sin(a) * r * 1.4 | 0, 2, 2) } g.fillStyle = '#ffcf4a'; const f = Math.sin(t * 5) > 0 ? 1 : 0; g.fillRect(x + 9, y - 14 + f, 6, 1); g.fillRect(x + 10, y - 13 + f, 4, 1); g.fillRect(x + 11, y - 12 + f, 2, 1) }
  const txt = (s, x, y, c = '#fff', z = 10, al = 'left') => { g.font = z + 'px Pixel'; g.textAlign = 'left'; const w = Math.round(g.measureText(s).width); x = al === 'center' ? x - (w >> 1) : al === 'right' ? x - w : x; g.fillStyle = '#0b1a2b'; g.fillText(s, x + z / 10, y + z / 10); g.fillStyle = c; g.fillText(s, x, y) }
  const moneda = (x, y, t) => cosa(g, 10 + (t * 7 + x | 0) % 4, x - 16, y - 26)
  const pinta = (t, dt) => {
    if (!listo(IH) || !listo(IC)) return; if (!suelo) hielo(); if (!mapa) { mapa = crea(5); pon(); pj.x = 4; pj.y = 5 } paso(dt)
    g.imageSmoothingEnabled = false; g.fillStyle = '#0f1d3a'; g.fillRect(0, 0, 216, 184); g.save(); g.translate(0, HU); g.drawImage(suelo, 0, 0)
    if (modo === 'titulo') {
      cosa(g, 8, 4, 0); cosa(g, 9, 26, 4); cosa(g, 7, 180, 0); cosa(g, 8, 158, 5); cosa(g, 1, 10, 124); cosa(g, 5, 176, 128); cosa(g, 2, 150, 134); heroe(g, elegido, 'ab', quieto ? 4 : (t % 4 < 2 ? 4 : 8 + (t * 3 & 1)), 92, 92 + (t * 2 & 1)); if (listo(IM)) masc(g, 0, 0, 6 + (t * 3 | 0) % 4, 120, 97)
      txt('ZLISKO', 108, 62, '#fff', 40, 'center'); if (quieto || t % 1 < .65) txt(T.pulsa, 108, 156, '#ffcf4a', 10, 'center')
    } else {
      const v = V[pj.d], a = pj.c.length ? pj.p : 0, px = (pj.x + v[0] * a) * Q, py = (pj.y + v[1] * a) * Q; pet.x += (px - v[0] * 18 - pet.x * Q) / Q * Math.min(1, dt * 9); pet.y += (py - v[1] * 18 - pet.y * Q) / Q * Math.min(1, dt * 9)
      for (const p of mapa.mo) if (!cogidas.has(p)) moneda(p % X * Q + 12, (p / X | 0) * Q + 12, quieto ? 1 : t)
      g.fillStyle = '#fff'; for (const c of chis) g.fillRect(c.x | 0, c.y | 0, 2, 1)
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < X; x++) { const r = mapa.r[y * X + x]; if (r) { g.fillStyle = 'rgba(25,70,120,.3)'; g.fillRect(x * Q + 1, y * Q + 18, 22, 5); cosa(g, r - 1, x * Q - 4, y * Q - 5) } if (y * X + x === mapa.f) puerta(x * Q, y * Q, quieto ? 0 : t) }
        if (Math.round(py / Q) === y) { g.fillStyle = 'rgba(25,70,120,.3)'; g.fillRect(px + 5, py + 19, 14, 3); const ch = pj.t > 0, po = modo === 'gana' ? 8 + (t * 4 & 1) : pj.c.length ? POSE.desliza : ch ? POSE.choque : POSE.respira; if (listo(IM) && v[1] < 1) masc(g, 0, pj.d === 'de' ? 1 : 0, pj.c.length ? 14 : 6 + (t * 3 | 0) % 4, pet.x * Q - 4, pet.y * Q - 6); heroe(g, elegido, modo === 'gana' ? 'ab' : pj.d, po, px - 4 + (ch ? v[0] * 2 : 0), py - 12 - (modo === 'gana' ? Math.abs(Math.sin(t * 7)) * 5 : 0)); if (listo(IM) && v[1] > 0) masc(g, 0, 0, pj.c.length ? 14 : 6, pet.x * Q - 4, pet.y * Q - 14) }
      }
      if (modo === 'gana') { const h = Math.min(1, tw * 5) * 54 | 0; g.fillStyle = 'rgba(8,21,40,.88)'; g.fillRect(0, 84 - h / 2 | 0, 216, h); if (h > 50) { txt(mov <= mapa.n ? T.perfecto : T.superado, 108, 82, '#ffcf4a', 20, 'center'); if (quieto || t % 1 < .65) txt(T.siguiente, 108, 101, '#fff', 10, 'center') } }
    }
    g.restore(); if (modo !== 'titulo') { txt(T.nivel + ' ' + nivel, 6, 12); txt(mov + '/' + mapa.n, 108, 12, mov > mapa.n ? '#ff9d8a' : '#a9e5bf', 10, 'center'); moneda(184, 9, 0); txt(cogidas.size + '/' + mapa.mo.length, 212, 12, '#fff', 10, 'right') } else { txt('MINIMAGAMES', 108, 12, '#a9e5bf', 10, 'center') }
  }
  D.fonts.load('10px Pixel').then(() => bucle(zo, 60, pinta))
  const baja = (k, s) => { if (!!pul[k] === s) return; pul[k] = s; carcasa() }
  for (const k in bt) if (k !== 'son') { const b = bt[k]; b.onpointerdown = e => { e.preventDefault(); b.focus({ preventScroll: true }); baja(k, true); pulsa(k === 'S' ? 'A' : k) }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => baja(k, false); b.onclick = e => { if (!e.detail) pulsa(k === 'S' ? 'A' : k) } }
  const TE = { ArrowLeft: 'iz', ArrowRight: 'de', ArrowUp: 'ar', ArrowDown: 'ab', a: 'iz', d: 'de', w: 'ar', s: 'ab', r: 'B', b: 'B', z: 'A', x: 'B' }
  let dentro = false; new IntersectionObserver(e => dentro = e[e.length - 1].intersectionRatio > .55, { threshold: [0, .55, 1] }).observe(zo)
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const foco = zo.contains(D.activeElement), k = TE[e.key] || TE[e.key.toLowerCase()] || ((e.key === 'Enter' || e.key === ' ') && D.activeElement === pa ? 'A' : ''); if (!k || !(foco || dentro && modo !== 'titulo' && D.activeElement === D.body)) return; if (V[k] && modo === 'titulo') return; e.preventDefault(); if (e.repeat) return; baja(k, true); pulsa(k); setTimeout(() => baja(k, false), 130) })
  let ini; pa.onpointerdown = e => { ini = [e.clientX, e.clientY]; pa.setPointerCapture(e.pointerId); pa.focus({ preventScroll: true }) }
  pa.onpointermove = e => { if (!ini) return; const a = e.clientX - ini[0], b = e.clientY - ini[1]; if (Math.max(Math.abs(a), Math.abs(b)) > 22) { ini = null; pulsa(Math.abs(a) > Math.abs(b) ? a > 0 ? 'de' : 'iz' : b > 0 ? 'ab' : 'ar') } }
  pa.onpointerup = () => { if (ini) { ini = null; if (modo !== 'juega') pulsa('A') } }; pa.onpointercancel = () => ini = null
  const bs = $('#sonido'); bs.onclick = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); son = !son; bs.setAttribute('aria-pressed', son); bs.textContent = son ? T.sonido1 : T.sonido0; nota(660, .1) }
  if (location.hash === '#prueba') window.prueba = { crea, resuelve, estado: () => ({ modo, nivel, mov, n: mapa.n, mapa, pj }) }
}

/* ---------- elegir personaje ---------- */
const pe = $('#peana')
if (pe) {
  const g = pe.getContext('2d'), ca = $('.caras'), no = $('#nombre'), nom = T.heroes; let desde = 0
  nom.forEach((n, i) => { const b = D.createElement('button'), s = D.createElement('i'); b.type = 'button'; b.setAttribute('aria-label', n); s.className = 'px'; s.style.backgroundPosition = `${-POSE.respira * 32}px ${-i * 36 - 4}px`; b.append(s); b.onclick = () => elige(i); ca.append(b) })
  const elige = i => { elegido = i; desde = -1; no.textContent = nom[i];[...ca.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (quieto) dib(0) }
  const dib = t => { if (!listo(IH)) return; if (desde < 0) desde = t; const q = t - desde; g.clearRect(0, 0, 32, 36); const f = quieto ? 4 : q < 1.4 ? 8 + (q * 5 & 1) : (q * 6 | 0) % 4; heroe(g, elegido, quieto || q < 1.4 ? 'ab' : ['ab', 'de', 'ar', 'iz'][(q - 1.4) / 1.1 % 4 | 0], f, 0, 0) }
  elige(0); if (quieto) IH.decode().then(() => dib(0)); else bucle(pe, 24, dib)
}
})()
