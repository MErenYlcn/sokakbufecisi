/* Yol tarifi: duvarların etrafından dolaşan yürüyüş yolu. Hedef değişince bir kez uzaklık alanı kurulur, her karede yalnız oyuncudan hedefe inilir */
import { road } from './sokak.js';
const X0 = -114, Z0 = -80, W = 456, H = 310, C = .5, PAY = .2, N8 = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];
const cx = (x) => Math.max(0, Math.min(W - 1, Math.floor((x - X0) / C))), cz = (z) => Math.max(0, Math.min(H - 1, Math.floor((z - Z0) / C)));
let yolK = null, dolu = null, dar = null, alan = null, key = '';
const bos = (i, j) => i >= 0 && j >= 0 && i < W && j < H && !dolu[j * W + i];
/* noktaya en yakın yürünebilir göz */
function yakin(x, z) { const a = cx(x), b = cz(z); for (let r = 0; r < 7; r++) { let k = -1, m = 1e9; for (let i = a - r; i <= a + r; i++) for (let j = b - r; j <= b + r; j++) if (Math.max(Math.abs(i - a), Math.abs(j - b)) === r && bos(i, j)) { const d = Math.hypot(i - a, j - b); if (d < m) { m = d; k = j * W + i; } } if (k >= 0) return k; } return -1; }
function kur(col, hx, hz) {
  if (!yolK) { yolK = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) yolK[j * W + i] = road(X0 + (i + .5) * C, Z0 + (j + .5) * C) ? 1 : 0; }
  dolu = new Uint8Array(W * H); for (const b of col) { const a = Math.ceil((b.x0 - PAY - X0) / C - .5), c = Math.floor((b.x1 + PAY - X0) / C - .5), d = Math.ceil((b.z0 - PAY - Z0) / C - .5), e = Math.floor((b.z1 + PAY - Z0) / C - .5); for (let j = Math.max(0, d); j <= Math.min(H - 1, e); j++) for (let i = Math.max(0, a); i <= Math.min(W - 1, c); i++) dolu[j * W + i] = 1; }
  dar = new Uint8Array(W * H); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) if (!dolu[j * W + i]) for (const [u, v] of N8) if (dolu[(j + v) * W + i + u]) { dar[j * W + i] = 1; break; } // duvar dibi: başka yol varsa geçilmez
  alan = new Int32Array(W * H).fill(1 << 29); const s = yakin(hx, hz); if (s < 0) return; alan[s] = 0; const Q = [[s]]; // kova kova en kısa yol; araç yolu biraz pahalı ki kaldırım tercih edilsin
  for (let d = 0; d < Q.length; d++) { const L = Q[d]; if (!L) continue; for (let n = 0; n < L.length; n++) { const k = L[n]; if (alan[k] !== d) continue; const i = k % W, j = (k / W) | 0; for (const [u, v, g] of N8) { if (!bos(i + u, j + v) || (u && v && !(bos(i + u, j) && bos(i, j + v)))) continue; const q = k + u + v * W, t = d + (yolK[q] ? g * 1.4 | 0 : g) + (dar[q] ? 14 : 0); if (t < alan[q]) { alan[q] = t; (Q[t] = Q[t] || []).push(q); } } } Q[d] = null; }
}
/* p: oyuncu, h: hedef {id, x, z}. Dönüş: { L: [[x, z], ...], m: metre } ya da yol yoksa null */
export function yol(p, h, col) {
  const k = h.id + '|' + col.length + '|' + h.x.toFixed(1) + '|' + h.z.toFixed(1); if (k !== key) { key = k; kur(col, h.x, h.z); }
  let c = yakin(p.x, p.z); if (c < 0 || alan[c] > 1e8) return null; const G = [];
  for (let n = 0; n < 2600; n++) { const i = c % W, j = (c / W) | 0; G.push([X0 + (i + .5) * C, Z0 + (j + .5) * C]); if (!alan[c]) break; let b = c; for (const [u, v] of N8) if (bos(i + u, j + v) && (!(u && v) || (bos(i + u, j) && bos(i, j + v)))) { const q = c + u + v * W; if (alan[q] < alan[b]) b = q; } if (b === c) break; c = b; }
  const L = G.map((_, i) => { let x = 0, z = 0, s = 0, n = 3; for (let q = Math.max(0, i - 3); q <= Math.min(G.length - 1, i + 3); q++) if (dar[cz(G[q][1]) * W + cx(G[q][0])]) n = 0; for (let q = Math.max(0, i - n); q <= Math.min(G.length - 1, i + n); q++) { x += G[q][0]; z += G[q][1]; s++; } return [x / s, z / s]; }); L[0] = [p.x, p.z]; L[L.length - 1] = [h.x, h.z];
  let m = 0; for (let i = 1; i < L.length; i++) m += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return { L, m };
}
