/* MinimaGames: portada con mundos, sala de juegos, taller de bichos, consola-zorro con un Zlisko pequeño y selector de personaje. */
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

/* ---------- portada: cuatro mundos que se van turnando ---------- */
const bichos = []   // los que dibuja la visita en el taller
const bicho = (g, b, x, y, iz) => { g.save(); g.translate(x | 0, y | 0); if (iz) { g.translate(16, 0); g.scale(-1, 1) } g.drawImage(b, 0, 0); g.restore() }
const MUNDOS = [
  { n: 'lago', cielo: ['#081510', '#0a1a14', '#0c211a', '#0f2a21', '#13352a', '#194335', '#205442'], s: [[.19, 46, '#1f5141', '#5fae8c', 5], [.12, 30, '#17402f', '#357a5d', 9], [0, 13, '#0e281d', '', 3]], borde: ['#d9f4ef', '#93cfd6'], suelo: ['#8fcfdb', '#9ed8e2', '#aee0e9', '#bfe9f2'], luz: '#e4f8fb', astro: 'luna', cae: 'nieve', ref: .22, aurora: 1, hueco: 26 },
  { n: 'bosque', cielo: ['#1a1030', '#2a1640', '#47204c', '#6d2c4e', '#9a4048', '#c96544', '#eb9a4c'], s: [[.2, 60, '#5c2f45', '#87434a', 21], [.13, 34, '#3d2338', '#5a3040', 22], [0, 9, '#22172a', '', 23]], borde: ['#7fae4a', '#4f8038'], suelo: ['#3f6d35', '#4b7c3a', '#5a8c40', '#6a9c47'], luz: '#8fc05a', astro: 'sol', cae: 'hojas', ref: 0, hueco: 14 },
  { n: 'volcan', cielo: ['#0d0810', '#170b14', '#250e18', '#3a121a', '#56181a', '#7a2419', '#a5391a'], s: [[.16, 38, '#2a1219', '#4a1c1e', 31], [.1, 22, '#1e0e14', '#38161a', 32], [0, 11, '#130a0f', '', 33]], borde: ['#ff9a3a', '#d8481c'], suelo: ['#241a22', '#2c2028', '#35272f', '#3f2f37'], luz: '#ff7a2a', astro: 'crater', cae: 'ascuas', ref: 0, hueco: 40 },
  { n: 'costa', cielo: ['#0c1636', '#152350', '#28346c', '#4a4486', '#7c5796', '#b66e97', '#ee9a8c'], s: [[.11, 70, '#4b4a86', '#6d62a0', 41], [.05, 44, '#363a72', '', 42]], mar: ['#2f5fa0', '#3f7fb8', '#59a3c8'], borde: ['#f3e2b0', '#cfe9e4'], suelo: ['#d9b884', '#e2c592', '#ead1a0', '#f1ddb0'], luz: '#fbeecb', astro: 'solbajo', cae: 'gotas', ref: .16, hueco: 44 }]
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16)
const IW = img('mundos.png')
const ci = $('#lago')
if (ci) {
  const g = ci.getContext('2d'), solo = 'solo' in ci.dataset, MX = 14; let W, H, Y, capa = {}, nieve, gente, est, mundo = 0, viejo = -1, pasa = 1, reloj = 0, parado = quieto, buf, bg, rat = 0, ratv = 0, chispas = [], fugaz = null
  const trama = (b, x0, y0, w, h, col, y1) => { for (let y = y0; y < y0 + h; y++) { const v = Math.min(1, (y - y0) / y1) * (col.length - 1), k = Math.min(col.length - 1, v | 0), f = v - k; for (let x = x0; x < x0 + w; x++) { b.fillStyle = col[Math.min(col.length - 1, k + (f > BAYER[(x & 3) + 4 * (y & 3)] ? 1 : 0))]; b.fillRect(x, y, 1, 1) } } }
  const levanta = i => {
    if (capa[i]) return capa[i]; const M = MUNDOS[i], r = azar(11 + i * 7), w = W + MX * 2, C = { cielo: cv(W, H), lejos: cv(w, H), cerca: cv(w, H), suelo: cv(w, H) }, b = C.cielo.getContext('2d'); trama(b, 0, 0, W, Y, M.cielo, Y)
    const estr = innerWidth < 1000, ax = C.ax = W * .83 | 0, ay = C.ay = estr && solo ? 12 : Y * (estr ? .71 : .3) | 0
    const disco = (x, y, R, f) => { for (let q = -R; q <= R; q++) for (let p = -R; p <= R; p++) if (p * p + q * q < R * R - 2) { const c = f(p, q); if (c) { b.fillStyle = c; b.fillRect(x + p, y + q, 1, 1) } } }
    if (M.astro === 'luna') disco(ax, ay, 11, (x, y) => (x + 5) ** 2 + (y + 3) ** 2 < 9 || (x - 4) ** 2 + (y - 4) ** 2 < 6 || (x - 3) ** 2 + (y + 5) ** 2 < 3 ? '#a9e5bf' : '#eafbf0')
    if (M.astro === 'sol') { const sy = Y * .72 | 0; disco(ax, sy, 30, (x, y) => BAYER[(x & 3) + 4 * (y & 3)] < .35 ? '#f0ad5a' : 0); disco(ax, sy, 20, (x, y) => y > 2 && (y & 3) === 0 ? 0 : y < -6 ? '#fff0b0' : '#ffd873') }
    if (M.astro === 'solbajo') { const sy = Y - 14; disco(ax, sy, 26, (x, y) => BAYER[(x & 3) + 4 * (y & 3)] < .4 ? '#f7b3a0' : 0); disco(ax, sy, 17, () => '#ffe3b8') }
    M.s.forEach(([alto, paso, c, luz, n], k) => { const p = (k ? C.cerca : C.lejos).getContext('2d'), q = azar(n), A = alto ? H * alto : 14, h = []; for (let i = 0; i <= w / paso + 2; i++) h.push(q()); for (let x = 0; x < w; x++) { const i = x / paso | 0, f = x / paso - i, a = h[i] * (1 - f) + h[i + 1] * f, pico = Math.abs(f - .5) * 2, y = Y - A * (.35 + a * .65) - (1 - pico) * A * .35 + (q() * 2 | 0) | 0; p.fillStyle = c; p.fillRect(x, y, 1, Y - y); if (luz) { p.fillStyle = luz; p.fillRect(x, y, 1, Math.max(0, A * .2 - pico * A * .1 + ((x * 7) % 5)) | 0) } } })
    if (M.astro === 'crater') { const p = C.lejos.getContext('2d'), al = Y * .5 | 0, cx = ax + MX, q = azar(5); C.boca = Y - al; for (let y = 0; y < al; y++) { const m = 9 + y * .85 + Math.sin(y * .3) * 1.5; p.fillStyle = '#331319'; p.fillRect(cx - m | 0, Y - al + y, m * 2 | 0, 1); p.fillStyle = '#4c1d20'; p.fillRect(cx - m | 0, Y - al + y, m * .5 | 0, 1) } for (const v of [-.5, .1, .55]) { let x = cx + v * 8; for (let y = 0; y < al * (.45 + Math.abs(v) * .5); y++) { x += v * .8 + (q() - .5) * 1.6; p.fillStyle = y % 7 < 2 ? '#ffd05a' : '#ff6a24'; p.fillRect(x | 0, Y - al + y, 2, 1) } } p.fillStyle = '#ffb545'; p.fillRect(cx - 9, Y - al, 18, 2) }
    const s = C.suelo.getContext('2d'); let base = Y
    if (M.mar) { s.fillStyle = M.mar[0]; s.fillRect(0, Y - 13, w, 13); s.fillStyle = M.mar[1]; s.fillRect(0, Y - 9, w, 9); s.fillStyle = M.mar[2]; s.fillRect(0, Y - 4, w, 4); s.fillStyle = '#ffe3b8'; for (let k = 0; k < 12; k++) s.fillRect(ax + MX - 9 + r() * 14 | 0, Y - 13 + k, 3 + r() * 5 | 0, 1) }
    s.fillStyle = M.borde[0]; s.fillRect(0, base - 3, w, 5); s.fillStyle = M.borde[1]; s.fillRect(0, base + 2, w, 2); trama(s, 0, base + 4, w, H - base - 4, M.suelo, H - base - 12)
    s.fillStyle = M.luz
    if (M.n === 'lago') for (let i = 0; i < W / 16; i++) { const x = r() * w | 0, y = Y + 8 + r() * (H - Y - 18) | 0, n = 3 + r() * 8 | 0; for (let k = 0; k < n; k++) s.fillRect(x + k, y - k, 2, 1) }
    else if (M.n === 'bosque') for (let i = 0; i < W / 3; i++) { const x = r() * w | 0, y = Y + 5 + r() * (H - Y - 8) | 0; s.fillStyle = r() < .82 ? M.luz : ['#ffd873', '#f6f0d8', '#e8705a'][r() * 3 | 0]; s.fillRect(x, y, 1, 2); s.fillRect(x + 2, y - 1, 1, 3) }
    else if (M.n === 'volcan') for (let i = 0; i < W / 26; i++) { let x = r() * w, y = Y + 8 + r() * (H - Y - 16); for (let k = 0; k < 18 + r() * 20; k++) { x += 1; y += (r() - .5) * 2; s.fillStyle = k % 6 < 2 ? '#ffd05a' : M.luz; s.fillRect(x | 0, y | 0, 2, 1) } }
    else for (let i = 0; i < W / 5; i++) { s.fillStyle = r() < .7 ? '#cfa973' : M.luz; s.fillRect(r() * w | 0, Y + 6 + r() * (H - Y - 8) | 0, 1 + (r() * 2 | 0), 1) }
    if (listo(IW)) for (let x = -8; x < w; x += M.hueco * (.5 + r())) s.drawImage(IW, (r() < .78 ? r() * 4 | 0 : 4 + (r() * 2 | 0)) * 34, i * 36, 34, 36, x | 0, Y - 33 + r() * 3 | 0, 34, 36)
    return capa[i] = C
  }
  const monta = () => {
    const e = innerWidth < 700 ? 3 : 4; W = ci.width = Math.ceil(ci.clientWidth / e); H = ci.height = Math.ceil(ci.clientHeight / e); Y = H - 52; capa = {}; buf = cv(W, H); bg = buf.getContext('2d'); const r = azar(3)
    est = Array.from({ length: W * Y / 420 | 0 }, () => [r() * W | 0, r() * Y * .55 | 0, r() * 6, r()]); nieve = Array.from({ length: W * H / 1500 | 0 }, () => [r() * W, r() * H, .3 + r() * .8, r() * 6])
    const n = Math.max(3, Math.min(7, W / 55 | 0)); gente = Array.from({ length: n }, (_, i) => ({ h: [0, 4, 1, 7, 3, 10, 6][i], m: [0, -1, 1, 2, -1, 4, 5][i], x: W * (i + .4) / n, y: Y + 9 + [16, 4, 22, 9, 19, 5, 13][i], v: 13 + i * 2.3 % 7, d: 0, s: 2 + i * 1.7, z: 0, vz: 0, f: 0 }))
  }
  const escena = (g, i, t, dt) => {
    const M = MUNDOS[i], C = levanta(i), hielo = M.n === 'lago', px = k => Math.round(-MX + rat * k); g.drawImage(C.cielo, 0, 0)
    for (const [x, y, f, k] of est) { const a = Math.sin(t * (1 + k) + f); if (a > -.6) { g.fillStyle = a > .75 ? '#fff' : M.cielo[6]; g.fillRect(x, y, 1, 1); if (a > .9 && k > .85) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3) } } }
    if (M.aurora) for (let c = 0; c < 2; c++) for (let x = 0; x < W; x += 2) { const o = Math.sin(x * .021 + t * .22 + c * 2) * 13 + Math.sin(x * .053 - t * .17) * 6, y = Y * (.2 + c * .13) + o, l = 15 + Math.sin(x * .11 + t * .7 + c) * 8; for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(${c ? '90,214,190' : '80,226,146'},${(.2 - k * .045) * (.6 + .4 * Math.sin(x * .03 - t * .4 + c))})`; g.fillRect(x, y - k * l * .55 | 0, 2, l * .55 | 0) } }
    if (M.n === 'bosque' || M.n === 'costa') for (let k = 0; k < 5; k++) { const x = ((k * 97 + t * (3 + k)) % (W + 90)) - 60 | 0, y = Y * (.12 + .11 * ((k * 3) % 5)) | 0; g.fillStyle = M.cielo[M.n === 'costa' ? 3 : 2]; g.fillRect(x, y, 44, 4); g.fillRect(x + 7, y - 3, 24, 3); g.fillRect(x + 12, y + 4, 26, 2) }
    if (fugaz) { g.fillStyle = '#fff'; for (let k = 0; k < 9; k++) g.fillRect(fugaz.x - k * 2 | 0, fugaz.y - k | 0, k < 2 ? 2 : 1, 1) }
    g.drawImage(C.lejos, px(3), 0)
    if (C.boca) for (let k = 0; k < 26; k++) { const q = (t * .55 + k * .137) % 1, a = (k * 2.4) % 1.9 - .95; g.fillStyle = q < .35 ? '#ffe08a' : q < .7 ? '#ff7a2a' : '#8a2a1c'; g.fillRect(C.ax + rat * 3 + a * q * 34 | 0, C.boca - Math.sin(q * 2.4) * 30 * (1 - Math.abs(a) * .4) | 0, q < .5 ? 2 : 1, q < .5 ? 2 : 1) }
    g.drawImage(C.cerca, px(7), 0); g.drawImage(C.suelo, px(12), 0)
    if (M.mar) { g.fillStyle = '#d8f0f0'; for (let k = 0; k < W / 9; k++) { const a = Math.sin(t * 1.6 + k * 2.1); if (a > .1) g.fillRect((k * 23.7 + t * 4) % W | 0, Y - 12 + (k * 5) % 9, 2 + a * 4 | 0, 1) } g.fillStyle = '#f7fbf4'; const o = Math.sin(t * .9) * 2.4 | 0; for (let x = 0; x < W; x += 2) g.fillRect(x, Y - 4 + o + Math.sin(x * .13 + t) | 0, 2, 1) }
    if (listo(IH) && listo(IM)) for (const p of [...gente].sort((a, b) => a.y - b.y)) {
      const an = p.f > 0 ? 8 + (t * 6 & 1) : p.d && hielo ? POSE.desliza : (t * 7 * (p.d ? 1.7 : 1) + p.v | 0) % 4, am = p.d && hielo ? 14 + (t * 6 & 1) : (t * 9 + p.v | 0) % 6, di = p.f > 0 ? 'ab' : 'de', z = p.z | 0, zm = Math.max(0, p.z * .7) | 0
      const pinta = (gg, y0) => { if (p.b) bicho(gg, p.b, p.x + 8, y0 - 15 - (t * 7 + p.v & 1)); else { if (p.m >= 0) masc(gg, p.m, 1, am, p.x - 25, y0 - 27); heroe(gg, p.h, di, an, p.x, y0 - 34) } }
      g.fillStyle = 'rgba(15,30,60,.28)'; g.fillRect(p.x + 9 | 0, p.y - 2, 14, 3); if (M.ref) { g.save(); g.globalAlpha = M.ref; g.translate(0, 2 * p.y - 1 + z | 0); g.scale(1, -1); pinta(g, p.y); g.restore() }
      if (p.b) bicho(g, p.b, p.x + 8, p.y - 15 - z - (t * 7 + p.v & 1)); else { if (p.m >= 0) masc(g, p.m, 1, am, p.x - 25, p.y - 27 - zm); heroe(g, p.h, di, an, p.x, p.y - 34 - z) }
      if (p.d) { g.fillStyle = hielo ? '#fff' : M.luz; for (let k = 0; k < 6; k++) g.fillRect(p.x + 6 - k * 6 - Math.random() * 4 | 0, p.y - 1 - Math.random() * 3 | 0, hielo ? 3 : 2, 1) }
    }
    for (const n of nieve) { const gr = n[2] > .85 ? 2 : 1; if (M.cae === 'nieve') { g.fillStyle = '#fff'; g.fillRect(n[0] | 0, n[1] | 0, gr, gr) } else if (M.cae === 'hojas') { g.fillStyle = n[2] > .7 ? '#ffb04a' : n[2] > .5 ? '#e8653a' : '#ffe58a'; g.fillRect(n[0] + Math.sin(t * 2 + n[3]) * 5 | 0, n[1] | 0, gr + (Math.sin(t * 5 + n[3]) > 0 ? 1 : 0), gr) } else if (M.cae === 'ascuas') { g.fillStyle = Math.sin(t * 7 + n[3]) > 0 ? '#ffcf5a' : '#ff6a24'; g.fillRect(n[0] | 0, H - n[1] | 0, gr, gr) } else if (n[2] > .75) { g.fillStyle = '#ffe9c8'; g.fillRect(n[0] | 0, n[1] | 0, 1, 1) } }
  }
  const pinta = (t, dt) => {
    if (!W || (parado && dt)) return
    rat += (ratv - rat) * Math.min(1, dt * 4)
    for (const p of gente) { p.s -= dt; if (p.s < 0) { p.d = p.d ? 0 : 1; p.s = p.d ? 1.1 : 3 + Math.random() * 5 } p.f = Math.max(0, p.f - dt); if (!p.f) p.x += p.v * (p.d ? (mundo ? 2.6 : 5) : 1) * dt; p.vz -= 260 * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz = 0 } if (p.x > W + 40) { p.x = -60; if (bichos.length && Math.random() < .5) p.b = bichos[Math.random() * bichos.length | 0]; else { p.b = null; p.h = Math.random() * 12 | 0 } } }
    for (const n of nieve) { n[1] += n[2] * 16 * dt; n[0] += Math.sin(t + n[3]) * 6 * dt; if (n[1] > H) { n[1] = -2; n[0] = Math.random() * W } }
    if (fugaz) { fugaz.x += 150 * dt; fugaz.y += 75 * dt; if (fugaz.y > Y * .6) fugaz = null } else if (dt && Math.random() < dt / 5) fugaz = { x: Math.random() * W * .7, y: 4 + Math.random() * 20 }
    escena(g, mundo, t, dt)
    if (viejo >= 0) { pasa += dt * .9; if (pasa >= 1 || parado) viejo = -1; else { escena(bg, viejo, t, 0); const L = 8; for (let y = 0; y < H; y += L) for (let x = 0; x < W; x += L) if (BAYER[(x / L & 3) + 4 * (y / L & 3)] * .45 + x / W * .55 > pasa) g.drawImage(buf, x, y, L, L, x, y, L, L) } }
    for (const c of chispas) { c.x += c.a * dt; c.y += c.b * dt; c.b += 160 * dt; c.v -= dt; g.fillStyle = c.c; g.fillRect(c.x | 0, c.y | 0, 2, 2) } chispas = chispas.filter(c => c.v > 0)
    if (!solo && !parado && (reloj += dt) > 13) cambia((mundo + 1) % MUNDOS.length)
  }
  const pun = [...D.querySelectorAll('.mundos [data-m]')], cambia = i => { reloj = 0; if (i === mundo) return; viejo = mundo; mundo = i; pasa = 0; pun.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (parado) { viejo = -1; pinta(0, 0) } }
  pun.forEach((b, k) => b.onclick = () => cambia(k))
  const pau = $('#pausa'); if (pau) { const ro = () => { pau.setAttribute('aria-pressed', parado); pau.setAttribute('aria-label', parado ? T.sigue : T.pausa) }; pau.onclick = () => { parado = !parado; ro(); if (!parado && !anda) { anda = 1; bucle(ci, 30, pinta) } }; ro() }
  const ca = ci.parentElement; ca.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ratv = -(e.clientX / innerWidth - .5) * 2 })
  ca.addEventListener('pointerdown', e => { if (e.target.closest('a,button') || !W || parado) return; const q = ci.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * W, y = (e.clientY - q.top) / q.height * H; for (const p of gente) { const d = Math.abs(p.x + 16 - x); if (d < 46 && y > Y - 50 && p.z < 2) { p.vz = 105 - d; p.f = .9 } } for (let k = 0; k < 14; k++) chispas.push({ x, y, a: (Math.random() - .5) * 120, b: -Math.random() * 90, v: .4 + Math.random() * .4, c: ['#fff', '#ffcf4a', '#7be3a6'][k % 3] }) })
  let an = innerWidth, anda = !quieto; const pon = () => { monta(); pinta(0, 0) }; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; pon() } })
  Promise.all([IH, IM, IW].map(i => i.decode().catch(() => 0))).then(() => { pon(); if (!solo && !quieto) setTimeout(() => { for (const i in MUNDOS) setTimeout(() => levanta(+i), 250 * i) }, 1200) }); if (!quieto) bucle(ci, 30, pinta)
}

/* ---------- sala de juegos: una máquina por juego ---------- */
const sa = $('#sala canvas')
if (sa) {
  const g = sa.getContext('2d'), caj = sa.parentElement, IZ = img('icono.svg'), bot = [...caj.querySelectorAll('button')], N = bot.length, H = 164, SU = 108, COL = [['#35c176', '#1c8450', '#7be3a6'], ['#e8923a', '#a35a1e', '#ffc27a'], ['#8a63d8', '#553a94', '#bda2f4'], ['#3f9ad8', '#24629a', '#8fcdf4']]
  let W, pared, sel = 0, gente = [], rayo = 0; const cx = i => (W / N) * (i + .5) | 0
  const monta = () => {
    const e = innerWidth < 700 ? 2.5 : Math.max(3, Math.min(4, innerWidth / 340 | 0)); W = Math.max(330, Math.ceil(caj.clientWidth / e)); sa.width = W; sa.height = H; sa.style.width = W * e + 'px'; sa.style.height = H * e + 'px'; caj.style.overflowX = W * e > caj.clientWidth + e ? 'auto' : 'hidden'
    bot.forEach((b, i) => { const s = b.style; s.left = (cx(i) - 31) * e + 'px'; s.top = 16 * e + 'px'; s.width = 62 * e + 'px'; s.height = 106 * e + 'px' })
    pared = cv(W, H); const b = pared.getContext('2d'), r = azar(8); b.fillStyle = '#12271c'; b.fillRect(0, 0, W, SU)
    for (let y = 0; y < SU; y += 7) for (let x = -(y / 7 & 1) * 8; x < W; x += 16) { b.fillStyle = r() < .12 ? '#1a3527' : r() < .2 ? '#0f2118' : '#152d21'; b.fillRect(x, y, 15, 6) }
    b.fillStyle = '#0b1a11'; b.fillRect(0, SU - 6, W, 6); b.fillStyle = '#1c8450'; b.fillRect(0, SU - 6, W, 1)
    for (let y = SU; y < H; y++) { const q = (y - SU + 9) / 9, fi = Math.floor(Math.log2(q) * 3.1); for (let x = 0; x < W; x++) { const u = Math.floor((x - W / 2) / (q * 9)); b.fillStyle = (u + fi) & 1 ? '#1d4a33' : '#163a29'; b.fillRect(x, y, 1, 1) } }
    gente = Array.from({ length: Math.max(4, W / 62 | 0) }, (_, i) => ({ h: [0, 4, 7, 5, 9, 2, 11, 8][i % 8], x: W * (i + .3) / 6, y: 128 + (i * 13) % 30, o: Math.random() * W, s: i * .8, d: 'de', mira: 0 }))
  }
  const maq = (i, t) => {
    const x = cx(i) - 26, y = 26, on = i === 0, [c, os, cl] = COL[i % 4], R = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(x + a, y + b, w, h) }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 3, y + 86, 58, 5)
    R(0, 0, 52, 88, '#0b1a11'); R(1, 1, 50, 86, on ? c : os); R(1, 1, 3, 86, on ? cl : c); R(48, 1, 3, 86, os); R(1, 84, 50, 3, '#0b1a11')
    const lu = on ? Math.sin(t * 9) > -.95 : sel === i; R(4, 3, 44, 13, '#0b1a11'); R(5, 4, 42, 11, lu ? (on ? '#eafbf0' : cl) : '#20382b'); g.font = '10px Pixel'; const s = on ? 'ZLISKO' : '? ? ?', w = Math.round(g.measureText(s).width); g.fillStyle = on ? '#14663c' : lu ? '#0b1a11' : '#5b8871'; g.fillText(s, x + 26 - (w >> 1), y + 13)
    R(5, 18, 42, 36, '#0b1a11'); g.save(); g.beginPath(); g.rect(x + 7, y + 20, 38, 32); g.clip()
    if (on) { R(7, 20, 38, 32, '#7fc3ea'); g.fillStyle = '#a9dcf6'; for (let k = 0; k < 9; k++) { const q = 60 - (t * 70 + k * 19) % 60; g.fillRect(x + 4 + q | 0, y + 22 + (k * 7) % 30, 9, 1) } g.fillStyle = '#4d86bd'; g.fillRect(x + 7, y + 20, 38, 2); const f = t % 6; if (f < 4) { cosa(g, [7, 5, 0, 9][(t * 1.17 | 0) % 4], x + 50 - (t * 70 % 60) | 0, y + 14); heroe(g, elegido, 'de', POSE.desliza, x + 10, y + 17) } else heroe(g, elegido, 'ab', 8 + (t * 5 & 1), x + 10, y + 16 - Math.abs(Math.sin(t * 7)) * 4) }
    else { const v = sel === i ? .9 : .35; for (let q = 0; q < 32; q += 2) for (let p = 0; p < 38; p += 2) { const a = Math.random() * 90 * v + 14; g.fillStyle = `rgb(${a * .8 | 0},${a | 0},${a * .9 | 0})`; g.fillRect(x + 7 + p, y + 20 + q, 2, 2) } const a = Math.abs((t * 9 + i * 13) % 56 - 28), d = Math.abs((t * 7 + i * 5) % 34 - 17); g.font = '20px Pixel'; g.fillStyle = '#0b1a11'; g.fillText('?', x + 10 + a, y + 37 + d * .8 | 0); g.fillStyle = cl; g.fillText('?', x + 8 + a | 0, y + 35 + d * .8 | 0) }
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 7, y + 20, 38, 1); g.fillStyle = 'rgba(0,0,0,.14)'; for (let q = 1; q < 32; q += 2) g.fillRect(x + 7, y + 20 + q, 38, 1); g.restore()
    R(-2, 56, 56, 9, '#0b1a11'); R(-1, 57, 54, 6, on ? os : '#24503b'); R(10, 53, 2, 6, '#cfd8d2'); R(9 + (on ? Math.sin(t * 5) * 1.5 | 0 : 0), 50, 4, 4, '#e8483f'); R(30, 58, 4, 3, '#ffcf4a'); R(37, 58, 4, 3, '#eafbf0'); R(16, 69, 20, 12, '#0b1a11'); R(18, 71, 16, 8, os); R(25, 72, 2, 5, on && t % 1 < .5 ? '#ffcf4a' : '#0b1a11')
    if (on || sel === i) { g.save(); g.globalCompositeOperation = 'lighter'; const k = .05 + .012 * Math.sin(t * 6 + i); for (let q = 0; q < 34; q += 2) { g.fillStyle = `rgba(${on ? '120,230,190' : '200,190,160'},${k * (1 - q / 34)})`; g.fillRect(x - 4 - q * .5, y + 88 + q, 60 + q, 2) } g.restore() }
    if (sel === i) { const q = Math.sin(t * 6) > 0 ? 1 : 0; g.fillStyle = '#ffcf4a'; g.fillRect(x + 21, y - 13 + q, 10, 2); g.fillRect(x + 23, y - 11 + q, 6, 2); g.fillRect(x + 25, y - 9 + q, 2, 2) }
  }
  const pinta = (t, dt) => {
    if (!pared || !listo(IH)) return; g.drawImage(pared, 0, 0)
    for (let x = 0; x < W + 10; x += 13) { const y = 5 + Math.sin(x * .045) ** 2 * 7 | 0; g.fillStyle = '#0b1a11'; g.fillRect(x, y - 2, 13, 1); const on = (x / 13 + (t * 3 | 0)) % 3 < 2; g.fillStyle = on ? ['#ffcf4a', '#7be3a6', '#ff8a6a', '#8fcdf4'][x / 13 % 4] : '#2a4436'; g.fillRect(x + 4, y - 1, 3, 4) }
    if (listo(IZ)) for (let i = 1; i < N; i++) { const x = (cx(i - 1) + cx(i)) / 2 - 11 | 0; if (cx(i) - cx(i - 1) > 80) { g.globalAlpha = Math.sin(t * 2 + i * 9) > -.97 ? 1 : .35; g.drawImage(IZ, x, 38, 22, 22); g.globalAlpha = 1 } }
    for (let i = 0; i < N; i++) maq(i, t)
    for (const p of gente) {
      if (p.mira > 0) { p.mira -= dt; if (p.mira <= 0) p.o = Math.random() * W } else { const a = p.o - p.x; if (Math.abs(a) < 2) { p.mira = 1.5 + Math.random() * 3; p.d = Math.abs(p.x - cx(0)) < 34 ? 'ar' : 'ab'; if (Math.random() < .45) p.sig = cx(0) + (Math.random() - .5) * 44 } else { p.d = a > 0 ? 'de' : 'iz'; p.x += Math.sign(a) * 17 * dt } }
      if (p.sig && p.mira <= 0) { p.o = p.sig; p.sig = 0 }
    }
    for (const p of [...gente].sort((a, b) => a.y - b.y)) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(p.x - 7 | 0, p.y - 2, 14, 3); if (p.b) bicho(g, p.b, p.x - 8, p.y - 16 - (Math.abs(Math.sin(t * (p.mira > 0 ? 3 : 8) + p.y)) * 4 | 0), p.d === 'iz'); else heroe(g, p.h, p.d, p.mira > 0 ? (p.d === 'ab' ? 8 + (t * 3 + p.y & 1) : POSE.respira) : (t * 7 + p.y | 0) % 4, p.x - 16, p.y - 34) }
  }
  const elige = i => { sel = i; bot.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('#f-juego').hidden = i > 0; $('#f-libre').hidden = i === 0; if (quieto) pinta(0, 0) }
  bot.forEach((b, i) => b.onclick = () => elige(i)); let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; monta(); pinta(0, 0) } })
  bichos.entra = b => { gente.push({ b, x: W / 2, y: 150, o: cx(0) + 30, d: 'iz', mira: 0 }); if (gente.length > 13) gente.splice(gente.findIndex(p => p.b), 1) }
  Promise.all([D.fonts.load('10px Pixel'), ...[IH, IC, IZ].map(i => i.decode().catch(() => 0))]).then(() => { monta(); elige(0); pinta(0, 0); if (!quieto) bucle(sa, 30, pinta) })
}

/* ---------- taller: dibuja un bicho ---------- */
const ta = $('#lienzo')
if (ta) {
  const g = ta.getContext('2d'), P = ['#0b1a11', '#eafbf0', '#35c176', '#1c8450', '#ffcf4a', '#e8923a', '#e8483f', '#f49ac1', '#8a63d8', '#3f9ad8'], K = 16, pa = $('.colores'), av = $('#aviso'); let px = Array(K * K).fill(-1), c = 2, espejo = true, baja = false, ult
  const pinta = () => { for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) { const v = px[y * K + x]; g.fillStyle = v < 0 ? ((x + y) & 1 ? '#d5efdf' : '#e0f5e8') : P[v]; g.fillRect(x, y, 1, 1) } }
  const pon = (x, y) => { if (x < 0 || y < 0 || x >= K || y >= K) return; px[y * K + x] = c; if (espejo) px[y * K + K - 1 - x] = c }
  const traza = (a, b) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let i = 0; i <= n; i++) pon(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n)); pinta() }
  const donde = e => { const q = ta.getBoundingClientRect(); return [Math.floor((e.clientX - q.left) / q.width * K), Math.floor((e.clientY - q.top) / q.height * K)] }
  ta.onpointerdown = e => { baja = true; ta.setPointerCapture(e.pointerId); ult = donde(e); traza(ult, ult) }; ta.onpointermove = e => { if (!baja) return; const d = donde(e); traza(ult, d); ult = d }; ta.onpointerup = ta.onpointercancel = () => baja = false
  P.concat('').forEach((q, i) => { const b = D.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', q ? T.color + ' ' + (i + 1) : T.goma); if (q) b.style.background = q; else b.className = 'goma'; b.onclick = () => { c = q ? i : -1;[...pa.children].forEach((o, k) => o.setAttribute('aria-pressed', k === i)) }; b.setAttribute('aria-pressed', i === 2); pa.append(b) })
  const suerte = () => {   // cuerpo redondeado, ojos, patas y algo en la cabeza
    const R = Math.random, a = 2 + (R() * 8 | 0), b = a === 2 ? 3 : 2 + (R() * 8 | 0), m = px = Array(K * K).fill(-1), S = (x, y, v) => { if (x >= 0 && y >= 0 && x < 8 && y < K) { m[y * K + x] = v; m[y * K + K - 1 - x] = v } }, al = 4 + R() * 1.6, an = 4.6 + R() * 2.4, cy = 9
    for (let y = 0; y < K; y++) for (let x = 0; x < 8; x++) { const d = ((x - 7.5) / an) ** 2 + ((y - cy) / al) ** 2; if (d < 1) S(x, y, d > .62 && y > cy ? b : a) }
    const ca = R() * 4 | 0, top = Math.round(cy - al); if (ca === 0) for (let k = 0; k < 4; k++) { S(4, top - k + 1, b); S(3, top - k + 2, b) } else if (ca === 1) { S(7, top - 1, b); S(7, top - 2, b); S(6, top - 3, 4) } else if (ca === 2) { S(5, top, b); S(5, top - 1, b); S(5, top - 2, 1); S(7, top, b); S(7, top - 1, b) } else { S(3, top + 1, b); S(4, top, b); S(3, top, b); S(4, top + 1, a) }
    const pi = Math.round(cy + al); S(5, pi, b); S(5, pi + 1, 0); S(4, pi + 1, 0); if (R() < .5) S(Math.round(7.5 - an) - 1, 9, b)
    if (R() < .25) { S(7, 7, 1); S(6, 7, 1); S(6, 8, 1); S(7, 8, 0) } else { S(5, 7, 1); S(4, 7, 1); S(5, 8, 0); S(4, 8, 1) } S(7, 10, 0); if (R() < .5) S(6, 10, 0); pinta()
  }
  $('#suerte').onclick = suerte; $('#borra').onclick = () => { px.fill(-1); pinta() }; const es = $('#espejo'); es.onclick = () => { espejo = !espejo; es.setAttribute('aria-pressed', espejo) }
  $('#suelta').onclick = () => { if (px.every(v => v < 0)) { av.textContent = T.vacio; return } const b = cv(K, K), h = b.getContext('2d'); px.forEach((v, i) => { if (v >= 0) { h.fillStyle = P[v]; h.fillRect(i % K, i / K | 0, 1, 1) } }); bichos.push(b); if (bichos.length > 8) bichos.shift(); if (bichos.entra) bichos.entra(b); if (bichos.desfila) bichos.desfila(b); av.textContent = T.dentro }
  suerte()
}

/* ---------- desfile sobre el pie ---------- */
const de = $('#desfile')
if (de) {
  const g = de.getContext('2d'), H = 46; let W, fila = []
  const monta = () => { const e = innerWidth < 700 ? 2 : 3; W = Math.ceil(de.clientWidth / e); de.width = W; de.height = H; const n = Math.ceil((W + 60) / 44); fila = Array.from({ length: n }, (_, i) => fila[i] || (i % 3 === 2 ? { m: i / 3 % 6 | 0 } : { h: i * 5 % 12 })); fila.forEach((p, i) => p.x = i * 44) }
  const pinta = (t, dt) => { if (!W || !listo(IH) || !listo(IM)) return; g.clearRect(0, 0, W, H); const L = fila.length * 44; for (const p of fila) { p.x += 34 * dt; if (p.x > W + 20) p.x -= L; if (p.x < -60) p.x += L; if (p.b) bicho(g, p.b, p.x + 8, H - 17 - (Math.abs(Math.sin(t * 8 + p.x * .02)) * 7 | 0)); else if (p.h >= 0) heroe(g, p.h, 'de', (t * 9 + p.h | 0) % 4, p.x, H - 35); else masc(g, p.m, 1, (t * 11 + p.m | 0) % 6, p.x, H - 27) } }
  bichos.desfila = b => { const v = fila.filter(p => p.x > -10 && p.x < W * .5).sort((a, b) => a.x - b.x)[0] || fila[0]; v.b = b; if (quieto) pinta(0, 0) }
  let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; monta(); if (quieto) pinta(0, 0) } }); Promise.all([IH, IM].map(i => i.decode().catch(() => 0))).then(() => { monta(); pinta(0, 0); if (!quieto) bucle(de, 30, pinta) })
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
