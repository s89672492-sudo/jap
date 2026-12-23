// 閱讀封面產生器：node cover.mjs covers.txt <輸出資料夾> [id…]
// 清單每行：id|難度|標題|場景:人物:物件:對話（見 covers.txt）；輸出 800×450 的 PNG，再用 cover-pack.py 轉 WebP。
// 日文字型：環境變數 COVER_FONT 指到 woff2（用 M PLUS Rounded 1c，OFL 授權），沒有就用系統字型。
import { createRequire } from 'module'; import fs from 'fs';
import { person, bubble } from './lib.mjs';
import { O, r, c, e, p, t, g } from './cover-objects.mjs';

const hash = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const pick = (list, h, k = 0) => list[(h >> k) % list.length];

// ── 人物：外表固定，臉上另外加眼鏡、鬍子等特徵 ──
const LOOK = {
  me: { hair: '#7A4A2B', top: '#F4A261', bottom: '#5B6BB0', long: true },
  girl: { hair: '#3E2723', top: '#F284A6', bottom: '#F9C846', long: true, s: 0.84 },
  boy: { pants: true, hair: '#2F2A3A', top: '#7CB66B', bottom: '#4A90E2', long: false, s: 0.84 },
  mom: { hair: '#4E342E', top: '#E4688E', bottom: '#2A9D8F', bun: true, long: false },
  dad: { pants: true, hair: '#2F2A3A', top: '#4A90E2', bottom: '#41506B', long: false },
  granny: { hair: '#C4C4CC', top: '#A97BCB', bottom: '#7A5A4A', bun: true, long: false, s: 0.92 },
  grandpa: { pants: true, hair: '#D6D6DC', top: '#8CA66B', bottom: '#7A5A4A', long: false, s: 0.94, beard: true },
  oldman: { pants: true, hair: '#E3E3E8', top: '#5B8C85', bottom: '#4A5A66', long: false, s: 0.95, beard: true },
  uncle: { pants: true, hair: '#4A3A32', top: '#6B7FB8', bottom: '#33415C', long: false, glasses: true, tie: true },
  friend: { pants: true, hair: '#8A5A34', top: '#45B5C4', bottom: '#41506B', long: false },
  teacher: { hair: '#33302E', top: '#8E9BE8', bottom: '#41506B', bun: true, long: false, glasses: true },
  doctor: { pants: true, hair: '#4A4543', top: '#F4F8FA', bottom: '#8FB3D9', long: false, glasses: true },
  dog: { animal: true },
  policeman: { pants: true, hair: '#2F2A3A', top: '#33508C', bottom: '#2B3A66', long: false, cap: true },
};
function figure(name, x, y, mood, bath = false) {
  const L = LOOK[name]; if (!L) throw new Error('沒有人物 ' + name);
  if (L.animal) return g(x, y - 4, 1.2, O[name][1]({}));
  const s = (L.s ?? 1) * 0.98;
  const { eye, m, arms } = mood;
  const extra = [
    L.glasses ? `${c(-12, -107, 11, 'none', 'stroke="#33415C" stroke-width="3"')}${c(12, -107, 11, 'none', 'stroke="#33415C" stroke-width="3"')}${p('M-2 -108h4', 'none', '#33415C', 3)}` : '',
    L.beard ? `${p('M-14 -92q14 -8 28 0-14 7-28 0z', '#fff')}` : '',
    L.tie && !bath ? p('M-4 -73h8l3 18-7 8-7-8z', '#E4504F') : '',
    L.cap ? `${p('M-42 -128q4-34 42-34t42 34z', '#2B3A66')}${r(-46, -132, 92, 9, 4, '#1E2A4D')}${c(0, -146, 6, '#F9C846')}` : '',
  ].join('');
  const wear = bath ? { top: '#FFE0C4', bottom: '#FFE0C4' } : L.pants ? { bottom: L.top } : {};
  return person({ x, y, ...L, ...wear, s, eye, m, arms }) + g(x, y, s, extra);
}

