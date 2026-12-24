/* MinimaGames: portada con mundos, epocas y carrera, zorro acompañante, tesoros, como nace un juego, sala de juegos, taller de bichos, consola-zorro con un Zlisko pequeño y selector de personaje. */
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
const bucle = (el, fps, f) => { let ve = false, u = 0, t0 = performance.now(); const p = t => { if (!ve) return; if (t - u >= 1000 / (fps.call ? fps() : fps) - 2) { f((t - t0) / 1000, Math.min(.1, (t - u) / 1000)); u = t } requestAnimationFrame(p) }; new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v && !ve) { ve = true; u = performance.now(); requestAnimationFrame(p) } else ve = v }).observe(el) }
const listo = i => i.complete && i.naturalWidth

/* ---------- lo que comparten las partes: calendario, gorros, zorro y tesoros ---------- */
const IE = img('epocas.png'), IG = img('gorros.png'), IF = img('zorro.png')
const guar = { lee: (k, d) => { try { return JSON.parse(localStorage.getItem('mg.' + k)) ?? d } catch { return d } }, pon: (k, v) => { try { localStorage.setItem('mg.' + k, JSON.stringify(v)) } catch { } } }
const mezcla = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('')
/* gorro: fila de gorros.png; cosas y obst: adornos de epocas.png; mo: hora que mejor le sienta (0 noche, 1 amanecer, 2 dia, 3 atardecer); ini: mundo con el que abre */
const EPOCAS = [
  { n: 'invierno', gorro: 0, cae: 'nieve', nieva: 1, arb: 'pino', cosas: [3, -1, 29], obst: [29], mo: 2, ini: 0, col: ['#8fcdf4', '#eafbf0', '#3f9ad8', '#c2e8ff'] },
  { n: 'sanvalentin', gorro: 7, cae: 'corazones', cosas: [24, 1], obst: [24, 1], globos: 1, mo: 3, ini: 1, col: ['#ff4f78', '#ffb0c4', '#fff4ec', '#ff8fb0'] },
  { n: 'carnaval', gorro: 8, cae: 'confeti', arb: 'verde', cosas: [25, 26], obst: [26], mo: 2, ini: 3, col: ['#b565e0', '#ffcf4a', '#35c176', '#ff5a4a'] },
  { n: 'primavera', gorro: 4, cae: 'petalos', arb: 'rosa', cosas: [17, 17], obst: [17], mari: 1, mo: 2, ini: 1, col: ['#ff8fb0', '#ffd84a', '#7ac45a', '#dcc6ff'] },
  { n: 'pascua', gorro: 5, cae: 'petalos', arb: 'verde', cosas: [20, 21, 22, 17], obst: [20, 21, 22], mari: 1, mo: 1, ini: 1, col: ['#6fc0f0', '#ffd84a', '#ff9ab8', '#a9e5bf'] },
  { n: 'verano', gorro: 6, cae: 'brillo', arb: 'verde', cosas: [11, 12, 13, 14], obst: [12, 14], mari: 1, luci: 1, mo: 2, ini: 3, col: ['#ffcf4a', '#ff6a4a', '#fff4dc', '#3f9ad8'] },
  { n: 'otono', gorro: 9, cae: 'hojas', cosas: [15, 16], obst: [15, 16], mo: 3, ini: 1, col: ['#ffb04a', '#e8653a', '#ffe58a', '#a84a1e'] },
  { n: 'halloween', gorro: 3, cae: 'hojas', tinte: '#2e2148', cosas: [5, 6, 7], obst: [5, 6, 7], susto: 1, mo: 0, ini: 1, col: ['#ff9a3a', '#8f6cc4', '#a6e04a', '#ff9a3a'] },
  { n: 'navidad', gorro: 1, cae: 'nieve', nieva: 1, arb: 'pino', cosas: [0, 1, 3, 2, 4], obst: [1, 2, 29], luces: 1, mo: 0, ini: 0, col: ['#ff5a4a', '#ffcf4a', '#35c176', '#6fd0ff'] },
  { n: 'nochevieja', gorro: 2, cae: 'confeti', nieva: 1, arb: 'pino', cosas: [27, 28], obst: [28], fuegos: 1, luces: 1, mo: 0, ini: 0, col: ['#ffcf4a', '#fff6cf', '#e0b0ff', '#ffcf4a'] }]
const domingo = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, n = h + l - 7 * ((a + 11 * h + 22 * l) / 451 | 0) + 114; return Date.UTC(y, (n / 31 | 0) - 1, n % 31 + 1) }   // domingo de Pascua
const epocaDe = d => { const n = (d.getMonth() + 1) * 100 + d.getDate(), p = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - domingo(d.getFullYear())) / 864e5); return n === 1231 || n === 101 ? 9 : n >= 1201 || n <= 107 ? 8 : n >= 1020 && n <= 1102 ? 7 : n >= 210 && n <= 214 ? 1 : p >= -52 && p <= -46 ? 2 : p >= -7 && p <= 1 ? 4 : n < 320 ? 0 : n < 621 ? 3 : n < 922 ? 5 : 6 }
const horaDe = d => { const h = d.getHours() + d.getMinutes() / 60, w = Math.cos((d.getMonth() + d.getDate() / 31) / 6 * Math.PI), sale = 7.5 + .8 * w, pone = 19.7 - 1.7 * w; return h < sale - .7 || h > pone + .7 ? 0 : h < sale + 1.5 ? 1 : h > pone - 1.3 ? 3 : 2 }
const hoy = new Date(), cal = { e: epocaDe(hoy), h: horaDe(hoy) }, EP = () => EPOCAS[cal.e]
let parado = quieto, jugando = false
elegido = Math.min(11, Math.max(0, guar.lee('elegido', 0) | 0))

const cimas = {}; let hoja   // donde empieza la cabeza en cada pose, para apoyar el gorro
const pixeles = (id, col) => { if (!hoja) { hoja = cv(IH.naturalWidth, IH.naturalHeight).getContext('2d', { willReadFrequently: true }); hoja.drawImage(IH, 0, 0) } return hoja.getImageData(col * 32, id * 36, 32, 36).data }
const cima = (id, dir, pose) => { const c = DIR[dir] * 12 + pose, k = id * 100 + c; if (cimas[k]) return cimas[k]; const d = pixeles(id, c); for (let y = 0; y < 30; y++) { let a = 32, b = -1; for (let x = 0; x < 32; x++) if (d[(y * 32 + x) * 4 + 3] > 99) { a = Math.min(a, x); b = x } let n = 0; for (let x = a; x <= b; x++) if (d[(y * 32 + x) * 4 + 3] > 99) n++; if (n >= 11) return cimas[k] = [Math.round((a + b + 1) / 2), y] } return cimas[k] = [16, 8] }
const gorro = (g, i, x, y, iz) => { if (iz) { g.save(); g.translate(x | 0, 0); g.scale(-1, 1); g.drawImage(IG, i * 26, 0, 26, 20, -13, (y | 0) - 17, 26, 20); g.restore() } else g.drawImage(IG, i * 26, 0, 26, 20, (x | 0) - 13, (y | 0) - 17, 26, 20) }
const vestido = (g, id, dir, pose, x, y) => { heroe(g, id, dir, pose, x, y); if (listo(IG) && id !== 8 && id !== 11) { const [a, b] = cima(id, dir, pose); gorro(g, EP().gorro, (x | 0) + a, (y | 0) + b + 1, dir === 'iz') } }
const FZ = { sienta: 0, guiña: 1, feliz: 2, corre: 3, salta: 7, cae: 8, duerme: 9, golpe: 11 }, ZG = [[18, 6], [18, 6], [18, 6], [25, 8], [25, 7], [25, 7], [25, 8], [25, 6], [25, 9], [22, 15], [22, 16], [23, 12]]
const dora = () => tes.size >= TES.length
const zorrito = (g, f, x, y, iz, oro = dora()) => { g.save(); g.translate((x | 0) + (iz ? 34 : 0), y | 0); if (iz) g.scale(-1, 1); g.drawImage(IF, f * 34, oro ? 28 : 0, 34, 28, 0, 0, 34, 28); if (listo(IG)) gorro(g, EP().gorro, ZG[f][0], ZG[f][1] + 1); g.restore() }
const letra = (g, s, x, y, c = '#fff', z = 10, al = 'left') => { g.font = z + 'px Pixel'; g.textAlign = 'left'; const w = Math.round(g.measureText(s).width), q = z / 10; x = Math.round(al === 'center' ? x - w / 2 : al === 'right' ? x - w : x); g.fillStyle = '#0b1a11'; for (const [a, b] of [[q, 0], [-q, 0], [0, q], [0, -q], [q, q]]) g.fillText(s, x + a, y + b); g.fillStyle = c; g.fillText(s, x, y); return w }