// ── 場景 ──
const curtainWin = (x, y, glass, inner = '', cur = '#F7A8A0', w = 128, h = 92) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${r(0, 0, w, h, 8, glass)}${inner}</svg>${r(x, y, w, h, 8, 'none', 'stroke="#fff" stroke-width="8"')}${r(x + w / 2 - 3, y, 6, h, 0, '#fff')}${p(`M${x - 14} ${y - 8}q22 46-2 ${h + 10}h-12v-${h + 10}z`, cur)}${p(`M${x + w + 14} ${y - 8}q-22 46 2 ${h + 10}h12v-${h + 10}z`, cur)}${r(x - 20, y + h + 4, w + 40, 8, 4, '#fff')}`;
const cloudAt = (x, y, s = 1, o = 1) => g(x, y, s, `<g opacity="${o}">${e(0, 0, 36, 15, '#fff')}${e(-18, -10, 18, 14, '#fff')}${e(12, -14, 22, 17, '#fff')}</g>`);
const sunAt = (x, y, s = 1) => g(x, y, s, `${Array.from({ length: 12 }, (_, i) => `<rect x="-3.5" y="-50" width="7" height="13" rx="3.5" fill="#FBC02D" transform="rotate(${i * 30})"/>`).join('')}${c(0, 0, 32, '#FFD54F')}${c(-10, -4, 3, '#4A3428')}${c(10, -4, 3, '#4A3428')}${p('M-7 6q7 7 14 0', 'none', '#4A3428', 2.5)}${e(-17, 5, 5, 3, '#FFAB91')}${e(17, 5, 5, 3, '#FFAB91')}`);
const moonAt = (x, y, rad = 36) => `${c(x, y, rad + 16, 'rgba(255,243,176,.25)')}${c(x, y, rad, '#FFE98A')}${c(x - 11, y - 8, 6, '#F6D45E')}${c(x + 13, y + 8, 8, '#F6D45E')}`;
const starsAt = (h, n = 24) => Array.from({ length: n }, (_, i) => c((i * 151 + h) % 640, (i * 67 + (h >> 3)) % 190 + 6, 1.4 + (i % 3) * 0.8, '#FFF6C8')).join('');
const tower = (x, y, w, h, col) => `${r(x, y - h, w, h, 4, col)}${Array.from({ length: Math.floor(h / 24) }, (_, i) => Array.from({ length: Math.floor((w - 12) / 20) }, (_, j) => r(x + 10 + j * 20, y - h + 12 + i * 24, 11, 13, 2, 'rgba(255,255,255,.75)')).join('')).join('')}`;
const hills = (y, a, b) => `${p(`M0 ${y}q120 -70 260 -20t380 -30v130H0z`, a)}${p(`M0 ${y + 34}q180 -50 340 -10t300 -20v120H0z`, b)}`;
const sign = (x, y, text, bg = '#fff', col = '#A8653A') => { const w = text.length * 22 + 30; return `${r(x - w / 2, y - 20, w, 40, 8, bg, `stroke="${col}" stroke-width="4"`)}${t(x, y + 8, 21, text, col)}`; };
const pine = (x, y, s = 1, snowy = false) => g(x, y, s, `${r(-7, -22, 14, 22, 3, '#7A5A3A')}${[[-46, -20, 60], [-38, -56, 52], [-28, -90, 46]].map(([a, b, h]) => p(`M${a} ${b}L0 ${b - h}L${-a} ${b}z`, snowy ? '#6F9C8B' : '#4F8A5B')).join('')}${snowy ? [[-28, -90, 46], [-38, -56, 52]].map(([a, b, h]) => p(`M${a * 0.5} ${b - h * 0.5}L0 ${b - h}L${-a * 0.5} ${b - h * 0.5}q${a * 0.25} 8 ${a * 0.5} 0t${a * 0.5} 0z`, '#fff')).join('') : ''}`);
const rows = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

const WALLS = [['#FFF1DC', '#FFE7C6', '#E3B27A'], ['#FDEBE3', '#FBDDD0', '#DDA878'], ['#EAF4EC', '#D9EBDD', '#DDB483'], ['#EAF1FA', '#D9E6F5', '#D9B184'], ['#F3ECF8', '#E8DDF2', '#DDB08A'], ['#FFF6DF', '#FDEBBE', '#D9A871']];
const CUR = ['#F7A8A0', '#8FC7B8', '#F2C46D', '#9DB4E6', '#C9A8E0'];
/** 室內：牆、地板、木紋；night 讓窗外變夜 */
const indoor = (h, { wall, floor, winSide, winInner, glass = 'url(#glass)', extra = '', noWin } = {}) => {
  const W = wall ?? pick(WALLS, h, 2);
  const left = winSide === 'L';
  return `<defs>${grad('w', W[0], W[1])}${grad('glass', '#BFE6FA', '#E6F6FD')}</defs>${r(0, 0, 640, 262, 0, 'url(#w)')}${r(0, 258, 640, 102, 0, floor ?? W[2] ?? '#DDB08A')}${r(0, 254, 640, 8, 0, 'rgba(255,255,255,.55)')}${rows(3, (i) => r(0, 288 + i * 26, 640, 2, 0, 'rgba(0,0,0,.06)'))}${noWin ? '' : curtainWin(left ? 46 : 466, 34, glass, winInner ?? cloudAt(70, 40, 0.7), pick(CUR, h, 5))}${extra}`;
};
const sky = (a, b) => `<defs>${grad('sky', a, b)}</defs>${r(0, 0, 640, 360, 0, 'url(#sky)')}`;
const DAY = ['#8FD0F7', '#DDF3FE'], NIGHT = ['#1E2A5A', '#4B5A9B'], SNOWY = ['#B9D6EA', '#EAF4FA'], GRAY = ['#9FB2C4', '#D5DFE8'];

/** 每個場景回傳 { bg, inside（有沒有桌子可放東西）, winSide } */
const PLACE = {
  room: (h, x) => ({ inside: true, table: '#C98B4E', bg: indoor(h, { ...x, extra: `${x.winSide === 'L' ? `${r(520, 60, 78, 8, 3, '#A8653A')}${r(530, 30, 12, 30, 2, '#E4504F')}${r(544, 34, 12, 26, 2, '#4A90E2')}${r(558, 28, 12, 32, 2, '#F9C846')}${r(576, 44, 16, 16, 4, '#7CB66B')}` : `${r(42, 60, 78, 8, 3, '#A8653A')}${r(52, 30, 12, 30, 2, '#2A9D8F')}${r(66, 34, 12, 26, 2, '#F4A261')}${c(96, 48, 12, '#F7D6C1')}`}` }) }),
  kitchen: (h, x) => ({ inside: true, table: '#C98B4E', bg: indoor(h, { ...x, extra: `${r(x.winSide === 'L' ? 470 : 20, 22, 150, 56, 6, '#D9A066')}${[0, 1].map((i) => `${r((x.winSide === 'L' ? 478 : 28) + i * 70, 30, 64, 40, 4, '#F0C48F')}${c((x.winSide === 'L' ? 534 : 84) + i * 22 - 11, 52, 3, '#8A5A34')}`).join('')}${r(0, 206, 640, 56, 0, '#EFE3D2')}${r(0, 198, 640, 12, 3, '#B9C4CC')}${rows(7, (i) => r(8 + i * 92, 218, 80, 38, 4, '#FFFDF8'))}` }) }),
  office: (h, x) => ({ inside: true, table: '#B9C4CC', bg: indoor(h, { ...x, wall: ['#EEF3F8', '#DFE8F0'], floor: '#C6CFD8', winInner: `${tower(10, 100, 40, 70, '#9DB4CC')}${tower(66, 100, 46, 52, '#B7C8DA')}`, extra: `${g(x.winSide === 'L' ? 44 : 598, 262, 1.15, O.plant[1]())}` }) }),
  classroom: (h, x) => ({ inside: true, table: '#D9A066', bg: indoor(h, { ...x, noWin: true, wall: ['#FFF6E3', '#FDECC8'], extra: `${r(150, 24, 340, 118, 5, '#A8653A')}${r(158, 32, 324, 102, 3, '#3F6B52')}${r(180, 140, 60, 6, 3, '#fff')}${r(20, 40, 96, 90, 5, '#BFE6FA', 'stroke="#fff" stroke-width="7"')}${r(524, 40, 96, 90, 5, '#BFE6FA', 'stroke="#fff" stroke-width="7"')}` }) }),
  library: (h, x) => ({ inside: true, table: '#A8653A', bg: indoor(h, { ...x, noWin: true, wall: ['#F6E9D8', '#EDDABF'], extra: `${[70, 210, 430, 570].map((a) => g(a, 258, 0.98, O.shelf[1]())).join('')}${x.busy ? '' : sign(320, 60, '図書館')}` }) }),
  bookstore: (h, x) => ({ inside: true, table: '#A8653A', bg: indoor(h, { ...x, noWin: true, extra: `${[70, 570].map((a) => g(a, 258, 1.05, O.shelf[1]())).join('')}${x.busy ? '' : sign(320, 46, '本屋')}` }) }),
  cafe: (h, x) => ({ inside: true, table: '#8A5A34', bg: indoor(h, { ...x, wall: ['#F4E3D0', '#E9CFB3'], floor: '#A8764A', extra: `${sign(x.winSide === 'L' ? 540 : 100, 44, 'CAFE', '#FFFDF5', '#7A4A2B')}${[250, 390].map((a) => `${r(a - 2, 0, 4, 26, 0, '#7A4A2B')}${p(`M${a - 22} 42l10-18h24l10 18z`, '#D8694F')}`).join('')}` }) }),
  bakery: (h, x) => ({ inside: true, table: '#C98B4E', bg: indoor(h, { ...x, noWin: true, wall: ['#FFF1DC', '#FBDDB0'], extra: `${x.busy ? '' : sign(320, 34, 'パン屋')}${[30, 440].map((a) => `${r(a, 96, 170, 8, 3, '#A8653A')}${r(a, 160, 170, 8, 3, '#A8653A')}${[0, 1, 2].map((i) => g(a + 32 + i * 53, 96, 0.5, O.bread[1]()) + g(a + 32 + i * 53, 160, 0.5, O.bread[1]())).join('')}`).join('')}` }) }),
  store: (h, x) => ({ inside: true, table: '#D8E0E6', bg: indoor(h, { ...x, noWin: true, wall: ['#F4F8F2', '#E3EEDD'], floor: '#D9D3C6', extra: `${r(0, 0, 640, 20, 0, '#5FA35B')}${[20, 440].map((a) => `${r(a, 60, 180, 196, 5, '#EDF2F5', 'stroke="#C4CDD5" stroke-width="3"')}${[104, 156, 208].map((y, j) => `${r(a + 6, y, 168, 6, 2, '#B9C4CC')}${rows(7, (i) => r(a + 12 + i * 23, y - 26 + ((i + j) % 2) * 4, 17, 26 - ((i + j) % 2) * 4, 3, ['#E4504F', '#F9C846', '#4A90E2', '#7CB66B', '#F4A261', '#C9A8E0', '#F284A6'][(i * 3 + j) % 7]))}`).join('')}`).join('')}` }) }),
  hall: (h, x) => ({ inside: true, table: '#A8653A', bg: indoor(h, { ...x, noWin: true, wall: ['#FBE9D9', '#F2D3B6'], floor: '#B9804E', extra: `${p('M0 0h150q-10 130-90 210l-60 46z', '#C0392B')}${p('M640 0h-150q10 130 90 210l60 46z', '#C0392B')}${p('M40 0q0 120-40 190M600 0q0 120 40 190', 'none', '#962D22', 5)}${r(0, 0, 640, 22, 0, '#A93226')}${rows(9, (i) => c(36 + i * 71, 22, 20, '#A93226'))}` }) }),
  clinic: (h, x) => ({ inside: true, table: '#D8E0E6', bg: indoor(h, { ...x, wall: ['#EDF7F5', '#DCEFEA'], floor: '#CFDCDD', extra: `${g(x.winSide === 'L' ? 550 : 90, 70, 1, `${r(-34, -34, 68, 68, 12, '#fff', 'stroke="#BFD9D2" stroke-width="3"')}${r(-7, -22, 14, 44, 3, '#E4504F')}${r(-22, -7, 44, 14, 3, '#E4504F')}`)}` }) }),
  tatami: (h, x) => ({ inside: true, table: '#8A5A34', bg: `${indoor(h, { ...x, noWin: true, wall: ['#F7EEDB', '#EEDFC0'], floor: '#C3CE8A', extra: `${rows(3, (i) => r(0, 258 + i * 34, 640, 4, 0, '#8A9A55'))}${g(80, 256, 1.12, O.shoji[1]())}${g(560, 256, 1.12, O.shoji[1]())}` })}` }),
  bath: (h, x) => ({ bg: `${indoor(h, { ...x, noWin: true, wall: ['#DFF1F7', '#C6E4EE'], floor: '#9FD3E6', extra: `${p('M110 190l150-116q30-14 60 0l150 116z', '#6C8FC7')}${p('M260 74q30-14 60 0l34 27-20-6-14 14-18-13-20 14-14-14-24 8z', '#fff')}${sunAt(540, 60, 0.7)}${r(0, 186, 640, 76, 0, '#EAF4F7')}${rows(16, (i) => r(i * 42, 186, 2, 76, 0, '#C9DEE6'))}${r(0, 222, 640, 2, 0, '#C9DEE6')}` })}`, front: `${r(0, 270, 640, 90, 0, '#7CC4E0')}${p('M0 270q40-10 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0v14H0z', '#A9DCEF')}${[206, 404].map((a) => rows(3, (i) => p(`M${a + i * 16} 250q-8-10 0-20t0-20`, 'none', '#fff', 5))).join('')}${g(420, 318, 0.7, `${c(0, -22, 24, '#F9C846')}${c(22, -46, 15, '#F9C846')}${p('M34 -48l14 4-14 5z', '#F59546')}${c(25, -50, 2.5, '#33302E')}`)}` }),
  train: (h) => ({ bg: `<defs>${grad('sky', '#8FD0F7', '#DDF3FE')}</defs>${r(0, 0, 640, 360, 0, '#EEF2EC')}${[24, 236, 448].map((a) => `<svg x="${a}" y="46" width="168" height="106" viewBox="0 0 168 106">${r(0, 0, 168, 106, 0, 'url(#sky)')}${cloudAt(50 + (a % 60), 34, 0.8)}${p('M0 86q40-30 84-12t84-10v50H0z', '#8CC47A')}</svg>${r(a, 46, 168, 106, 12, 'none', 'stroke="#C4CDD5" stroke-width="8"')}`).join('')}${r(0, 18, 640, 6, 3, '#A9B4BE')}${rows(10, (i) => `${r(30 + i * 64, 20, 4, 18, 0, '#F4F6F3')}${c(32 + i * 64, 44, 9, 'none', 'stroke="#E8B04A" stroke-width="5"')}`)}${r(0, 186, 640, 60, 12, '#5B8C6E')}${r(0, 240, 640, 34, 8, '#6FA583')}${r(0, 274, 640, 86, 0, '#C9C4B8')}` }),
  bus: (h) => ({ bg: PLACE.train(h).bg.replaceAll('#5B8C6E', '#4B6FA8').replaceAll('#6FA583', '#5F86C4') + `${r(300, 0, 8, 300, 4, '#F2B01E')}${r(296, 150, 16, 22, 5, '#E4504F')}` }),
  street: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(110 + (h % 90), 60)}${cloudAt(470, 46, 0.8)}${tower(-10, 262, 96, 170, '#F2C9A0')}${tower(92, 262, 74, 116, '#D9E3EC')}${tower(470, 262, 80, 134, '#F7D9B8')}${tower(556, 262, 100, 186, '#C6D4E4')}${r(0, 258, 640, 102, 0, '#E3D9C9')}${r(0, 258, 640, 6, 0, '#CFC3B0')}${rows(8, (i) => p(`M${i * 90 + 20} 360l22-96`, 'none', 'rgba(0,0,0,.06)', 3))}` }),
  park: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(150 + (h % 80), 56)}${cloudAt(520, 84, 0.8)}${hills(214, '#A9D98F', '#8CCB78')}${[[40, 0.7], [600, 0.8]].map(([a, s]) => g(a, 250, s, O.tree[1]({ leaf: '#5FA35B' }))).join('')}${r(0, 262, 640, 98, 0, '#8CCB78')}${rows(14, (i) => p(`M${(i * 97 + h) % 640} ${280 + ((i * 37) % 70)}l3-8 3 8`, 'none', '#6BB25E', 3))}` }),
  garden: (h) => { const b = PLACE.park(h); return { ...b, bg: `${b.bg}${rows(17, (i) => r(i * 39, 208, 30, 58, 5, '#D9B384'))}${r(0, 222, 640, 8, 0, '#C39B69')}` }; },
  forest: (h) => ({ out: true, bg: `${sky('#CDEBD0', '#EAF7E4')}${rows(9, (i) => pine(i * 82 - 6, 250, 1.05 + (i % 3) * 0.16))}${r(0, 244, 640, 116, 0, '#8DB877')}${p('M0 252q160-22 320-4t320-6v30H0z', '#9CC587')}` }),
  mountain: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(120, 60)}${cloudAt(500, 50, 0.9)}${p('M0 250l130-150 70 70 90-110 120 130 90-80 140 140z', '#8FA9D4')}${p('M130 100l-30 36 18-4 12 12 14-12 14 4zM290 60l-34 42 20-4 14 14 16-14 18 4z', '#fff')}${r(0, 246, 640, 114, 0, '#9CC587')}${r(0, 236, 640, 8, 3, '#A8653A')}${rows(9, (i) => r(20 + i * 76, 226, 9, 50, 3, '#8A5A34'))}` }),
  sea: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(130, 64)}${cloudAt(450, 44, 0.8)}${r(0, 170, 640, 110, 0, '#5DB4DC')}${rows(7, (i) => p(`M${i * 100 - 20 + (i % 2) * 40} ${192 + (i % 3) * 18}q12-8 24 0t24 0`, 'none', 'rgba(255,255,255,.7)', 4))}${p('M0 262q80-20 160 0t160 0 160 0 160 0v98H0z', '#F6E2B3')}${p('M0 262q80-20 160 0t160 0 160 0 160 0', 'none', '#fff', 7)}${p('M80 330l5-10 5 10 10 1-8 7 3 10-10-6-10 6 3-10-8-7z', '#F59546')}` }),
  river: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(140, 56)}${cloudAt(490, 70, 0.8)}${hills(196, '#A9D98F', '#8CCB78')}${p('M250 190q20 40-60 66T0 300v60h640v-60q-160-20-230-52t-90-58z', '#5DB4DC')}${rows(6, (i) => p(`M${120 + i * 76} ${288 + (i % 3) * 18}q12-8 24 0t24 0`, 'none', 'rgba(255,255,255,.75)', 4))}${p('M0 330q110-24 210 30H0zM640 326q-110-20-200 34h200z', '#D8CDB4')}` }),
  station: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(90, 50)}${cloudAt(560, 58, 0.8)}${r(110, 84, 420, 176, 6, '#F7E3C8')}${p('M90 90l40-44h380l40 44z', '#C8553D')}${[140, 420].map((a) => r(a, 120, 80, 66, 4, '#BFE3F7', 'stroke="#fff" stroke-width="6"')).join('')}${r(250, 124, 140, 136, 4, '#8FA1AD')}${r(256, 130, 128, 130, 2, '#DDE8EF')}${sign(320, 152, '駅', '#fff', '#33508C')}${r(0, 258, 640, 102, 0, '#DDD5C8')}` }),
  platform: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(100, 90, 0.8)}${r(0, 0, 640, 34, 0, '#8FA1AD')}${r(0, 34, 640, 8, 0, '#74858F')}${[90, 540].map((a) => r(a, 34, 14, 230, 3, '#A9B4BE')).join('')}${r(0, 176, 640, 88, 0, '#B9B2A6')}${r(0, 196, 640, 7, 0, '#74858F')}${r(0, 226, 640, 7, 0, '#74858F')}${rows(16, (i) => r(i * 42, 188, 12, 54, 2, '#8A7A66'))}${r(0, 258, 640, 102, 0, '#D9D6CF')}${r(0, 266, 640, 12, 0, '#F2C230')}${rows(26, (i) => c(12 + i * 25, 272, 3, '#D9A21C'))}` }),
  airport: (h, x) => ({ bg: `<defs>${grad('sky', ...NIGHT)}</defs>${r(0, 0, 640, 360, 0, '#DFE8F0')}<svg x="20" y="24" width="600" height="190" viewBox="0 0 600 190">${r(0, 0, 600, 190, 0, 'url(#sky)')}${starsAt(h, 18)}${r(0, 160, 600, 30, 0, '#41506B')}</svg>${rows(5, (i) => r(16 + i * 150, 20, 8, 198, 0, '#fff'))}${r(16, 20, 608, 198, 6, 'none', 'stroke="#fff" stroke-width="8"')}${r(0, 258, 640, 102, 0, '#C6CFD8')}` }),
  shrine: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(110, 60)}${cloudAt(540, 50, 0.8)}${hills(210, '#A9D98F', '#8CCB78')}${r(0, 258, 640, 102, 0, '#E8DCC6')}${g(320, 262, 1, `${r(-108, -150, 18, 150, 4, '#D8433B')}${r(90, -150, 18, 150, 4, '#D8433B')}${r(-124, -128, 248, 14, 3, '#D8433B')}${p('M-146 -176q146 22 292 0l-6 26q-140 18-280 0z', '#D8433B')}${p('M-150 -184q150 24 300 0l-3 12q-147 22-294 0z', '#33302E')}`)}` }),
  school: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(100, 48)}${cloudAt(560, 44, 0.8)}${r(60, 88, 520, 172, 4, '#FBEBD3')}${r(280, 48, 80, 60, 4, '#FBEBD3')}${c(320, 74, 18, '#fff', 'stroke="#A8653A" stroke-width="4"')}${p('M320 74v-11M320 74h8', 'none', '#4A3428', 3)}${rows(5, (i) => (i === 2 ? '' : r(80 + i * 102, 116, 74, 44, 3, '#BFE3F7', 'stroke="#fff" stroke-width="5"') + r(80 + i * 102, 184, 74, 44, 3, '#BFE3F7', 'stroke="#fff" stroke-width="5"')))}${r(284, 180, 72, 80, 3, '#8A5A34')}${r(0, 258, 640, 102, 0, '#E8D9B8')}` }),
  snow: (h, x) => ({ out: true, bg: `${x.night ? `${sky(...NIGHT)}${starsAt(h, 16)}` : sky(...SNOWY)}${p('M0 210q120-60 250-24t390-30v110H0z', '#F4FAFD')}${pine(60, 252, 1, true)}${pine(566, 250, 1.15, true)}${pine(500, 246, 0.7, true)}${r(0, 246, 640, 114, 0, '#fff')}${p('M0 250q160-18 320-2t320-6v20H0z', '#EAF4FA')}`, front: rows(34, (i) => c((i * 97 + h) % 640, (i * 59) % 350, 2.5 + (i % 3) * 1.2, '#fff', 'opacity=".9"')) }),
  night: (h) => ({ out: true, night: true, bg: `${sky(...NIGHT)}${starsAt(h, 30)}${p('M0 224q130-60 270-20t370-34v190H0z', '#33487A')}${r(0, 256, 640, 104, 0, '#3F6B52')}${p('M0 262q160-18 320-2t320-6v20H0z', '#4B7A5E')}` }),
  festnight: (h) => ({ out: true, night: true, bg: `${sky(...NIGHT)}${starsAt(h, 22)}${p('M0 220q130-70 270-24t370-34v190H0z', '#2B3A66')}${[20, 470].map((a) => `${r(a, 150, 150, 110, 4, '#7A4A2B')}${rows(6, (i) => p(`M${a - 8 + i * 28} 140h28v16q-14 12-28 0z`, i % 2 ? '#fff' : '#E4504F'))}${r(a + 12, 176, 126, 50, 3, '#FFE08A')}`).join('')}${r(0, 256, 640, 104, 0, '#7A6A5A')}` }),
  rain: (h) => { const b = PLACE.street(h); return { ...b, rain: true, bg: b.bg.replaceAll(DAY[0], GRAY[0]).replaceAll(DAY[1], GRAY[1]) }; },
  pool: (h) => ({ out: true, bg: `${sky(...DAY)}${cloudAt(120, 50)}${cloudAt(510, 60, 0.8)}${rows(16, (i) => r(i * 42, 150, 5, 60, 0, '#fff'))}${r(0, 160, 640, 5, 0, '#fff')}${r(0, 204, 640, 60, 0, '#4FB8E3')}${rows(8, (i) => p(`M${i * 84} 226q12-8 24 0t24 0`, 'none', 'rgba(255,255,255,.8)', 4))}${rows(12, (i) => c(20 + i * 54, 246, 7, i % 2 ? '#fff' : '#E4504F'))}${r(0, 258, 640, 102, 0, '#E9EEF1')}${rows(9, (i) => r(i * 76, 258, 3, 102, 0, '#D5DCE2'))}` }),
  house: (h, x) => ({ inside: true, table: '#C98B4E', bg: indoor(h, { ...x, wall: ['#F7EAD8', '#EFD8B8'], floor: '#C99560', extra: `${g(x.winSide === 'L' ? 556 : 84, 258, 1.02, O.door[1]())}` }) }),
};

const SLOTS = { 1: [150], 2: [118, 522], 3: [88, 196, 552] };
const rainOver = (h) => rows(46, (i) => p(`M${(i * 89 + h) % 660} ${(i * 61) % 350}l-5 17`, 'none', 'rgba(255,255,255,.75)', 3));
/** 圓形特寫框：戶外的小物件放大顯示 */
let clipId = 0;
const lens = (x, y, inner, rad = 50) => { const k = `lens${(clipId += 1)}`; return `${c(x, y, rad + 6, 'rgba(255,255,255,.55)')}${c(x, y, rad, '#FFFBF2')}<clipPath id="${k}">${c(x, y, rad, '#fff')}</clipPath><g clip-path="url(#${k})">${inner}</g>`; };
const LENS_SCALE = { fish: 0.72, box: 0.85, shoe: 0.72, shoes: 0.72, nest: 0.86, map: 0.78, bento: 0.78, letter: 0.92, curry: 0.8, ticket: 0.9, paint: 0.85, eel: 0.72, basket: 0.9, camera: 0.95, book: 0.82, broom: 0.75, mountain: 0.34, bubbles: 0.8, stone: 0.85, umbrella: 0.8 };

const LABELS = {
  'n4-r62': {}, 'n1-r33': { kanban: '特売' }, 'n3-r59': { kanban: '行列店' }, 'n3-r44': { kanban: '手書き' }, 'n5-r27': { notice: 'ごみの日' }, 'n5-r37': { notice: 'プール' }, 'n5-r45': { notice: '市民祭り' },
  'n5-r56': { notice: '特売' }, 'n5-r62': { notice: '使い方' }, 'n2-r44': { notice: '募集' }, 'n1-r28': { notice: '論文募集' }, 'n1-r37': { notice: '断水' }, 'n1-r47': { notice: '助成金' }, 'n2-r25': { notice: '会員規約' }, 'n2-r26': { notice: 'お客様の声' }, 'n2-r62': { notice: '校則' }, 'n4-r46': { notice: '運動教室' }, 'n4-r55': { notice: 'アルバイト' }, 'n3-r28': { notice: '駐車場' }, 'n3-r41': { notice: '予約' }, 'n3-r47': { notice: '優先席' }, 'n3-r56': { notice: '部屋' }, 'n3-r68': { notice: '展望台' }, 'n4-r40': { notice: '伝言板' }, 'n4-r35': { notice: 'お願い' }, 'n3-r62': { notice: '自転車' },
};
const TIME = { 'n1-r56': [95, 60], 'n5-r23': [300, 0], 'n4-r53': [90, 0], 'n2-r22': [120, 0], 'n5-r57': [180, 0] };
const NIGHT_IDS = new Set(['n1-r65', 'n3-r46', 'n2-r31', 'n1-r69', 'n1-r70', 'n3-r70']);