/* tesoros: siete escondites entre las dos paginas; juntos abren la sala secreta */
const TES = ['luna', 'zorro', 'carrera', 'cartel', 'taller', 'consola', 'desfile'], GEMA = ['#eafbf0', '#35c176', '#ff6a4a', '#ffcf4a', '#ff8fb0', '#6fd0ff', '#b565e0'], tes = new Set(guar.lee('tesoros', []).filter(n => TES.includes(n)))
const brinda = D.createElement('div'); brinda.id = 'brinda'; brinda.setAttribute('role', 'status'); D.body.append(brinda); let quita
const avisa = (s, c) => { clearTimeout(quita); brinda.textContent = s; brinda.style.setProperty('--g', c); brinda.classList.add('ve'); quita = setTimeout(() => brinda.classList.remove('ve'), 5200) }
const halla = n => { if (tes.has(n)) return; tes.add(n); guar.pon('tesoros', [...tes]); avisa(dora() ? T.todos : T.tesoro.replace('#', tes.size + '/' + TES.length), GEMA[TES.indexOf(n)]); D.dispatchEvent(new Event('tesoro')) }
/* ---------- portada: cuatro mundos que se turnan, con la hora y la epoca de la visita, y la carrera ---------- */
const bichos = []   // los que dibuja la visita en el taller
const bicho = (g, b, x, y, iz) => { g.save(); g.translate(x | 0, y | 0); if (iz) { g.translate(16, 0); g.scale(-1, 1) } g.drawImage(b, 0, 0); g.restore() }
/* cielos: noche, amanecer, dia, atardecer. nat: la hora para la que estan pensados los colores de s; sd: los de dia */
const MUNDOS = [
  { n: 'lago', nat: 0, cielos: [['#081510', '#0a1a14', '#0c211a', '#0f2a21', '#13352a', '#194335', '#205442'], ['#1c2450', '#33356e', '#57467f', '#86598a', '#bb7590', '#e69c95', '#f9cda8'], ['#225a9c', '#2c6aac', '#3d7dbb', '#5897cb', '#7cb4db', '#a4d0e8', '#cdeaf3'], ['#1a1c44', '#2f2a5e', '#533870', '#84486f', '#b95f68', '#e08a62', '#f6c07a']], s: [[.19, 46, '#1f5141', '#5fae8c', 5], [.12, 30, '#17402f', '#357a5d', 9], [0, 13, '#0e281d', '', 3]], sd: [['#6f9fbb', '#f2fbff'], ['#4a7f98', '#cfe8f2'], ['#2f6270', '']], borde: ['#d9f4ef', '#93cfd6'], suelo: ['#8fcfdb', '#9ed8e2', '#aee0e9', '#bfe9f2'], luz: '#e4f8fb', ref: .22, aurora: 1, hueco: 26 },
  { n: 'bosque', nat: 3, cielos: [['#070c1c', '#0b1428', '#101e34', '#162a40', '#1e394a', '#294b52', '#375f58'], ['#23305a', '#3d4473', '#645a86', '#947390', '#c69092', '#ecb593', '#fbdca8'], ['#25679a', '#3579ab', '#4c91bc', '#69aaca', '#8bc4d4', '#b1dad6', '#d6ecd4'], ['#1a1030', '#2a1640', '#47204c', '#6d2c4e', '#9a4048', '#c96544', '#eb9a4c']], s: [[.2, 60, '#5c2f45', '#87434a', 21], [.13, 34, '#3d2338', '#5a3040', 22], [0, 9, '#22172a', '', 23]], sd: [['#6aa38c', '#94c9a4'], ['#43805c', '#63a572'], ['#2a5a3e', '']], borde: ['#7fae4a', '#4f8038'], suelo: ['#3f6d35', '#4b7c3a', '#5a8c40', '#6a9c47'], luz: '#8fc05a', ref: 0, hueco: 14 },
  { n: 'volcan', nat: 0, cielos: [['#0d0810', '#170b14', '#250e18', '#3a121a', '#56181a', '#7a2419', '#a5391a'], ['#1c1226', '#301a30', '#4c2236', '#702e38', '#9a4238', '#c65e3a', '#ec8a46'], ['#3a2c3e', '#4f3843', '#694848', '#875a4c', '#a67050', '#c48c5c', '#dfae72'], ['#160a16', '#2a0f1e', '#481724', '#702226', '#9c3324', '#cc4c22', '#f0762a']], s: [[.16, 38, '#2a1219', '#4a1c1e', 31], [.1, 22, '#1e0e14', '#38161a', 32], [0, 11, '#130a0f', '', 33]], sd: [['#4e3036', '#7a4a42'], ['#38222a', '#573436'], ['#22151c', '']], borde: ['#ff9a3a', '#d8481c'], suelo: ['#241a22', '#2c2028', '#35272f', '#3f2f37'], luz: '#ff7a2a', crater: 1, ref: 0, hueco: 40 },
  { n: 'costa', nat: 3, cielos: [['#050a20', '#0a1230', '#101c42', '#182a54', '#223c68', '#30527c', '#446c90'], ['#1e2c5c', '#3a4478', '#645f90', '#9678a0', '#c894a0', '#eeb69c', '#fddcac'], ['#1a68ac', '#287abb', '#3f8fc9', '#5ca8d6', '#82c2e2', '#aedcea', '#d6f0ec'], ['#0c1636', '#152350', '#28346c', '#4a4486', '#7c5796', '#b66e97', '#ee9a8c']], s: [[.11, 70, '#4b4a86', '#6d62a0', 41], [.05, 44, '#363a72', '', 42]], sd: [['#6fa8b8', '#98c8c8'], ['#3f8088', '']], mar: ['#2f5fa0', '#3f7fb8', '#59a3c8'], borde: ['#f3e2b0', '#cfe9e4'], suelo: ['#d9b884', '#e2c592', '#ead1a0', '#f1ddb0'], luz: '#fbeecb', ref: .16, hueco: 44 }]
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16)
const IW = img('mundos.png'), bosques = {}
const bosque = c => {   // los arboles del bosque, en rosa de primavera o en verde de verano
  if (bosques[c]) return bosques[c]; const w = cv(204, 36), g = w.getContext('2d'); g.drawImage(IW, 0, 36, 204, 36, 0, 0, 204, 36); const d = g.getImageData(0, 0, 136, 36), p = d.data
  for (let i = 0; i < p.length; i += 4) { const y = i / 544 | 0, m = Math.max(p[i], p[i + 1], p[i + 2]), n = Math.min(p[i], p[i + 1], p[i + 2]); if (!p[i + 3] || y > 23 || m < 60 || (m - n) / m < .3) continue; const v = m / 255, [a, b] = c === 'rosa' ? ['#8a3560', '#ffc4dc'] : ['#1f5a34', '#9ad65a'], h = mezcla(a, b, Math.min(1, Math.max(0, v * 1.5 - .45))); p[i] = parseInt(h.substr(1, 2), 16); p[i + 1] = parseInt(h.substr(3, 2), 16); p[i + 2] = parseInt(h.substr(5, 2), 16) }
  g.putImageData(d, 0, 0); return bosques[c] = w
}
const ci = $('#lago')
if (ci) {
  const g = ci.getContext('2d'), solo = 'solo' in ci.dataset, MX = 14, cab = ci.parentElement; let W, H, Y, capa = {}, nieve, gente, est, S = { i: solo ? 0 : EP().ini, e: cal.e, h: cal.h }, viejo = null, pasa = 1, reloj = 0, buf, bg, rat = 0, ratv = 0, chispas = [], fugaz = null, rec = 0, J = null, cohete = 0
  const trama = (b, x0, y0, w, h, col, y1) => { const p = cv(4, h), q = p.getContext('2d'); for (let y = 0; y < h; y++) { const v = Math.min(1, y / y1) * (col.length - 1), k = Math.min(col.length - 1, v | 0), f = v - k; for (let x = 0; x < 4; x++) { q.fillStyle = col[Math.min(col.length - 1, k + (f > BAYER[x + 4 * (y & 3)] ? 1 : 0))]; q.fillRect(x, y, 1, 1) } } b.save(); b.translate(x0, y0); b.fillStyle = b.createPattern(p, 'repeat'); b.fillRect(0, 0, w, h); b.restore() }
  const vela = (c, col) => { const o = cv(c.width, c.height); o.getContext('2d').drawImage(c, 0, 0); const b = c.getContext('2d'); b.globalCompositeOperation = 'multiply'; b.fillStyle = col; b.fillRect(0, 0, c.width, c.height); b.globalCompositeOperation = 'destination-in'; b.drawImage(o, 0, 0); b.globalCompositeOperation = 'source-over' }
  const clave = s => s.i + '|' + s.e + '|' + s.h
  const levanta = s => {
    const kk = clave(s); if (capa[kk]) return capa[kk]; const cv = (w, h) => { const c = D.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', { willReadFrequently: true }); return c }; const { i, e, h: ho } = s, M = MUNDOS[i], E = EPOCAS[e], cielo = M.cielos[ho], r = azar(11 + i * 7), w = Math.ceil((W + MX * 2) / 4) * 4, C = { cielo: cv(W, H), lejos: cv(w, H), cerca: cv(w, H), suelo: cv(w, H), arb: [], deco: [], w }, b = C.cielo.getContext('2d'); trama(b, 0, 0, W, Y, cielo, Y)
    const estr = innerWidth < 1000, ax = C.ax = W * (W < 200 ? .87 : .83) | 0, ay = estr && solo ? 12 : Y * (estr ? .73 : .3) | 0, bajo = estr && solo ? 14 : i === 3 ? Y - 14 : i === 1 ? Y * .72 | 0 : Y * (estr ? .71 : .46) | 0
    const disco = (x, y, R, f) => { for (let q = -R; q <= R; q++) for (let p = -R; p <= R; p++) if (p * p + q * q < R * R - 2) { const c = f(p, q); if (c) { b.fillStyle = c; b.fillRect(x + p, y + q, 1, 1) } } }, halo = (x, y, R, c, k) => disco(x, y, R, (p, q) => BAYER[(p & 3) + 4 * (q & 3)] < k ? c : 0)
    if (!M.crater) {
      if (ho === 0) { const R = E.susto && !(estr && solo) ? 17 : 11, z = R / 11, [c1, c2] = E.susto ? ['#ffdf9a', '#f0ae5a'] : ['#eafbf0', '#a9e5bf']; if (E.susto) halo(ax, ay, 24, '#6a4a5a', .35); disco(ax, ay, R, (x, y) => (x + 5 * z) ** 2 + (y + 3 * z) ** 2 < 9 * z * z || (x - 4 * z) ** 2 + (y - 4 * z) ** 2 < 6 * z * z || (x - 3 * z) ** 2 + (y + 5 * z) ** 2 < 3 * z * z ? c2 : c1); C.astro = [ax, ay, R] }
      else if (ho === 2) { halo(ax, ay, 21, cielo[5], .4); disco(ax, ay, 12, (x, y) => x * x + y * y > 100 ? '#ffe07a' : '#fffbe0'); C.astro = [ax, ay, 12] }
      else if (i === 1 && ho === 3) { halo(ax, bajo, 30, '#f0ad5a', .35); disco(ax, bajo, 20, (x, y) => y > 2 && (y & 3) === 0 ? 0 : y < -6 ? '#fff0b0' : '#ffd873'); C.astro = [ax, bajo, 20] }
      else { halo(ax, bajo, 26, ho === 1 ? '#ffd9b8' : '#f7b3a0', .4); disco(ax, bajo, 17, () => ho === 1 ? '#fff2cf' : '#ffe3b8'); C.astro = [ax, bajo, 17] }
    }
    const tono = (c, k, l) => ho === M.nat ? c : ho === 2 ? M.sd[k][l] : c && ho ? mezcla(c, cielo[4], .28) : c
    M.s.forEach(([alto, paso, c0, l0, n], k) => { const c = tono(c0, k, 0), luz = tono(l0, k, 1), p = (k ? C.cerca : C.lejos).getContext('2d'), q = azar(n), A = alto ? H * alto : 14, nn = Math.max(3, Math.round(w / paso)), pa = w / nn, h = Array.from({ length: nn }, () => q()); for (let x = 0; x < w; x++) { const j = x / pa | 0, f = x / pa - j, a = h[j % nn] * (1 - f) + h[(j + 1) % nn] * f, pico = Math.abs(f - .5) * 2, y = Y - A * (.35 + a * .65) - (1 - pico) * A * .35 + (q() * 2 | 0) | 0; p.fillStyle = c; p.fillRect(x, y, 1, Y - y); if (luz) { p.fillStyle = E.nieva && i !== 2 ? '#eaf6fb' : luz; p.fillRect(x, y, 1, Math.max(0, A * .2 - pico * A * .1 + ((x * 7) % 5)) | 0) } } })
    if (M.crater) { const p = C.lejos.getContext('2d'), al = Y * .5 | 0, cx = ax + MX, q = azar(5); C.boca = Y - al; for (let y = 0; y < al; y++) { const m = 9 + y * .85 + Math.sin(y * .3) * 1.5; p.fillStyle = ho === 2 ? '#54343a' : '#331319'; p.fillRect(cx - m | 0, Y - al + y, m * 2 | 0, 1); p.fillStyle = ho === 2 ? '#744a48' : '#4c1d20'; p.fillRect(cx - m | 0, Y - al + y, m * .5 | 0, 1) } for (const v of [-.5, .1, .55]) { let x = cx + v * 8; for (let y = 0; y < al * (.45 + Math.abs(v) * .5); y++) { x += v * .8 + (q() - .5) * 1.6; p.fillStyle = y % 7 < 2 ? '#ffd05a' : '#ff6a24'; p.fillRect(x | 0, Y - al + y, 2, 1) } } p.fillStyle = '#ffb545'; p.fillRect(cx - 9, Y - al, 18, 2) }
    const t = C.suelo.getContext('2d'), nev = E.nieva && (i === 1 || i === 3), su = nev ? M.suelo.map((c, k) => mezcla(c, ['#c3dcec', '#d2e6f2', '#e0eff7', '#edf7fb'][k], .88)) : E.tinte && i !== 2 ? M.suelo.map(c => mezcla(c, E.tinte, .38)) : M.suelo, lz = nev ? '#ffffff' : M.luz
    if (M.mar) { t.fillStyle = M.mar[0]; t.fillRect(0, Y - 13, w, 13); t.fillStyle = M.mar[1]; t.fillRect(0, Y - 9, w, 9); t.fillStyle = M.mar[2]; t.fillRect(0, Y - 4, w, 4) }
    t.fillStyle = nev ? '#ffffff' : M.borde[0]; t.fillRect(0, Y - 3, w, 5); t.fillStyle = nev ? '#b9d6e8' : M.borde[1]; t.fillRect(0, Y + 2, w, 2); trama(t, 0, Y + 4, w, H - Y - 4, su, H - Y - 12)
    t.fillStyle = lz
    if (i === 0) for (let i = 0; i < W / 16; i++) { const x = r() * w | 0, y = Y + 8 + r() * (H - Y - 18) | 0, n = 3 + r() * 8 | 0; for (let k = 0; k < n; k++) t.fillRect(x + k, y - k, 2, 1) }
    else if (i === 1) for (let i = 0; i < W / (nev ? 6 : 3); i++) { const x = r() * w | 0, y = Y + 5 + r() * (H - Y - 8) | 0, z = r(), f = E.arb === 'rosa' ? .6 : .82; t.fillStyle = nev ? '#ffffff' : z < f ? lz : ['#ffd873', '#f6f0d8', '#e8705a', '#ffb0cc'][r() * 4 | 0]; t.fillRect(x, y, nev ? 3 : 1, nev ? 1 : 2); if (!nev) t.fillRect(x + 2, y - 1, 1, 3) }
    else if (i === 2) for (let i = 0; i < W / 26; i++) { let x = r() * w, y = Y + 8 + r() * (H - Y - 16); for (let k = 0; k < 18 + r() * 20; k++) { x += 1; y += (r() - .5) * 2; t.fillStyle = k % 6 < 2 ? '#ffd05a' : M.luz; t.fillRect(x | 0, y | 0, 2, 1) } }
    else for (let i = 0; i < W / 5; i++) { t.fillStyle = r() < .7 ? (nev ? '#c8dcea' : '#cfa973') : lz; t.fillRect(r() * w | 0, Y + 6 + r() * (H - Y - 8) | 0, 1 + (r() * 2 | 0), 1) }
    if (listo(IW)) for (let x = -8; x < w - 20; x += M.hueco * (.5 + r())) { const a = r() < .78, k = a ? r() * 4 | 0 : 4 + (r() * 2 | 0), y = Y - 33 + r() * 3 | 0, pino = i === 1 && E.arb === 'pino', de = i === 1 && !pino && E.arb && a ? bosque(E.arb) : IW; t.drawImage(de, k * 34, de !== IW || pino ? 0 : i * 36, 34, 36, x | 0, y, 34, 36); if (a) C.arb.push([x | 0, y]) }
    if (ho !== M.nat && !M.crater) { const v = ho === 0 ? '#7d8dcb' : i ? 0 : ho === 1 ? '#ffe9ee' : ho === 3 ? '#ffdfca' : 0; if (v) { if (M.nat === 3) { vela(C.lejos, v); vela(C.cerca, v) } vela(C.suelo, v) } }
    const n = Math.max(3, Math.round(W / 62)), q = azar(50 + e * 9 + i); for (let k = 0; k < n; k++) { const a = E.cosas[k % E.cosas.length], alta = [0, 3, 4, 11, 25].includes(a); const x = MX + W * (k + .15 + q() * .7) / n - 18 | 0; if (a >= 0 && !(solo && alta && Math.abs(x + 4 - W / 2) < 40)) C.deco.push({ a, x, y: Y + (alta ? 4 + q() * 9 : 8 + q() * 34) | 0 }) }
    for (const k of ['cielo', 'lejos', 'cerca', 'suelo']) { const c = D.createElement('canvas'); c.width = C[k].width; c.height = H; c.getContext('2d').drawImage(C[k], 0, 0); C[k] = c }   // se pintan en memoria y se pasan ya hechas
    return capa[kk] = C
  }
  const limpia = () => { for (const k in capa) if (!k.endsWith('|' + S.e + '|' + S.h)) delete capa[k] }
  const monta = () => {
    const w0 = ci.clientWidth, e = J && w0 < 700 ? 2 : innerWidth < 700 ? 3 : 4; W = ci.width = Math.ceil(w0 / e); H = ci.height = Math.ceil(ci.clientHeight / e); Y = H - (J ? 62 : !solo && innerWidth < 700 ? 80 : 54); capa = {}; buf = cv(W, H); bg = buf.getContext('2d'); const r = azar(3)
    est = Array.from({ length: W * Y / 420 | 0 }, () => [r() * W | 0, r() * Y * .55 | 0, r() * 6, r()]); nieve = Array.from({ length: W * H / 1500 | 0 }, () => [r() * W, r() * H, .3 + r() * .8, r() * 6])
    const n = Math.max(3, Math.min(7, W / 55 | 0)); gente = Array.from({ length: n }, (_, i) => ({ h: [0, 4, 1, 7, 3, 10, 6][i], m: [0, -1, 1, 2, -1, 4, 5][i], x: W * (i + .4) / n, y: Y + 9 + [16, 4, 22, 9, 19, 5, 13][i], v: 13 + i * 2.3 % 7, d: 0, s: 2 + i * 1.7, z: 0, vz: 0, f: 0 }))
  }
  const escena = (g, s, t, dt) => {
    const M = MUNDOS[s.i], E = EPOCAS[s.e], C = levanta(s), hielo = s.i === 0, noche = s.h === 0, w = C.w, des = (k, f) => Math.round((((rat * k - rec * f - MX) % w) + w) % w), lam = (c, k, f) => { const o = des(k, f); g.drawImage(c, o, 0); g.drawImage(c, o - w, 0) }, px = k => des(k, 1) - w; g.drawImage(C.cielo, 0, 0)
    if (s.h !== 2) for (const [x, y, f, k] of est) { if (s.h && (k < .6 || y > Y * .3)) continue; const a = Math.sin(t * (1 + k) + f); if (a > -.6) { g.fillStyle = a > .75 ? '#fff' : M.cielos[s.h][6]; g.fillRect(x, y, 1, 1); if (a > .9 && k > .85) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3) } } }
    if (M.aurora && noche) for (let c = 0; c < 2; c++) for (let x = 0; x < W; x += 2) { const o = Math.sin(x * .021 + t * .22 + c * 2) * 13 + Math.sin(x * .053 - t * .17) * 6, y = Y * (.2 + c * .13) + o, l = 15 + Math.sin(x * .11 + t * .7 + c) * 8; for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(${c ? '90,214,190' : '80,226,146'},${(.2 - k * .045) * (.6 + .4 * Math.sin(x * .03 - t * .4 + c))})`; g.fillRect(x, y - k * l * .55 | 0, 2, l * .55 | 0) } }
    if (!noche && !M.crater) for (let k = 0; k < 5; k++) { const x = ((k * 97 + t * (3 + k)) % (W + 90)) - 60 | 0, y = Y * (.12 + .11 * ((k * 3) % 5)) | 0, c = M.cielos[s.h]; g.fillStyle = s.h === 2 ? mezcla(c[Math.min(6, y / Y * 7 | 0)], '#ffffff', .42) : c[Math.min(6, (y / Y * 6 | 0) + 2)]; g.fillRect(x, y, 44, 4); g.fillRect(x + 7, y - 3, 24, 3); g.fillRect(x + 12, y + 4, 26, 2) }
    if (fugaz && s.h !== 2) { g.fillStyle = '#fff'; for (let k = 0; k < 9; k++) g.fillRect(fugaz.x - k * 2 | 0, fugaz.y - k | 0, k < 2 ? 2 : 1, 1) }
    lam(C.lejos, 3, .05)
    if (C.boca) { const bx = des(3, .05) - w + MX + C.ax; for (let k = 0; k < 26; k++) { const q = (t * .55 + k * .137) % 1, a = (k * 2.4) % 1.9 - .95; g.fillStyle = q < .35 ? '#ffe08a' : q < .7 ? '#ff7a2a' : '#8a2a1c'; g.fillRect((bx < -30 ? bx + w : bx) + a * q * 34 | 0, C.boca - Math.sin(q * 2.4) * 30 * (1 - Math.abs(a) * .4) | 0, q < .5 ? 2 : 1, q < .5 ? 2 : 1) } }
    lam(C.cerca, 7, .16); lam(C.suelo, 12, 1)
    if (M.mar) { if (s.h !== 2) { g.fillStyle = noche ? '#cfe6e4' : '#ffe3b8'; for (let k = 0; k < 11; k += 2) g.fillRect(C.ax - 8 + (k * 7 + (t * 2 | 0) * 5) % 9, Y - 13 + k, 4 + (k * 3 + (t * 2 | 0)) % 6, 1) } g.fillStyle = noche ? '#7f9cc4' : '#d8f0f0'; for (let k = 0; k < W / 9; k++) { const a = Math.sin(t * 1.6 + k * 2.1); if (a > .1) g.fillRect((k * 23.7 + t * 4) % W | 0, Y - 12 + (k * 5) % 9, 2 + a * 4 | 0, 1) } g.fillStyle = noche ? '#aebfe0' : '#f7fbf4'; const o = Math.sin(t * .9) * 2.4 | 0; for (let x = 0; x < W; x += 2) g.fillRect(x, Y - 4 + o + Math.sin(x * .13 + t) | 0, 2, 1) }
    if (E.luces) { const o = px(12); for (const [x, y] of C.arb) for (let k = 0; k < 5; k++) { const a = (k + x + (t * 2.4 | 0)) % 4; g.fillStyle = a ? E.col[(k + x) % 4] : '#fff'; for (const q of [o, o + w]) if (a !== 1) g.fillRect(x + q + [17, 13, 20, 11, 22][k], y + [9, 14, 17, 21, 24][k], a ? 1 : 2, a ? 1 : 2) } }
    if (E.susto) for (let k = 0; k < 7; k++) { const x = (k * 71 + t * (16 + k * 3)) % (W + 40) - 20 | 0, y = Y * (.16 + .1 * (k * 2 % 5)) + Math.sin(t * 2.2 + k) * 7 | 0, a = t * 9 + k & 1; g.fillStyle = noche ? '#2a1c40' : '#231634'; g.fillRect(x, y, 3, 3); g.fillRect(x - 4, y + (a ? -2 : 1), 4, 2); g.fillRect(x + 3, y + (a ? -2 : 1), 4, 2); g.fillRect(x - 6, y + (a ? -3 : 3), 2, 1); g.fillRect(x + 7, y + (a ? -3 : 3), 2, 1) }
    if (E.globos && listo(IE)) for (let k = 0; k < Math.max(2, W / 90); k++) { const q = (t * (.035 + k % 3 * .012) + k * .37) % 1; g.drawImage(IE, 23 * 36, 0, 36, 44, (k * 83 + 20) % W + Math.sin(t + k * 2) * 6 - 18 | 0, Y - q * (Y + 50) | 0, 36, 44) }
    if (!J && listo(IH) && listo(IM)) {
      const o = px(12) + w - w
      for (const p of [...gente, ...(listo(IE) ? C.deco : [])].sort((a, b) => a.y - b.y)) {
        if (p.a >= 0) { g.fillStyle = 'rgba(15,30,60,.22)'; g.fillRect(p.x + o + 8, p.y - 2, 20, 3); if (M.ref) { g.save(); g.globalAlpha = M.ref; g.translate(0, 2 * p.y); g.scale(1, -1); g.drawImage(IE, p.a * 36, 0, 36, 44, p.x + o, p.y - 43, 36, 44); g.restore() } g.drawImage(IE, p.a * 36, 0, 36, 44, p.x + o, p.y - 43, 36, 44); if ((p.a === 5 || p.a === 6) && Math.sin(t * 9 + p.x) > .2) { g.fillStyle = 'rgba(255,190,80,.13)'; g.fillRect(p.x + o + 4, p.y - 16, 28, 13); g.fillRect(p.x + o + 7, p.y - 19, 22, 19); g.fillRect(p.x + o + 11, p.y - 21, 14, 23) } if (p.a === 0) for (let k = 0; k < 6; k++) if ((k + (t * 2 | 0)) % 3) { g.fillStyle = E.col[k % 4]; g.fillRect(p.x + o + [18, 14, 21, 11, 24, 17][k], p.y - 43 + [11, 18, 20, 27, 28, 33][k], 2, 2) } continue }
        const an = p.f > 0 ? 8 + (t * 6 & 1) : p.d && hielo ? POSE.desliza : (t * 7 * (p.d ? 1.7 : 1) + p.v | 0) % 4, am = p.d && hielo ? 14 + (t * 6 & 1) : (t * 9 + p.v | 0) % 6, di = p.f > 0 ? 'ab' : 'de', z = p.z | 0, zm = Math.max(0, p.z * .7) | 0
        const pinta = (gg, y0) => { if (p.b) bicho(gg, p.b, p.x + 8, y0 - 15 - (t * 7 + p.v & 1)); else { if (p.m >= 0) masc(gg, p.m, 1, am, p.x - 25, y0 - 27); vestido(gg, p.h, di, an, p.x, y0 - 34) } }
        g.fillStyle = 'rgba(15,30,60,.28)'; g.fillRect(p.x + 9 | 0, p.y - 2, 14, 3); if (M.ref) { g.save(); g.globalAlpha = M.ref; g.translate(0, 2 * p.y - 1 + z | 0); g.scale(1, -1); pinta(g, p.y); g.restore() }
        if (p.b) bicho(g, p.b, p.x + 8, p.y - 15 - z - (t * 7 + p.v & 1)); else { if (p.m >= 0) masc(g, p.m, 1, am, p.x - 25, p.y - 27 - zm); vestido(g, p.h, di, an, p.x, p.y - 34 - z) }
        if (p.d) { g.fillStyle = hielo ? '#fff' : M.luz; for (let k = 0; k < 6; k++) g.fillRect(p.x + 6 - k * 6 - Math.random() * 4 | 0, p.y - 1 - Math.random() * 3 | 0, hielo ? 3 : 2, 1) }
      }
      if (E.susto && listo(IE)) for (let k = 0; k < 2; k++) { const x = (k * W * .55 + t * (k ? 9 : 7)) % (W + 60) - 45 | 0; g.globalAlpha = .55 + .2 * Math.sin(t * 1.4 + k * 2); g.drawImage(IE, 8 * 36, 0, 36, 44, x, Y - 40 + k * 14 + Math.sin(t * 1.8 + k * 3) * 6 | 0, 36, 44); g.globalAlpha = 1 }
    }
    if (E.mari && s.h && !M.crater) for (let k = 0; k < 4; k++) { const x = (k * 97 + t * 11 + Math.sin(t * 1.3 + k) * 22) % (W + 20) - 10 | 0, y = Y - 6 - k * 9 + Math.sin(t * 2.3 + k * 2) * 9 | 0, a = Math.sin(t * 15 + k) > 0 ? 3 : 1; g.fillStyle = ['#ffcf5a', '#ff8fb0', '#fff7ea', '#b48af0'][k]; g.fillRect(x - a, y, a, 3); g.fillRect(x + 1, y, a, 3); g.fillStyle = '#2a2447'; g.fillRect(x, y - 1, 1, 4) }
    if (E.luci && noche) for (let k = 0; k < 16; k++) { const a = Math.sin(t * 1.7 + k * 2.6); if (a > 0) { g.fillStyle = a > .6 ? '#f4ffae' : '#a6d45a'; g.fillRect((k * 53 + Math.sin(t * .6 + k) * 16 + W) % W | 0, Y - 18 + (k * 17) % 50 + Math.sin(t * .9 + k * 2) * 6 | 0, a > .8 ? 2 : 1, a > .8 ? 2 : 1) } }
    const cae = M.crater && E.cae !== 'corazones' && E.cae !== 'confeti' ? 'ascuas' : E.cae
    for (const n of nieve) {
      const gr = n[2] > .85 ? 2 : 1, x = n[0] | 0, y = n[1] | 0, sw = Math.sin(t * 2 + n[3])
      if (cae === 'nieve') { g.fillStyle = '#fff'; g.fillRect(x, y, gr, gr) }
      else if (cae === 'hojas' || cae === 'petalos') { g.fillStyle = cae === 'petalos' ? (n[2] > .7 ? '#ffc4dc' : '#ff9cc0') : n[2] > .7 ? '#ffb04a' : n[2] > .5 ? '#e8653a' : '#ffe58a'; g.fillRect(n[0] + sw * 5 | 0, y, gr + (Math.sin(t * 5 + n[3]) > 0 ? 1 : 0), gr) }
      else if (cae === 'ascuas') { g.fillStyle = Math.sin(t * 7 + n[3]) > 0 ? '#ffcf5a' : '#ff6a24'; g.fillRect(x, H - y, gr, gr) }
      else if (cae === 'corazones') { if (n[2] > .55) { g.fillStyle = n[2] > .8 ? '#ff4f78' : '#ffb0c4'; const a = n[0] + sw * 4 | 0; g.fillRect(a, y, 2, 2); g.fillRect(a + 3, y, 2, 2); g.fillRect(a, y + 1, 5, 2); g.fillRect(a + 1, y + 3, 3, 1); g.fillRect(a + 2, y + 4, 1, 1) } }
      else if (cae === 'confeti') { g.fillStyle = E.col[(n[3] * 3 | 0) % 4]; const a = Math.sin(t * 6 + n[3] * 5) > 0; g.fillRect(n[0] + sw * 3 | 0, y, a ? 2 : 1, a ? 1 : 2) }
      else if (n[2] > .75) { g.fillStyle = '#ffe9c8'; g.fillRect(x, y, 1, 1) }
    }
  }
  const revienta = (x, y, n, col, f = 120, g0 = 160) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.3, v = f * (.35 + Math.random() * .65); chispas.push({ x, y, a: Math.cos(a) * v, b: Math.sin(a) * v, v: .5 + Math.random() * .6, c: col[k % col.length], g: g0 }) } }
  const pinta = (t, dt) => {
    if (!W || (parado && dt && !J)) return
    rat += ((J ? 0 : ratv) - rat) * Math.min(1, dt * 4)
    if (J) paso(dt)
    if (!J) for (const p of gente) { p.s -= dt; if (p.s < 0) { p.d = p.d ? 0 : 1; p.s = p.d ? 1.1 : 3 + Math.random() * 5 } p.f = Math.max(0, p.f - dt); if (!p.f) p.x += p.v * (p.d ? (S.i ? 2.6 : 5) : 1) * dt; p.vz -= 260 * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz = 0 } if (p.x > W + 40) { p.x = -60; if (bichos.length && Math.random() < .5) p.b = bichos[Math.random() * bichos.length | 0]; else { p.b = null; p.h = Math.random() * 12 | 0 } } }
    const ar = J && !J.fin ? J.v * .5 : 0; for (const n of nieve) { n[1] += n[2] * 16 * dt; n[0] += (Math.sin(t + n[3]) * 6 - ar * n[2]) * dt; if (n[1] > H) { n[1] = -2; n[0] = Math.random() * W } if (n[0] < 0) n[0] += W }
    if (fugaz) { fugaz.x += 150 * dt; fugaz.y += 75 * dt; if (fugaz.y > Y * .6) fugaz = null } else if (dt && Math.random() < dt / 5) fugaz = { x: Math.random() * W * .7, y: 4 + Math.random() * 20 }
    if (EPOCAS[S.e].fuegos && dt && (cohete -= dt) < 0) { cohete = .5 + Math.random() * .8; const c = ['#ffcf4a', '#ff5a7a', '#6fd0ff', '#a6f07a', '#e0b0ff'][Math.random() * 5 | 0]; revienta(W * (.06 + Math.random() * .88), Y * (.12 + Math.random() * .5), 30, [c, '#fff', c], 62, 34) }
    escena(g, S, t, dt)
    if (viejo) { pasa += dt * .9; if (pasa >= 1 || (parado && !J)) { viejo = null; limpia() } else { escena(bg, viejo, t, 0); const L = 8; for (let y = 0; y < H; y += L) for (let x = 0; x < W; x += L) if (BAYER[(x / L & 3) + 4 * (y / L & 3)] * .45 + x / W * .55 > pasa) g.drawImage(buf, x, y, L, L, x, y, L, L) } }
    if (J) corre(t)
    for (const c of chispas) { c.x += c.a * dt; c.y += c.b * dt; c.b += c.g * dt; c.v -= dt; g.fillStyle = c.c; const k = c.v < .25 ? 1 : 2; g.fillRect(c.x | 0, c.y | 0, k, k) } chispas = chispas.filter(c => c.v > 0)
    if (!solo && !parado && !J && (reloj += dt) > 13) cambia({ i: (S.i + 1) % MUNDOS.length })
  }
  const pun = [...D.querySelectorAll('.mundos [data-m]')], marca = () => { pun.forEach((b, k) => b.setAttribute('aria-pressed', k === S.i)); if (no) { no.textContent = T.epocas[S.e]; ho.setAttribute('aria-label', T.cambia + ': ' + T.horas[S.h]); reloja() } }
  const no = $('#epoca'), ho = $('#hora'), cambia = q => { reloj = 0; const n = { ...S, ...q }; if (clave(n) === clave(S)) return; viejo = S; S = n; pasa = 0; cal.e = S.e; cal.h = S.h; marca(); D.dispatchEvent(new Event('epoca')); if (parado && !J) { viejo = null; limpia(); pinta(0, 0) } }
  const reloja = () => { const c = ho.firstElementChild, b = c.getContext('2d'); b.clearRect(0, 0, 14, 14); const d = (x, y, r, c) => { b.fillStyle = c; for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) if (p * p + q * q <= r * r + 1) b.fillRect(x + p, y + q, 1, 1) }; if (S.h === 0) { d(6, 7, 5, '#eafbf0'); b.globalCompositeOperation = 'destination-out'; d(9, 5, 4, '#000'); b.globalCompositeOperation = 'source-over' } else { const y = S.h === 2 ? 7 : 9; d(7, y, S.h === 2 ? 3 : 4, S.h === 1 ? '#ffd9b8' : S.h === 3 ? '#ff9a5a' : '#ffcf4a'); if (S.h === 2) for (const [a, e] of [[7, 0], [7, 13], [0, 7], [13, 7], [2, 2], [12, 2], [2, 12], [12, 12]]) b.fillRect(a, e, 1, 1); else { b.clearRect(0, 9, 14, 5); b.fillStyle = '#eafbf0'; b.fillRect(0, 9, 14, 1); b.fillRect(3, 11, 8, 1); b.fillStyle = '#eafbf0'; for (let k = 0; k < 3; k++) b.fillRect(7 - (S.h === 1 ? k : 2 - k), k, 1 + 2 * (S.h === 1 ? k : 2 - k), 1) } } }
  pun.forEach((b, k) => b.onclick = () => cambia({ i: k }))
  if (no) { const va = d => { const e = (S.e + d + EPOCAS.length) % EPOCAS.length; cambia({ e, h: EPOCAS[e].mo, i: EPOCAS[e].ini }) }; $('#antes').onclick = () => va(-1); $('#luego').onclick = () => va(1); ho.onclick = () => cambia({ h: (S.h + 1) % 4 }) } marca()
  const arranca = () => { if (!anda) { anda = 1; bucle(ci, () => J ? 60 : 30, pinta) } }
  const pau = $('#pausa'); if (pau) { const ro = () => { pau.setAttribute('aria-pressed', parado); pau.setAttribute('aria-label', parado ? T.sigue : T.pausa) }; pau.onclick = () => { parado = !parado; ro(); if (!parado) arranca() }; ro() }
  cab.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') ratv = -(e.clientX / innerWidth - .5) * 2 })
  cab.addEventListener('pointerdown', e => {
    if (e.target.closest('a,button') || !W) return; if (J) { if (!J.fin) { e.preventDefault(); brinca() } return } const q = ci.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * W, y = (e.clientY - q.top) / q.height * H, a = levanta(S).astro
    if (a && (a[0] - x) ** 2 + (a[1] - y) ** 2 < (a[2] + 7) ** 2) { halla('luna'); if (!parado) revienta(a[0], a[1], 30, ['#fff', '#ffcf4a', '#7be3a6'], 90) } if (parado) return
    for (const p of gente) { const d = Math.abs(p.x + 16 - x); if (d < 46 && y > Y - 50 && p.z < 2) { p.vz = 105 - d; p.f = .9 } } if (EPOCAS[S.e].fuegos && y < Y) revienta(x, y, 36, ['#ffcf4a', '#fff', '#ff5a7a'], 70, 34); else for (let k = 0; k < 14; k++) chispas.push({ x, y, a: (Math.random() - .5) * 120, b: -Math.random() * 90, v: .4 + Math.random() * .4, g: 160, c: ['#fff', ...EPOCAS[S.e].col][k % 5] })
  })
  /* carrera: el zorro cruza los mundos; un toque salta, otro en el aire repite */
  const tallas = {}, talla = (im, x, y, w, h) => { const k = im.src + x + ',' + y; if (tallas[k]) return tallas[k]; const c = cv(w, h), b = c.getContext('2d', { willReadFrequently: true }); b.drawImage(im, x, y, w, h, 0, 0, w, h); const d = b.getImageData(0, 0, w, h).data; let a = w, z = 0, t = h; for (let q = 0; q < h; q++) for (let p = 0; p < w; p++) if (d[(q * w + p) * 4 + 3] > 99) { a = Math.min(a, p); z = Math.max(z, p); t = Math.min(t, q) } return tallas[k] = [a, z - a + 1, h - t] }
  const fin = $('#fin'), SU = () => Y + 30
  const prepara = () => { rec = 0; J = { d: 0, v: 105, z: 0, vz: 0, sal: 0, obs: [], mon: [], prox: W * .9, m: 0, fin: 0, t: 0, ini: S.i, rec: guar.lee('record', 0), pide: 0, x: Math.max(8, W * .13) | 0 }; J.vm = Math.min(235, 60 + W * .6); fin.hidden = true }
  const empieza = () => { J = {}; jugando = true; cab.classList.add('jugando'); scrollTo({ top: 0, behavior: 'instant' }); monta(); prepara(); chispas = []; viejo = null; if (D.activeElement) D.activeElement.blur(); setTimeout(() => { for (let k = 1; k < 4; k++) setTimeout(() => J && levanta({ ...S, i: (S.i + k) % 4 }), 300 * k) }, 300); arranca(); D.dispatchEvent(new Event('carrera')) }
  const sal = () => { J = null; jugando = false; rec = 0; fin.hidden = true; cab.classList.remove('jugando'); viejo = null; chispas = []; monta(); pinta(0, 0); $('#corre').focus({ preventScroll: true }); D.dispatchEvent(new Event('carrera')) }
  const brinca = () => { if (!J || J.fin) return; if (J.sal < 2) { J.vz = J.sal ? 205 : 245; J.sal++; J.pide = 0; if (J.z > 2) revienta(J.x + 14, SU() - J.z, 6, ['#fff', '#7be3a6'], 50) } else J.pide = .12 }
  const siembra = () => {
    const E = EPOCAS[S.e], T1 = Math.random(), ve = Math.random() < .5 && J.d > 900; let o
    if (ve && (E.susto || E.mari)) { o = { im: IE, sx: (E.susto ? 9 : 18) * 36, sy: 0, w: 36, h: 44, vuela: 34, ox: 6, an: 24, al: 14 } }
    else { const [im, sx, sy, w, h] = T1 < .42 ? [IW, (4 + (Math.random() * 2 | 0)) * 34, S.i * 36, 34, 36] : [IE, E.obst[Math.random() * E.obst.length | 0] * 36, 0, 36, 44], [ox, an, al] = talla(im, sx, sy, w, h); o = { im, sx, sy, w, h, ox, an, al } }
    o.x = W + 10; J.obs.push(o); if (Math.random() < .3 && J.d > 1500 && !o.vuela && o.al < 24) J.obs.push({ ...o, x: o.x + o.an + 3 })
    const n = 3 + Math.random() * 3 | 0, arco = !o.vuela && Math.random() < .6, x0 = arco ? o.x + 18 - (n - 1) * 9 : o.x + 80; for (let k = 0; k < n; k++) J.mon.push({ x: x0 + k * 18, z: arco ? 46 - Math.abs(k - (n - 1) / 2) * 9 : 12 })
    J.prox = J.d + J.v * (.95 + Math.random() * .85) + 26
  }
  const paso = dt => {
    if (J.fin) { J.fin += dt; J.vz -= 620 * dt; J.z = Math.max(0, J.z + J.vz * dt); if (J.fin > .8 && fin.hidden) { fin.hidden = false; fin.querySelector('b').textContent = J.nuevo ? T.nuevo : T.casi; fin.querySelector('p').textContent = `${J.met} m · ${T.record}: ${guar.lee('record', 0)} m · ${T.monedas}: ${J.m}`; fin.querySelector('button').focus({ preventScroll: true }) } return }
    J.t += dt; J.v = Math.min(J.vm, J.v + dt * 3.2); J.d += J.v * dt; rec = J.d; J.pide -= dt; J.vz -= 640 * dt; J.z += J.vz * dt; if (J.z <= 0) { J.z = 0; J.vz = 0; J.sal = 0; if (J.pide > 0) brinca() }
    for (const o of [...J.obs, ...J.mon]) o.x -= J.v * dt; J.obs = J.obs.filter(o => o.x > -50); J.mon = J.mon.filter(o => o.x > -20 && !o.ya); if (J.d > J.prox) siembra()
    for (const m of J.mon) if (Math.abs(m.x - J.x - 19) < 15 && Math.abs(m.z - J.z - 6) < 17) { m.ya = 1; J.m++; revienta(m.x, SU() - m.z - 6, 5, ['#ffcf4a', '#fff'], 55) }
    J.met = J.d / 12 | 0; if (J.met >= 300) halla('carrera'); const i = (J.ini + (J.met / 150 | 0)) % 4; if (i !== S.i) cambia({ i })
    for (const o of J.obs) { const a = o.x + o.ox + 3, b = a + o.an - 6; if (J.x + 27 > a && J.x + 9 < b && (o.vuela ? J.z + 18 > o.vuela && J.z < o.vuela + o.al - 4 : J.z < o.al - 6)) { J.fin = .01; J.vz = 130; revienta(J.x + 24, SU() - J.z - 12, 24, ['#fff', '#ffcf4a', '#ff6a4a'], 110); if (J.met > J.rec) { J.nuevo = 1; guar.pon('record', J.met) } break } }
  }
  const corre = t => {
    const y = SU(), rx = J.x + (J.rec * 12 - J.d); if (J.rec > 20 && rx < W + 10 && rx > -20) { g.fillStyle = '#0b1a11'; g.fillRect(rx | 0, y - 40, 3, 40); g.fillStyle = '#ffcf4a'; g.fillRect(rx + 3 | 0, y - 40 + (Math.sin(t * 6) > 0 ? 1 : 0), 14, 9) }
    for (const o of J.obs) { g.fillStyle = 'rgba(15,20,50,.3)'; g.fillRect(o.x + o.ox | 0, y - 2, o.an, 3); const vu = o.vuela ? (Math.sin(t * 16) > 0 ? 36 : 0) : 0; g.drawImage(o.im, o.sx + vu, o.sy, o.w, o.h, o.x | 0, y - o.h + 1 - (o.vuela ? o.vuela - 10 + Math.sin(t * 5) * 2 : 0) | 0, o.w, o.h) }
    for (const m of J.mon) cosa(g, 10 + (t * 8 + m.x / 18 | 0) % 4, m.x - 16, y - m.z - 22)
    const k = J.z / 60; g.fillStyle = 'rgba(15,20,50,.35)'; g.fillRect(J.x + 7 + k * 5 | 0, y - 2, 22 - k * 10 | 0, 3)
    zorrito(g, J.fin ? FZ.golpe : J.z > 0 ? (J.vz > 0 ? FZ.salta : FZ.cae) : 3 + (J.d / 13 | 0) % 4, J.x, y - 27 - J.z)
    if (!J.z && !J.fin) { g.fillStyle = MUNDOS[S.i].luz; for (let k = 0; k < 4; k++) g.fillRect(J.x + 4 - Math.random() * 14 | 0, y - Math.random() * 5 | 0, 2, 1) }
    letra(g, (J.met || 0) + ' m', 8, 18, '#fff', 20); cosa(g, 10, W / 2 - 24, -14); letra(g, '' + J.m, W / 2 + 4 | 0, 17, '#ffcf4a'); if (J.t < 3.2 && !J.fin) { const a = T.salta.split('|'); a.forEach((l, i) => letra(g, l, W / 2, Y * .45 + i * 14 | 0, '#fff', 10, 'center')) }
  }
  if (fin) {
    $('#corre').onclick = empieza; $('#otra').onclick = () => { prepara(); chispas = [] }; $('#sal').onclick = $('#deja').onclick = sal
    addEventListener('keydown', e => { if (!J) return; if (e.key === 'Escape') { sal(); return } if (J.fin || e.target.closest && e.target.closest('button')) return; if ([' ', 'ArrowUp', 'w', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) brinca() } }); const suelta = () => { if (J && J.vz > 95) J.vz = 95 }; addEventListener('keyup', e => { if (J && !J.fin && [' ', 'ArrowUp', 'w', 'Enter'].includes(e.key)) suelta() }); cab.addEventListener('pointerup', suelta)
    new IntersectionObserver(e => { if (!e[e.length - 1].isIntersecting && J) sal() }).observe(ci)
  }
  let an = innerWidth, anda = !quieto; const pon = () => { monta(); if (J) prepara(); pinta(0, 0) }; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; pon() } })
  Promise.all([D.fonts.load('10px Pixel').catch(() => 0), ...[IH, IM, IW, IE, IG, IF, IC].map(i => i.decode().catch(() => 0))]).then(() => { pon(); if (!solo && !quieto) setTimeout(() => { for (let i = 0; i < 4; i++) setTimeout(() => W && levanta({ ...S, i }), 250 * i) }, 1200) }); if (!quieto) bucle(ci, () => J ? 60 : 30, pinta)
  if (location.hash === '#prueba') window.portada = { salta: brinca, estado: () => ({ S, J, W, H, Y }), epocaDe, horaDe, pinta }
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
    for (let x = 0; x < W + 10; x += 13) { const y = 5 + Math.sin(x * .045) ** 2 * 7 | 0; g.fillStyle = '#0b1a11'; g.fillRect(x, y - 2, 13, 1); const on = (x / 13 + (t * 3 | 0)) % 3 < 2; g.fillStyle = on ? EP().col[x / 13 % 4] : '#2a4436'; g.fillRect(x + 4, y - 1, 3, 4) }
    if (listo(IZ)) for (let i = 1; i < N; i++) { const x = (cx(i - 1) + cx(i)) / 2 - 11 | 0; if (cx(i) - cx(i - 1) > 80) { g.globalAlpha = Math.sin(t * 2 + i * 9) > -.97 ? 1 : .35; g.drawImage(IZ, x, 38, 22, 22); g.globalAlpha = 1 } }
    for (let i = 0; i < N; i++) maq(i, t)
    for (const p of gente) {
      if (p.mira > 0) { p.mira -= dt; if (p.mira <= 0) p.o = Math.random() * W } else { const a = p.o - p.x; if (Math.abs(a) < 2) { p.mira = 1.5 + Math.random() * 3; p.d = Math.abs(p.x - cx(0)) < 34 ? 'ar' : 'ab'; if (Math.random() < .45) p.sig = cx(0) + (Math.random() - .5) * 44 } else { p.d = a > 0 ? 'de' : 'iz'; p.x += Math.sign(a) * 17 * dt } }
      if (p.sig && p.mira <= 0) { p.o = p.sig; p.sig = 0 }
    }
    for (const p of [...gente].sort((a, b) => a.y - b.y)) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(p.x - 7 | 0, p.y - 2, 14, 3); if (p.b) bicho(g, p.b, p.x - 8, p.y - 16 - (Math.abs(Math.sin(t * (p.mira > 0 ? 3 : 8) + p.y)) * 4 | 0), p.d === 'iz'); else vestido(g, p.h, p.d, p.mira > 0 ? (p.d === 'ab' ? 8 + (t * 3 + p.y & 1) : POSE.respira) : (t * 7 + p.y | 0) % 4, p.x - 16, p.y - 34) }
  }
  const elige = i => { sel = i; bot.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('#f-juego').hidden = i > 0; $('#f-libre').hidden = i === 0; if (quieto) pinta(0, 0) }
  bot.forEach((b, i) => b.onclick = () => elige(i)); let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; monta(); pinta(0, 0) } })
  sa.onclick = e => { const q = sa.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * W, y = (e.clientY - q.top) / q.height * H; for (let i = 1; i < N; i++) if (Math.abs(x - (cx(i - 1) + cx(i)) / 2) < 16 && y > 32 && y < 66 && cx(i) - cx(i - 1) > 80) halla('cartel') }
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
  $('#suelta').onclick = () => { if (px.every(v => v < 0)) { av.textContent = T.vacio; return } const b = cv(K, K), h = b.getContext('2d'); px.forEach((v, i) => { if (v >= 0) { h.fillStyle = P[v]; h.fillRect(i % K, i / K | 0, 1, 1) } }); bichos.push(b); if (bichos.length > 8) bichos.shift(); if (bichos.entra) bichos.entra(b); if (bichos.desfila) bichos.desfila(b); av.textContent = T.dentro; halla('taller') }
  suerte()
}

/* ---------- desfile sobre el pie ---------- */
const de = $('#desfile')
if (de) {
  const g = de.getContext('2d'), H = 46; let W, fila = []
  const monta = () => { const e = innerWidth < 700 ? 2 : 3; W = Math.ceil(de.clientWidth / e); de.width = W; de.height = H; const n = Math.ceil((W + 60) / 44); fila = Array.from({ length: n }, (_, i) => fila[i] || (i % 3 === 2 ? { m: i / 3 % 6 | 0 } : { h: i * 5 % 12 })); fila[1] = { z: 1 }; fila.forEach((p, i) => p.x = i * 44) }
  const pinta = (t, dt) => { if (!W || !listo(IH) || !listo(IM)) return; g.clearRect(0, 0, W, H); const L = fila.length * 44; for (const p of fila) { p.x += 34 * dt; if (p.x > W + 20) p.x -= L; if (p.x < -60) p.x += L; if (p.z) zorrito(g, 3 + (t * 12 | 0) % 4, p.x, H - 28, 0, true); else if (p.b) bicho(g, p.b, p.x + 8, H - 17 - (Math.abs(Math.sin(t * 8 + p.x * .02)) * 7 | 0)); else if (p.h >= 0) vestido(g, p.h, 'de', (t * 9 + p.h | 0) % 4, p.x, H - 35); else masc(g, p.m, 1, (t * 11 + p.m | 0) % 6, p.x, H - 27) } }
  de.onclick = e => { const q = de.getBoundingClientRect(), x = (e.clientX - q.left) / q.width * W, z = fila.find(p => p.z); if (z && Math.abs(z.x + 17 - x) < 26) halla('desfile') }
  bichos.desfila = b => { const v = fila.filter(p => !p.z && p.x > -10 && p.x < W * .5).sort((a, b) => a.x - b.x)[0] || fila[0]; v.b = b; if (quieto) pinta(0, 0) }
  let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; monta(); if (quieto) pinta(0, 0) } }); Promise.all([IH, IM, IG, IF].map(i => i.decode().catch(() => 0))).then(() => { monta(); pinta(0, 0); if (!quieto) bucle(de, 30, pinta) })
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
    if (pj.c.length) { pj.p += dt * 11; while (pj.p >= 1 && pj.c.length) { pj.p--; const q = pj.c.shift(); pj.x = q % X; pj.y = q / X | 0; for (let i = 0; i < 2; i++) chis.push({ x: pj.x * Q + 6 + Math.random() * 12, y: pj.y * Q + 19 + Math.random() * 4, v: .35 }); if (mapa.mo.includes(q) && !cogidas.has(q)) { cogidas.add(q); nota(880, .06); nota(1320, .1, .06) } if (q === mapa.f) { halla('consola'); modo = 'gana'; tw = 0; pj.c = [];[523, 659, 784, 1047].forEach((f, i) => nota(f, .12, i * .1)) } else if (!pj.c.length) { pj.p = 0; pj.t = .16; nota(130, .06) } } if (!pj.c.length) pj.p = 0 }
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
  const elige = i => { elegido = i; guar.pon('elegido', i); desde = -1; no.textContent = nom[i];[...ca.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); if (quieto) dib(0) }
  const dib = t => { if (!listo(IH)) return; if (desde < 0) desde = t; const q = t - desde; g.clearRect(0, 0, 32, 36); const f = quieto ? 4 : q < 1.4 ? 8 + (q * 5 & 1) : (q * 6 | 0) % 4; heroe(g, elegido, quieto || q < 1.4 ? 'ab' : ['ab', 'de', 'ar', 'iz'][(q - 1.4) / 1.1 % 4 | 0], f, 0, 0) }
  elige(elegido); if (quieto) IH.decode().then(() => dib(0)); else bucle(pe, 24, dib)
}

/* ---------- como nace un juego: seis pasos que avanzan al bajar ---------- */
const na = $('#nacer')
if (na) {
  const g = na.getContext('2d'), li = [...D.querySelectorAll('.pasos li')], W = 160, H = 120, h0 = () => elegido; let paso = 0, k = 0, vk = 0, bordes, orden, pal, cual = -1, tabla
  const mide = () => { let p = 0; li.forEach((l, i) => { if (l.getBoundingClientRect().top < innerHeight * .62) p = i }); const r = li[p].getBoundingClientRect(); vk = quieto ? 1 : Math.min(1, Math.max(0, (innerHeight * .74 - r.top) / (r.height * .72))); if (p !== paso) { paso = p; k = vk > .5 ? 1 : 0; li.forEach((l, i) => l.classList.toggle('ya', i === p)) } }
  const estudia = () => {   // del dibujo del personaje salen el boceto, el orden de pintado y la paleta
    if (cual === h0()) return; cual = h0(); const d = pixeles(cual, POSE.respira), op = (x, y) => x >= 0 && y >= 0 && x < 32 && y < 36 && d[(y * 32 + x) * 4 + 3] > 99, lu = (x, y) => { const i = (y * 32 + x) * 4; return d[i] * .3 + d[i + 1] * .6 + d[i + 2] * .1 }; bordes = []; orden = []; const c = new Map()
    for (let y = 0; y < 36; y++) for (let x = 0; x < 32; x++) if (op(x, y)) { const i = (y * 32 + x) * 4, q = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; c.set(q, (c.get(q) || 0) + 1); orden.push([x, y, q]); if (!op(x - 1, y) || !op(x + 1, y) || !op(x, y - 1) || !op(x, y + 1) || lu(x, y) < 42) bordes.push([x, y]) }
    bordes.sort((a, b) => Math.atan2(a[1] - 16, a[0] - 16) - Math.atan2(b[1] - 16, b[0] - 16)); pal = [...c].sort((a, b) => b[1] - a[1]).map(q => q[0]); orden.sort((a, b) => pal.indexOf(a[2]) - pal.indexOf(b[2]) || a[1] - b[1] || a[0] - b[0])
  }
  const F = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h) }
  const lapiz = (x, y) => { for (let i = 0; i < 16; i++) { F(i < 3 ? '#3a3444' : i < 6 ? '#f0cfa0' : i > 13 ? '#ff8fb0' : '#ffcf4a', x + i, y - i, 4, 2) } }
  const FILA = 4, COL = 6, Q = 24, X0 = 8, Y0 = 16, RO = [[4, 3, 0], [3, 0, 2], [1, 1, 5], [0, 0, 8], [2, 2, 4]], P1 = [[0, 3], [0, 1], [0, 3]], P2 = [[0, 3], [3, 3], [3, 1], [5, 1], [5, 3]]
  const baldosa = (x, y, dy) => { F((x + y) & 1 ? '#8bccef' : '#7fc3ea', X0 + x * Q, Y0 + y * Q + dy, Q, Q); F('#c9ecfb', X0 + x * Q, Y0 + y * Q + dy, Q, 1); F('#a9dcf6', X0 + x * Q + 5, Y0 + y * Q + dy + 14, 6, 1); F('#a9dcf6', X0 + x * Q + 7, Y0 + y * Q + dy + 12, 6, 1) }
  const puerta = (x, y) => { F('#22355f', x + 3, y - 3, 18, 25); F('#f2fbff', x + 4, y - 2, 16, 23); F('#14306b', x + 7, y + 1, 10, 20); F('#6fe3ff', x + 10, y + 6, 4, 8) }
  const ruta = (P, q, c) => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.abs(P[i][0] - P[i - 1][0]) + Math.abs(P[i][1] - P[i - 1][1]); let m = l * Q * q, r = [P[0][0] * Q, P[0][1] * Q, 'ar']; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = (Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])) * Q, s = Math.min(n, m), u = Math.sign(b[0] - a[0]), v = Math.sign(b[1] - a[1]); if (s <= 0) break; for (let j = 0; j < s; j += 6) F(c, X0 + a[0] * Q + 11 + u * j, Y0 + a[1] * Q + 14 + v * j, u ? 4 : 3, v ? 4 : 3); r = [a[0] * Q + u * s, a[1] * Q + v * s, u > 0 ? 'de' : u < 0 ? 'iz' : v > 0 ? 'ab' : 'ar']; m -= n } return r }
  const tablero = (n, t) => { let i = 0; for (let y = 0; y < FILA; y++) for (let x = 0; x < COL; x++, i++) { const q = Math.min(1, Math.max(0, n * 1.9 * 24 / 24 - i / 24)) * 6; const p = Math.min(1, q); if (p > 0) baldosa(x, y, -(1 - p) * (1 - p) * 60 | 0) } RO.forEach(([x, y, r], j) => { const p = Math.min(1, Math.max(0, (n - .55 - j * .06) * 9)); if (p > 0) cosa(g, r, X0 + x * Q - 4, Y0 + y * Q - 6 - (1 - p) * 50) }); if (n > .88) puerta(X0 + 5 * Q, Y0 + 3 * Q) }
  const E = [
    t => { F('#f4ecd6', 0, 0, W, H); for (let y = 10; y < H; y += 10) F('#dcd9d6', 0, y, W, 1); F('#f0a0a0', 14, 0, 1, H); for (let y = 12; y < H; y += 24) F('#0b1a11', 4, y, 5, 5); const n = bordes.length * k | 0; let u = [60, 60]; for (let i = 0; i < n; i++) { const [x, y] = bordes[i]; u = [24 + x * 2, 22 + y * 2]; F(i % 5 ? '#5a5468' : '#817b90', u[0], u[1], 2, 2) } const z = '#5a5468'; if (k > .35) { letra(g, '?', 104, 40, '#e8654a', 20); for (let i = 0; i < Math.min(30, (k - .35) * 90); i += 2) F(z, 96 + i, 62 - Math.sin(i * .2) * 3, 2, 1) } if (k > .7) { F(z, 122, 58, 1, 7); F(z, 124, 59, 1, 5); F(z, 126, 61, 2, 1); for (const [a, b] of [[96, 80], [110, 76], [128, 84]]) { F(z, a, b, 9, 1); F(z, a, b, 1, 8); F(z, a + 9, b, 1, 8); F(z, a, b + 8, 10, 1) } } if (k < 1) lapiz(u[0], u[1]); else lapiz(116, 112) },
    t => { F('#1b2a3a', 0, 0, W, H); for (let y = 0; y < 36; y++) for (let x = 0; x < 32; x++) F((x + y) & 1 ? '#26394c' : '#2b4055', 6 + x * 3, 6 + y * 3, 3, 3); const n = orden.length * k | 0; for (let i = 0; i < n; i++) F(orden[i][2], 6 + orden[i][0] * 3, 6 + orden[i][1] * 3, 3, 3); const u = orden[Math.min(orden.length - 1, n)]; pal.slice(0, 16).forEach((c, i) => { const x = 114 + (i & 1) * 18, y = 8 + (i >> 1) * 13; F(c === u[2] && k < 1 ? '#ffcf4a' : '#0b1420', x - 1, y - 1, 16, 12); F(c, x + 1, y + 1, 12, 8) }); if (k < 1 && t % .4 < .3) { const x = 6 + u[0] * 3, y = 6 + u[1] * 3; F('#fff', x - 1, y - 1, 5, 1); F('#fff', x - 1, y + 3, 5, 1); F('#fff', x - 1, y - 1, 1, 5); F('#fff', x + 3, y - 1, 1, 5) } },
    t => { F('#241a38', 0, 0, W, H); F('#33254e', 0, 58, W, 14); const n = 1.5 + k * 8, f = quieto ? 1 : (t * n | 0) % 4; g.imageSmoothingEnabled = false; F('#1a1230', 58, 66, 44, 4); g.save(); g.translate(48, -3); g.scale(2, 2); if (k > .5) { g.globalAlpha = .22; heroe(g, h0(), 'ab', (f + 3) % 4, -9, 0); heroe(g, h0(), 'ab', (f + 1) % 4, 9, 0); g.globalAlpha = 1 } heroe(g, h0(), 'ab', f, 0, 0); g.restore(); F('#0b0814', 0, 74, W, 46); for (let x = 2; x < W; x += 8) { F('#6a5a90', x, 76, 4, 3); F('#6a5a90', x, 115, 4, 3) } for (let i = 0; i < 4; i++) { const p = Math.min(1, Math.max(0, k * 5 - i)); if (!p) continue; F(i === f ? '#ffcf4a' : '#3a2c5a', 4 + i * 39, 80, 35, 34); F('#5a4688', 5 + i * 39, 81, 33, 32); g.save(); g.beginPath(); g.rect(5 + i * 39, 81, 33, 32); g.clip(); heroe(g, h0(), 'ab', i, 5 + i * 39, 78 + (1 - p) * 34); g.restore() } },
    t => { F('#12304a', 0, 0, W, H); for (let x = 8; x < W; x += 24) F('#1d4566', x, 0, 1, H); for (let y = 16; y < H; y += 24) F('#1d4566', 0, y, W, 1); tablero(k, t); if (k > .94) vestido(g, h0(), 'ab', POSE.respira, X0 - 4, Y0 + 3 * Q - 14) },
    t => { F('#12304a', 0, 0, W, H); tablero(1, t); const q = quieto ? .99 : t / 7 % 1, mal = q < .42, [x, y, d] = mal ? ruta(P1, Math.min(1, q / .32), '#e8483f') : ruta(P2, Math.min(1, (q - .42) / .42), '#14863c'), ll = !mal && q > .84; if (!ll) vestido(g, h0(), d, POSE.desliza, X0 + x - 4, Y0 + y - 14); else vestido(g, h0(), 'ab', 8 + (t * 5 & 1), X0 + x - 4, Y0 + y - 14 - Math.abs(Math.sin(t * 8)) * 4); if (mal && q > .32 || ll) { const c = mal ? '#e8483f' : '#35c176', a = 70, b = 48; F('#0b1a11', a - 4, b - 4, 28, 28); F(c, a - 2, b - 2, 24, 24); for (let i = 0; i < 12; i++) if (mal) { F('#fff', a + 4 + i, b + 4 + i, 3, 3); F('#fff', a + 15 - i, b + 4 + i, 3, 3) } else F('#fff', a + 2 + i, i < 4 ? b + 9 + i : b + 16 - i, 3, 4) } },
    t => { F('#152d21', 0, 0, W, H); for (let y = 0; y < 84; y += 7) for (let x = -(y / 7 & 1) * 8; x < W; x += 16) F((x * 3 + y * 5) % 11 ? '#17301f' : '#1c3a2a', x, y, 15, 6); F('#163a29', 0, 84, W, 36); for (let x = 0; x < W; x += 20) F('#1d4a33', x + ((x / 20) & 1 ? 0 : 0), 84 + (x / 20 & 1) * 12, 20, 12); const on = k > .35, x = 52, y = 12, R = (a, b, w, h, c) => F(c, x + a, y + b, w, h); R(-2, -2, 60, 94, '#0b1a11'); R(0, 0, 56, 90, on ? '#35c176' : '#1c8450'); R(0, 0, 3, 90, '#7be3a6'); R(4, 3, 48, 14, '#0b1a11'); if (on) { R(5, 4, 46, 12, '#eafbf0'); g.font = '10px Pixel'; g.fillStyle = '#14663c'; g.fillText('ZLISKO', x + 28 - (g.measureText('ZLISKO').width >> 1), y + 14) } R(5, 20, 46, 36, '#0b1a11'); g.save(); g.beginPath(); g.rect(x + 7, y + 22, 42, 32); g.clip(); if (on) { R(7, 22, 42, 32, '#7fc3ea'); for (let i = 0; i < 9; i++) R(4 + 60 - (t * 70 + i * 19) % 60, 24 + (i * 7) % 28, 9, 1, '#a9dcf6'); heroe(g, h0(), 'de', POSE.desliza, x + 12, y + 20) } else R(7, 22, 42, 32, k > .28 ? '#fff' : '#0f1a16'); g.restore(); R(-3, 58, 62, 9, '#0b1a11'); R(-2, 59, 60, 6, '#1c8450'); R(11, 53, 4, 5, '#e8483f'); R(34, 60, 4, 3, '#ffcf4a'); R(41, 60, 4, 3, '#eafbf0'); if (k > .5) [[0, 4], [1, 7], [2, 5], [3, 9]].forEach(([i, h]) => { const s = Math.min(1, (k - .5) * 3); vestido(g, h, k > .85 ? 'ab' : i < 2 ? 'de' : 'iz', k > .85 ? 8 + (t * 4 + i & 1) : (t * 7 | 0) % 4, i < 2 ? -40 + s * (42 + i * 20) - 0 : W + 8 - s * (62 - (i - 2) * 20), 80 - (i & 1) * 8 - (k > .85 ? Math.abs(Math.sin(t * 7 + i)) * 4 : 0)) }); if (k > .85) for (let i = 0; i < 24; i++) F(EP().col[i % 4], (i * 37) % W, (t * 30 + i * 29) % H, 2, 2) }]
  const pinta = (t, dt) => { if (!listo(IH) || !listo(IC)) return; mide(); estudia(); k += Math.sign(vk - k) * Math.min(Math.abs(vk - k), dt * 1.6 + (quieto ? 1 : 0)); if (parado && !quieto) t = 0; E[paso](t); F('#0b1a11', 0, 0, W, 1); if (quieto) return }
  li[0].classList.add('ya'); Promise.all([D.fonts.load('10px Pixel'), IH.decode(), IC.decode(), IG.decode()]).then(() => { if (quieto) { pinta(0, 1); addEventListener('scroll', () => pinta(0, 1), { passive: true }) } else bucle(na, 30, pinta) })
}
/* ---------- sala secreta: siete tesoros abren la puerta; dentro hay fiesta ---------- */
const pu = $('#puerta')
if (pu) {
  const g = pu.getContext('2d'), sec = $('#secreta'), H = 150, SU = 100, IJ = img('jefes.png'), IZ = img('icono.svg'), ab = $('#abre'), mu = $('#musica'), pis = [...D.querySelectorAll('.pistas li')]; let W, dentro = dora() && guar.lee('abierta', 0), abre = dentro ? 1 : 0, fondo, brinco = 0
  const estado = () => { pis.forEach((l, i) => { const y = tes.has(TES[i]); l.classList.toggle('ya', y); l.querySelector('em').hidden = !y }); $('#cuenta').textContent = `${tes.size} / ${TES.length}`; ab.hidden = !dora() || dentro; mu.hidden = !dentro; $('#s-p').textContent = dentro ? T.fiesta : dora() ? T.lista : T.cerrada; $('.pistas').hidden = !!dentro; if (quieto) pinta(0, 0) }
  const monta = () => { const e = innerWidth < 700 ? 2 : Math.max(3, Math.min(4, innerWidth / 400 | 0)); W = Math.ceil(pu.clientWidth / e); pu.width = W; pu.height = H; pu.style.height = H * e + 'px'; fondo = cv(W, H); const b = fondo.getContext('2d'), r = azar(21); b.fillStyle = '#191230'; b.fillRect(0, 0, W, H); for (let y = 0; y < SU; y += 11) for (let x = -(y / 11 & 1) * 11 - 4; x < W; x += 22) { const q = r(); b.fillStyle = q < .15 ? '#33265a' : q < .3 ? '#221a40' : '#2a2049'; b.fillRect(x, y, 20, 9); b.fillStyle = '#3d2f69'; b.fillRect(x, y, 20, 1) } for (let y = SU; y < H; y++) { const q = (y - SU + 9) / 9, f = Math.floor(Math.log2(q) * 3.1); for (let x = 0; x < W; x++) { b.fillStyle = (Math.floor((x - W / 2) / (q * 9)) + f) & 1 ? '#2b2150' : '#211840'; b.fillRect(x, y, 1, 1) } } }
  const pinta = (t, dt) => {
    if (!fondo || !listo(IH) || !listo(IF)) return; if (parado) t = 0; if (dentro && abre < 1) abre = Math.min(1, abre + (dt || 1) * .55); g.drawImage(fondo, 0, 0); const cx = W / 2 | 0, gol = t * BPM / 60, pul = 1 - gol % 1, bot = Math.abs(Math.sin(gol * Math.PI))
    if (abre >= 1) {
      const c = ['#ff5a7a', '#ffcf4a', '#35c176', '#6fd0ff', '#b565e0']; for (let y = SU; y < H; y += 1) { const q = (y - SU + 9) / 9, f = Math.floor(Math.log2(q) * 3.1), a = q * 9; for (let u = Math.floor(-W / 2 / a); u < W / 2 / a; u++) if ((u + f) & 1) { g.globalAlpha = .28 + .3 * ((u * 3 + f * 5 + (gol | 0) * 2) % 3 === 0 ? pul : 0); g.fillStyle = c[((u + f * 2 + (gol | 0)) % 5 + 5) % 5]; g.fillRect(cx + u * a | 0, y, Math.ceil(a), 1) } } g.globalAlpha = 1
      g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const an = Math.sin(t * .8 + k * 1.3) * .8; g.fillStyle = c[k]; g.globalAlpha = .1; for (let y = 18; y < H - 8; y += 2) g.fillRect(cx + (k - 2) * W * .06 + an * (y - 16) - y * .09 | 0, y, 4 + y * .18, 2) } g.restore()
      g.fillStyle = '#8f86b8'; g.fillRect(cx, 0, 1, 8); for (let q = -8; q <= 8; q++) { const m = Math.sqrt(72 - q * q) | 0; for (let p = -m; p < m; p += 2) { g.fillStyle = ['#fff', '#b9b2dc', '#7d74ac', '#dcd6f5'][((p * 3 + q * 7 + (t * 6 | 0)) % 4 + 4) % 4]; if (q % 2 === 0) g.fillRect(cx + p, 16 + q, 2, 2) } }
      if (listo(IJ)) for (const [j, x] of W > 260 ? [[0, cx - 128], [5, cx + 34], ...(W > 400 ? [[7, cx - 214], [1, cx + 120]] : [])] : []) g.drawImage(IJ, j * 96, (gol | 0) & 1 ? 92 : 0, 96, 92, x, SU - 80 - bot * 2 | 0, 96, 92)
      zorrito(g, (gol | 0) & 1 ? FZ.feliz : FZ.sienta, cx - 18, SU - 44 - bot * 3, 0, true); g.fillStyle = '#0b0814'; g.fillRect(cx - 31, SU - 21, 62, 23); g.fillStyle = '#4a3870'; g.fillRect(cx - 30, SU - 20, 60, 21); g.fillStyle = '#6a5a90'; g.fillRect(cx - 30, SU - 20, 60, 3); for (const s of [-19, 19]) { g.fillStyle = '#0b0814'; g.fillRect(cx + s - 8, SU - 15, 16, 12); g.fillStyle = c[(gol | 0) % 5]; g.fillRect(cx + s - 3 + ((t * 8 | 0) & 1 ? 2 : -2), SU - 11, 4, 4) } for (let k = 0; k < 5; k++) { const h = 2 + Math.abs(Math.sin(t * 7 + k * 2)) * 9 | 0; g.fillStyle = '#35c176'; g.fillRect(cx - 7 + k * 3, SU - 4 - h, 2, h) }
      const n = Math.min(12, W / 22 | 0); brinco = Math.max(0, brinco - (dt || 0)); for (let i = 0; i < n; i++) { const x = W * (i + .5) / n - 16, y = SU + 24 + (i % 3) * 11, z = Math.abs(Math.sin(gol * Math.PI + i % 2 * 1.57)) * (brinco ? 20 : 5); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 9 | 0, y - 2, 14, 3); vestido(g, i, 'ab', 8 + ((gol + i | 0) & 1), x, y - 34 - z); if (i % 2 && listo(IM)) masc(g, i >> 1, 0, 6 + (t * 6 + i | 0) % 4, x + 14, y - 20 - z * .6) }
    }
    if (abre < 1) {
      const q = abre * 40 | 0; g.fillStyle = '#0b0814'; g.fillRect(cx - 40, SU - 84, 80, 86); for (let k = 0; k < 6; k++) { g.fillStyle = '#0b0814'; g.fillRect(cx - 40 + k * 3, SU - 84 - k * 2, 80 - k * 6, 2) }
      if (abre) for (let k = 0; k < 40; k++) { g.fillStyle = ['#ffcf4a', '#ff8fb0', '#6fd0ff'][k % 3]; g.globalAlpha = .5; g.fillRect(cx - q + Math.random() * q * 2, SU - 80 + Math.random() * 80, 2, 2) } g.globalAlpha = 1
      for (const s of [-1, 1]) { const w = 36 - q; if (w <= 0) continue; const x = s < 0 ? cx - 36 : cx + q; g.fillStyle = '#1c8450'; g.fillRect(x, SU - 80, w, 80); g.fillStyle = '#35c176'; g.fillRect(x + (s < 0 ? 0 : 1), SU - 78, w - 1, 3); for (let y = SU - 70; y < SU - 4; y += 16) { g.fillStyle = '#14663c'; g.fillRect(x + 2, y, Math.max(0, w - 4), 12) } g.fillStyle = '#ffcf4a'; g.fillRect(s < 0 ? x + w - 5 : x + 2, SU - 38, 3, 7) }
      if (!abre && listo(IZ)) g.drawImage(IZ, cx - 11, SU - 66, 22, 22)
      TES.forEach((n, i) => { const a = Math.PI * (1 + (i + .5) / 7), x = cx + Math.cos(a) * 58 | 0, y = SU - 38 + Math.sin(a) * 54 | 0, on = tes.has(n); g.fillStyle = '#0b0814'; g.fillRect(x - 6, y - 4, 12, 9); g.fillRect(x - 4, y - 6, 8, 13); g.fillStyle = on ? GEMA[i] : '#3d2f69'; g.fillRect(x - 5, y - 3, 10, 7); g.fillRect(x - 3, y - 5, 6, 11); if (on) { g.fillStyle = '#fff'; g.fillRect(x - 3, y - 3, 3, 2); if (Math.sin(t * 3 + i * 2) > .8) { g.fillRect(x + 3, y - 8, 1, 5); g.fillRect(x + 1, y - 6, 5, 1) } } })
      for (const s of [-98, 98]) { const x = cx + s, f = Math.sin(t * 11 + s) > 0 ? 1 : 0; g.fillStyle = '#5a3a2a'; g.fillRect(x - 2, SU - 44, 4, 18); g.fillStyle = '#ff9a3a'; g.fillRect(x - 4, SU - 54 - f, 8, 11 + f); g.fillStyle = '#ffe08a'; g.fillRect(x - 2, SU - 50 - f, 4, 7); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,150,60,.06)'; for (let r = 8; r < 34; r += 7) g.fillRect(x - r, SU - 48 - r, r * 2, r * 2); g.restore() }
    }
  }
  /* musica: un compás de ocho por acorde, generada al vuelo */
  const BPM = 126; let ac, reloj, sig, n, son = false; const nota = (f, t, d, ti, v) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = ti; o.frequency.value = f; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d) }, hz = m => 440 * 2 ** ((m - 69) / 12)
  const BAJO = [45, 41, 48, 43], MEL = [[69, 0, 72, 76, 0, 74, 72, 0], [69, 0, 72, 77, 0, 76, 72, 0], [67, 0, 72, 76, 79, 0, 76, 0], [71, 0, 74, 79, 0, 78, 74, 71]], M2 = [81, 79, 76, 0, 79, 76, 74, 72]
  const toca = () => { while (sig < ac.currentTime + .18) { const c = (n >> 3) % 4, p = n & 7, v = n >> 5 & 1, d = 60 / BPM / 2, b = BAJO[c]; nota(hz(b + (p & 1 ? 12 : 0)), sig, d * .9, 'triangle', .16); const m = v && c > 1 ? M2[p] : MEL[c][p]; if (m) nota(hz(m), sig, d * 1.5, 'square', .035); if (p % 2) nota(hz(b + 24 + [0, 3, 7, 12][p >> 1]), sig, d * .5, 'square', .014); if (p % 4 === 0) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(150, sig); o.frequency.exponentialRampToValueAtTime(38, sig + .13); a.gain.setValueAtTime(.24, sig); a.gain.exponentialRampToValueAtTime(.001, sig + .16); o.connect(a).connect(ac.destination); o.start(sig); o.stop(sig + .17) } else nota(6200 + p * 311, sig, .035, 'square', .008); sig += d; n++ } }
  const suena = v => { son = v; mu.setAttribute('aria-pressed', v); mu.textContent = v ? T.sonido1 : T.sonido0; clearInterval(reloj); if (v) { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); sig = ac.currentTime + .06; n = 0; reloj = setInterval(toca, 60) } }
  mu.onclick = () => suena(!son); D.addEventListener('visibilitychange', () => { if (D.hidden && son) suena(false) }); new IntersectionObserver(e => { if (!e[e.length - 1].isIntersecting && son) suena(false) }).observe(sec)
  ab.onclick = () => { dentro = 1; guar.pon('abierta', 1); if (quieto || parado) abre = 1; estado(); mu.focus({ preventScroll: true }) }; pu.onclick = () => { if (dentro) brinco = 1.2 }
  D.addEventListener('tesoro', estado); D.addEventListener('epoca', () => { if (quieto) pinta(0, 0) }); let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; monta(); pinta(0, 0) } })
  Promise.all([IH, IF, IM, IG, IZ, IJ].map(i => i.decode().catch(() => 0))).then(() => { monta(); estado(); pinta(0, 0); if (!quieto) bucle(pu, 30, pinta) })
}
/* ---------- el zorro que acompaña: se sube a los titulos, corretea, se duerme y da pistas ---------- */
{
  const bt = D.createElement('button'), ca = cv(38, 44), g = ca.getContext('2d'), di = D.createElement('div'); bt.type = 'button'; bt.id = 'amigo'; bt.setAttribute('aria-label', T.zorro); bt.append(ca); di.id = 'dice'; di.setAttribute('role', 'status'); D.body.append(bt, di)
  let e, A, x = 0, y = 0, rama = null, R = null, modo = 'quieto', iz = false, tm = 0, dur = 0, de, a, sig = 3, inac = 0, mueve = 0, toques = 0, raton = 0, cont = 0, brin = 0, calla
  const lados = () => { e = innerWidth < 700 ? 2 : 3; A = 34 * e; bt.style.width = 38 * e + 'px'; bt.style.height = 44 * e + 'px' }; lados()
  const sitio = el => { let r; if (el.tagName === 'H2') { const q = D.createRange(); q.selectNodeContents(el); const l = [...q.getClientRects()]; r = l[0]; if (!r) return null; r = { left: Math.min(...l.filter(b => b.top < r.top + 8).map(b => b.left)), right: Math.max(...l.filter(b => b.top < r.top + 8).map(b => b.right)), top: r.top + 2 } } else { r = el.getBoundingClientRect(); if (/logo\.svg/.test(el.src)) r = { left: r.left + r.width * .57, right: r.right, top: r.top + r.height * .52 }; else if (el.id === 'puerta') r = { left: r.left + r.width * .72, right: r.right, top: r.top } } const w = r.right - r.left; if (w < A * .7 || !r.top && !w) return null; return { i: Math.max(2, r.left - 6), d: Math.min(D.documentElement.clientWidth - A - 4, r.right - A + 6), y: r.top + scrollY } }
  const donde = () => [...D.querySelectorAll('.rotulo h1 img, main h2, #lienzo, #f-juego a>img, .foco canvas, #puerta, .fotos img, footer .c')].map(el => ({ el, r: sitio(el) })).filter(o => o.r && o.r.y - scrollY > 36 * e && o.r.y - scrollY < innerHeight - 30)
  const pon = () => { if (rama) bt.classList.add('ve'); bt.style.transform = `translate(${Math.round(x - 2 * e)}px,${Math.round(y - 42 * e - brin)}px)` }
  const elige = () => { const l = donde(); if (!l.length) return null; const m = scrollY + innerHeight * .5; return l.sort((p, q) => Math.abs(p.r.y - m) - Math.abs(q.r.y - m))[0] }
  const salta = o => { rama = o.el; R = o.r; de = [x, y]; const al = innerHeight; if (y < scrollY - 20) de = [Math.min(R.d, Math.max(R.i, x)), scrollY - 10]; else if (y > scrollY + al + 60) de = [Math.min(R.d, Math.max(R.i, x)), scrollY + al + 60]; a = [R.i + Math.random() * Math.max(0, R.d - R.i), R.y]; iz = a[0] < de[0]; tm = 0; dur = .55 + Math.min(.5, Math.hypot(a[0] - de[0], a[1] - de[1]) / 1600); modo = 'salta' }
  const habla = s => { clearTimeout(calla); di.textContent = s; di.classList.add('ve'); const w = di.offsetWidth, h = di.offsetHeight, c = Math.min(D.documentElement.clientWidth - w - 10, Math.max(10, x + A / 2 - w / 2)), ar = y - 34 * e - h - 12; di.style.left = c + 'px'; di.style.top = (ar > scrollY + 4 ? ar : y + 14) + 'px'; calla = setTimeout(() => di.classList.remove('ve'), 4600) }
  const pinta = (t, f) => { g.clearRect(0, 0, 38, 44); zorrito(g, f, 2, 15, iz); if (modo === 'duerme') for (let k = 0; k < 3; k++) { const q = (t * .4 + k / 3) % 1; letra(g, 'z', 27 + q * 6 + Math.sin(q * 8) * 2, 20 - q * 14, q > .8 ? '#a9e5bf' : '#fff') } }
  const paso = (t, dt) => {
    if (jugando || D.hidden) return; if (parado) { if (modo !== 'fijo' || ++cont % 15 === 0 && (y - scrollY < 34 * e || y - scrollY > innerHeight - 16)) { modo = 'fijo'; const o = elige(); if (o) { rama = o.el; R = o.r; x = R.i + (R.d - R.i) * .5; y = R.y } brin = 0; pon(); pinta(0, FZ.sienta) } return } if (modo === 'fijo') modo = 'quieto'
    inac += dt; let f = FZ.sienta
    if (++cont % 10 === 0 && rama && modo !== 'salta') { const r = rama.isConnected ? sitio(rama) : null; if (r && Math.abs(r.y - y) > 1) y = r.y; R = r || R; if (!r) rama = null; else x = Math.min(R.d, Math.max(R.i, x)) }
    const v = y - scrollY, fuera = !rama || v < 34 * e || v > innerHeight - 16
    if (fuera && modo !== 'salta') { if (cont % 6 === 0 && mueve < performance.now() - 140) { const o = elige(); if (o && o.el !== rama) salta(o) } }
    if (modo === 'salta') { tm += dt / dur; const k = Math.min(1, tm), al = 70 + Math.max(0, de[1] - a[1]) * .12; x = de[0] + (a[0] - de[0]) * k; y = de[1] + (a[1] - de[1]) * k - Math.sin(k * Math.PI) * al; f = k < .5 ? FZ.salta : FZ.cae; if (k >= 1) { modo = 'quieto'; sig = 1.5; y = a[1] } }
    else if (modo === 'corre') { const d = a[0] - x; iz = d < 0; x += Math.sign(d) * Math.min(Math.abs(d), 62 * e * dt); f = 3 + (t * 11 | 0) % 4; if (Math.abs(d) < 1) { modo = 'quieto'; sig = 2 + Math.random() * 4 } }
    else if (modo === 'duerme') { f = FZ.duerme + (t * .9 & 1); if (inac < 1) { modo = 'quieto'; brin = .1; tm = 0; sig = 2 } }
    else { f = t % 3.4 < .14 ? FZ.guiña : t % 7 > 5.6 ? FZ.feliz : FZ.sienta; if (raton && inac < 2.5) iz = raton < x + A / 2; sig -= dt; if (inac > 22) modo = 'duerme'; else if (sig < 0 && R) { if (R.d - R.i > 40) { a = [R.i + Math.random() * (R.d - R.i), y]; modo = 'corre' } else sig = 4 } }
    if (salto) { salto += dt; brin = Math.max(0, Math.sin(Math.min(1, salto / .5) * Math.PI) * 26 * e / 2); f = salto < .25 ? FZ.salta : FZ.feliz; if (salto > .5) { salto = 0; brin = 0 } }
    pon(); pinta(t, f)
  }
  let salto = 0
  bt.onclick = () => { inac = 0; if (!parado) { salto = .01; if (modo === 'duerme') modo = 'quieto' } toques++; if (toques === 5 && !tes.has('zorro')) { halla('zorro'); habla(T.amigos); return } const f = TES.filter(n => !tes.has(n)); habla(toques === 1 ? T.saludo[cal.e] : f.length && toques % 2 === 0 ? T.pistas[TES.indexOf(f[Math.random() * f.length | 0])] : T.frases[Math.random() * T.frases.length | 0]) }
  addEventListener('scroll', () => { mueve = performance.now(); inac = 0 }, { passive: true }); addEventListener('pointermove', q => { inac = 0; raton = q.pointerType === 'mouse' ? q.pageX : 0 }, { passive: true }); addEventListener('keydown', () => inac = 0); addEventListener('resize', () => { lados(); rama = null; modo = parado ? '' : 'quieto' })
  D.addEventListener('carrera', () => { bt.hidden = jugando; di.classList.remove('ve'); rama = null }); D.addEventListener('epoca', () => { if (parado) pinta(0, FZ.sienta) }); D.addEventListener('tesoro', () => { if (parado) pinta(0, FZ.sienta) })
  Promise.all([D.fonts.ready, IF.decode(), IG.decode().catch(() => 0)]).then(() => setTimeout(() => { const o = elige() || { el: null }; if (o.r) { rama = o.el; R = o.r; x = R.i + (R.d - R.i) * .82; y = R.y }  bucle(D.body, 30, paso) }, 60))
}
})()