export function cover(id, spec) {
  const [place, who, things, say] = spec.split(':');
  const people = who.split(',').filter(Boolean), objs = things.split(',').filter(Boolean);
  const h = hash(id), flip = people.length !== 2 && (h >> 4) % 2 === 1;
  const night = NIGHT_IDS.has(id) || objs.includes('moon');
  const winSide = people.length === 1 ? (flip ? 'R' : 'L') : flip ? 'L' : 'R';
  const rainwin = objs.includes('rainwin') || (objs.includes('RAIN'));
  const wi = rainwin ? { glass: '#A9BCCB', winInner: `${cloudAt(64, 26, 1.1)}${rows(12, (i) => p(`M${(i * 23) % 128} ${30 + ((i * 17) % 56)}l-4 12`, 'none', '#fff', 3))}` } : night ? { glass: '#2B3A6E', winInner: `${c(88, 32, 15, '#FFE98A')}${[[20, 20], [44, 50], [110, 70], [26, 74]].map(([a, b]) => c(a, b, 2, '#FFF6C8')).join('')}` } : objs.includes('snowman') || objs.includes('sweater') ? { glass: '#CFE6F2', winInner: `${r(0, 70, 128, 22, 0, '#fff')}${rows(10, (i) => c((i * 29) % 128, (i * 19) % 70, 3, '#fff'))}` } : objs.includes('sun') ? { winInner: sunAt(90, 38, 0.6) } : {};
  const P = (PLACE[place] ?? (() => { throw new Error('沒有場景 ' + place); }))(h, { winSide, night, busy: objs.some((n) => O[n]?.[0] === 'w' && !['win', 'rainwin'].includes(n)), ...wi });
  if (place === 'train' || place === 'bus') P.ride = true;
  if (night && (place === 'sea' || place === 'river')) P.bg = [[DAY[0], NIGHT[0]], [DAY[1], NIGHT[1]], ['#5DB4DC', '#2F5C9C'], ['#A9D98F', '#3F6B52'], ['#8CCB78', '#4B7A5E'], ['#F6E2B3', '#B9A886'], ['#D8CDB4', '#8F8A7C']].reduce((s, [a, b]) => s.replaceAll(a, b), P.bg).replaceAll('fill="#fff"', 'fill="#6C7BB0"') + starsAt(h, 12);
  const xs = SLOTS[people.length].map((x) => (flip ? 640 - x : x));
  const L = LABELS[id] ?? {};
  const ctx = (n) => ({ label: L[n], ...(n === 'clock' && TIME[id] ? { h: TIME[id][0], min: TIME[id][1] } : n === 'clock' ? { h: (h % 12) * 30, min: ((h >> 3) % 12) * 30 } : {}), ...(n === 'tree' && place === 'forest' && objs.includes('leaf') ? { leaf: '#E07A4B' } : {}) });
  const art = (n) => { if (!O[n]) throw new Error('沒有物件 ' + n); return O[n][1](ctx(n)); };
  const kind = (n) => (O[n] ?? (() => { throw new Error('沒有物件 ' + n); })())[0];

  const kind2 = (n) => (['sun', 'moon', 'river'].includes(n) ? '' : kind(n));
  // 中間可用的範圍
  const cx = people.length === 1 ? (flip ? 230 : 410) : people.length === 3 ? (flip ? 260 : 380) : 320;
  const half = people.length === 1 ? 170 : people.length === 3 ? 100 : 124;
  let over2 = '', sky2 = '', wall = '', floor = '', tab = '', over = '';
  const small = [], hung = [], big = [];
  for (const n of objs) {
    const k = n === 'river' ? 'x' : kind(n);
    if (n === 'sun') { if (P.out) sky2 += sunAt(flip ? 566 : 78, 62, 0.95); }
    else if (n === 'moon') { if (P.out || place === 'airport') sky2 += place === 'airport' ? moonAt(flip ? 420 : 226, 74, 30) : moonAt(objs.length > 1 && objs.some((q) => ['s', 'w'].includes(kind2(q))) ? cx + 94 : cx, 66); }
    else if (n === 'rainwin' || n === 'win' || n === 'snowfall') continue;
    else if (n === 'river') floor += `${p('M0 300q160-26 320-6t320-10v76H0z', '#2F5C9C')}${rows(7, (i) => p(`M${i * 96 + 10} ${318 + (i % 2) * 16}q12-8 24 0t24 0`, 'none', '#F9C846', 3))}`;
    else if (n === 'RAIN' || n === 'rainfall') { if (P.out) over += rainOver(h); else over += ''; }
    else if (n === 'foot') floor += rows(7, (i) => `${e(cx - half + 10 + i * (half / 3.2), 312 - (i % 2) * 16, 8, 5, '#A9C4D6')}${c(cx - half + 21 + i * (half / 3.2), 310 - (i % 2) * 16, 3.4, '#A9C4D6')}`);
    else if (n === 'mark') { const hasW = objs.some((q) => q !== 'mark' && kind(q) === 'w'), hasS = objs.some((q) => q !== 'mark' && kind(q) === 's'); over += g(hasW && hasS ? cx + 84 : cx, hasW && !hasS ? 226 : objs.length === 1 && P.inside ? 200 : 116, 1, `<text font-size="${objs.length === 1 ? 92 : 64}" text-anchor="middle" fill="${/！/.test(say) ? '#E4504F' : '#4A90E2'}" stroke="#fff" stroke-width="10" paint-order="stroke">${/！/.test(say) ? '！' : '？'}</text>`); }
    else if (n === 'rainbow') sky2 += `<clipPath id="arc">${r(0, 0, 640, place === 'sea' ? 256 : 246, 0, '#fff')}</clipPath><g clip-path="url(#arc)">${art(n)}</g>`;
    else if (k === 'o') sky2 += art(n);
    else if (k === 'k') { const lensed = !P.inside && objs.some((q) => !['foot', 'mark', 'river'].includes(q) && kind(q) === 's'); over2 += objs.includes('rainbow') ? g(cx, 214, 1.1, art(n)) : g(lensed ? cx - 78 : cx, lensed ? 100 : 108, lensed ? 0.85 : 1.05, art(n)); }
    else if (k === 'w') hung.push(n);
    else if (k === 'f' && !(P.ride && n === 'mountain') || (n === 'shoe' || n === 'shoes') && P.inside) big.push(n);
    else small.push(n);
  }
  if (big.includes('desk')) small.splice(0);
  const pairSky = small.length > 0 && objs.some((n) => kind2(n) === 'k');
  const boardTop = place === 'classroom' || place === 'library' || place === 'bakery' || place === 'bookstore';
  const hx = people.length === 3 ? cx + (flip ? 1 : -1) * (hung.length > 1 ? 52 : 26) : cx;
  // 掛在牆上：室內直接掛，戶外的告示立在柱子上，其餘用特寫框
  hung.forEach((n, i) => {
    const x = hx + (hung.length === 1 ? (P.ride && small.length ? -58 : 0) : (i - (hung.length - 1) / 2) * 124);
    if ((n === 'notice' || n === 'kanban' || n === 'monument') && P.out) {
      floor += `${r(cx - 4 - 34, 210, 8, 104, 2, '#8A5A34')}${r(cx + 30, 210, 8, 104, 2, '#8A5A34')}${g(cx, 262, 1.18, art(n))}`;
    } else if (n === 'snowman') sky2 += lens(x, 78, g(x, 118, 0.78, art(n)), 54);
    else if (n === 'lantern') wall += g(x, P.out ? 104 : 112, 1.05, art(n));
    else if (P.out || P.ride || boardTop && place !== 'classroom') wall += lens(x, 66, g(x, 66 + 40 * (n === 'photo' ? 0.82 : 0.92), n === 'clock' ? 0.92 : 0.8, art(n)), 48);
    else wall += g(x, n === 'light' ? 70 : 132, n === 'painting' ? 1.15 : 1.06, art(n));
  });
  big.forEach((n, i) => {
    const wide = { train: 0.92, whale: 1.05, mountain: 0.9, bus: 0.95, truck: 1, store: 1.05, fire: 1 }[n] ?? 1.05;
    const m = big.length + (small.length && P.out && n !== 'train' ? 0 : 0);
    const x = m === 1 ? cx + (small.length && P.inside ? half * 0.55 : 0) : cx + (i - (m - 1) / 2) * half * 1.05;
    const s = wide * (big.includes('bus') && m > 1 ? 0.62 : m > 1 ? 0.8 : 1) * (n === 'door' && place === 'tatami' ? 0.62 : 1);
    const back = ['tree', 'house', 'store', 'mountain', 'door', 'shelf', 'phonebooth', 'fridge', 'train', 'sakura', 'whale', 'ship', 'submarine', 'piano', 'shoji'].includes(n);
    const tx2 = n === 'tree' && place === 'shrine' ? 452 : x;
    const y = n === 'mountain' ? 252 : n === 'whale' || n === 'ship' ? 246 : n === 'submarine' ? 256 : n === 'train' ? 262 : back ? 288 : 318;
    floor += g(tx2, y, s, art(n));
  });
  if (small.length) {
    if (P.inside && !(big.length && big[0] === 'desk')) {
      const only = big.length > 0, tx = only ? cx - half * 0.5 : cx, w = only ? 130 : Math.min(half * 2 - 6, 90 + small.length * 78);
      const col = P.table ?? '#C98B4E', top = 256;
      tab += `${r(tx - w / 2, top, w, 14, 7, col)}${r(tx - w / 2 + 14, top + 12, 12, 78, 3, col, 'opacity=".9"')}${r(tx + w / 2 - 26, top + 12, 12, 78, 3, col, 'opacity=".9"')}`;
      small.forEach((n, i) => { const x = tx + (i - (small.length - 1) / 2) * Math.min(small.length > 2 ? 84 : 112, (w + 6) / small.length); tab += g(x, top + 1, small.length > 2 ? 0.95 : 1.15, art(n)); });
    } else {
      const base = pairSky ? 1 : hung.length && P.out && !hung.some((n) => ['notice', 'kanban', 'lantern'].includes(n)) ? 1 : 0;
      const n0 = small.length + (P.ride && hung.length ? 1 : base), base2 = P.ride && hung.length ? 1 : base;
      small.forEach((n, i) => {
        const x = cx + (n0 === 1 ? 0 : (i + base2 - (n0 - 1) / 2) * 116);
        const y = big.length === 0 && !hung.some((q) => ['notice', 'kanban'].includes(q)) && !objs.some((q) => ['moon', 'bubbles', 'rainbow'].includes(q)) && n0 === 1 && !P.ride ? 118 : hung.includes('lantern') ? 176 : 64;
        const rad = y === 118 ? 74 : 48, s = y === 118 ? 1.35 : 0.88;
        const q = s * (LENS_SCALE[n] ?? 1), tall = { umbrella: 90, phone: 78, broom: 100, brush: 84, paper: 84, menu: 86, coin: 63, flower: 72, sprout: 60, persimmon: 42, nest: 50, stone: 42, fish: 60, map: 60, shoe: 34, shoes: 34, bento: 40, curry: 40, ticket: 40, leaf: 60, key: 44, paint: 42, box: 70, egg: 40, mountain: 118, bread: 60, eel: 48, bug: 56 }[n] ?? 62; tab += lens(x, y, g(x, y + (tall / 2) * q, q, art(n)), rad);
      });
      if (base) wall = wall.replace(/^/, '');
    }
  }
  // 戶外同時有「掛牆物」與小物：把掛牆特寫移到左邊那格
  if (P.out && small.length && hung.length && !hung.some((n) => ['notice', 'kanban', 'lantern', 'snowman'].includes(n))) {
    const n0 = small.length + 1, x = cx + (0 - (n0 - 1) / 2) * 116, n = hung[0];
    wall = lens(x, 64, g(x, 64 + 37, 0.9, art(n)), 48);
  }

  const mood = (i) => {
    const s = say ?? '';
    if (i === 0) {
      if (/！/.test(s)) return { eye: 'happy', m: 'open', arms: 'up' };
      if (/？|…/.test(s)) return { eye: 'open', m: 'o', arms: 'down' };
      return { eye: 'happy', m: s ? 'open' : 'smile', arms: s ? 'wave' : 'down' };
    }
    return pick([{ eye: 'open', m: 'smile', arms: 'down' }, { eye: 'happy', m: 'smile', arms: 'wave' }, { eye: 'happy', m: 'smile', arms: 'down' }], h, 3 + i);
  };
  const figs = people.map((n, i) => figure(n, xs[i], place === 'bath' ? 332 : 344, mood(i), place === 'bath')).join('');
  let talk = '';
  if (say) {
    const s = (LOOK[people[0]].s ?? 1) * 0.98, w = Array.from(say).length * 21 + 32;
    const bx = Math.max(w / 2 + 8, Math.min(640 - w / 2 - 8, xs[0] + (flip ? -10 : 10)));
    talk = bubble({ x: bx, y: 344 - 158 * s - 32, text: say, w, size: 21, tail: bx > xs[0] ? -1 : bx < xs[0] - 4 ? 1 : flip ? 1 : -1, cls: '' });
  }
  const snowO = objs.includes('snowfall') ? '' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="800" height="450">${P.bg}${sky2}${over2}${wall}${floor}${tab}${P.front ? `${figs}${P.front}` : figs}${P.rain ? rainOver(h) : ''}${over}${talk}${snowO}</svg>`;
}

if (process.argv[1].endsWith('cover.mjs')) {
  const [list, out, ...only] = process.argv.slice(2);
  const pw = createRequire(import.meta.url)('playwright');
  const b = await pw.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const pg = await (await b.newContext({ viewport: { width: 800, height: 450 } })).newPage();
  const font = process.env.COVER_FONT ? `@font-face{font-family:CoverJP;font-weight:700;src:url(data:font/woff2;base64,${fs.readFileSync(process.env.COVER_FONT).toString('base64')})}` : '';
  await pg.setContent(`<style>${font}body{margin:0}text{font-family:CoverJP,'IPAPGothic',sans-serif;font-weight:700}</style><div id="a">あ</div>`);
  await pg.evaluate(() => document.fonts.load('700 20px CoverJP', 'あ亜'));
  fs.mkdirSync(out, { recursive: true });
  for (const line of fs.readFileSync(list, 'utf8').trim().split('\n')) {
    const [id, , , spec] = line.split('|');
    if (only.length && !only.some((o) => id.startsWith(o))) continue;
    try {
      const svg = cover(id, spec);
      await pg.evaluate((s) => { document.getElementById('a').innerHTML = s; }, svg);
      await pg.screenshot({ path: `${out}/${id}.png` });
    } catch (err) { console.log(id, err.message); }
  }
  await b.close();
}
