// Daftar tema dan palet warna, serta fungsi untuk menerapkannya ke halaman.
export const THEMES = [
  { id: 'clay', name: 'Claymorphism', desc: 'Lembut, tebal, seperti tanah liat' },
  { id: 'glass', name: 'Glassmorphism', desc: 'Kaca buram dengan latar bergradasi' },
  { id: 'neumorph', name: 'Neumorphism', desc: 'Timbul dan tenggelam satu warna' },
  { id: 'brutal', name: 'Brutalism', desc: 'Garis tebal, bayangan keras' },
  { id: 'tech4', name: 'Tech 4.0', desc: 'Gaya cetak biru industri, kotak-kotak' },
  { id: 'tech5', name: 'Tech 5.0', desc: 'Futuristik gelap dengan pendar cahaya' },
  { id: 'minimal', name: 'Minimalis Flat', desc: 'Bersih, datar, tanpa hiasan' },
  { id: 'dark', name: 'Mode Gelap', desc: 'Nyaman untuk belajar malam hari' },
  { id: 'neon', name: 'Neon Cyberpunk', desc: 'Hitam pekat dengan garis neon' },
  { id: 'retro', name: 'Retro Pixel', desc: 'Kotak tegas ala permainan lama' },
  { id: 'aurora', name: 'Aurora', desc: 'Gradasi bergerak pelan' },
  { id: 'material', name: 'Material', desc: 'Kartu berlapis dengan elevasi' },
];

export const PALETTES = [
  { id: 'pastel', name: 'Pastel (lilac, powder blue, soft pink)', a1: '#b8a1ea', a2: '#a9cff0', a3: '#f4b6d2', bg: '#f1ebfb', surface: '#f9f6fe', text: '#3a3350' },
  { id: 'red', name: 'Merah', a1: '#d64550', a2: '#f08a5d', a3: '#f2b5b5', bg: '#fdeeee', surface: '#fff7f7', text: '#3b1519' },
  { id: 'navy', name: 'Navy', a1: '#1f3a6e', a2: '#4a6fa5', a3: '#8fb3e0', bg: '#e8eef8', surface: '#f5f8fd', text: '#14213d' },
  { id: 'luxgreen', name: 'Luxury Green', a1: '#1f5f4a', a2: '#c9a24b', a3: '#8fbf9f', bg: '#e9f1ec', surface: '#f6fbf8', text: '#12291f' },
  { id: 'luxcream', name: 'Luxury Cream', a1: '#b08d57', a2: '#d9c3a0', a3: '#8c6f4a', bg: '#f6efe2', surface: '#fcf8ef', text: '#3d3022' },
  { id: 'luxbrown', name: 'Luxury Brown', a1: '#6b4423', a2: '#a47148', a3: '#d2b48c', bg: '#efe4d8', surface: '#f8f2ea', text: '#2b1b0e' },
  { id: 'teal', name: 'Teal', a1: '#1c9a9a', a2: '#7fd1c7', a3: '#ffd29b', bg: '#e6f4f3', surface: '#f4fbfa', text: '#10302f' },
  { id: 'orange', name: 'Oranye Senja', a1: '#f08a3c', a2: '#f6c26b', a3: '#f29db5', bg: '#fdf0e3', surface: '#fff8f1', text: '#3d2410' },
  { id: 'royal', name: 'Ungu Royal', a1: '#6d3fc0', a2: '#b794f6', a3: '#f0abfc', bg: '#efe8fb', surface: '#f8f4fe', text: '#271548' },
  { id: 'rosegold', name: 'Rose Gold', a1: '#c98b8b', a2: '#e8c4b8', a3: '#b76e79', bg: '#f8ecea', surface: '#fdf6f4', text: '#4a2b2d' },
  { id: 'mono', name: 'Hitam Putih', a1: '#2b2b2b', a2: '#7a7a7a', a3: '#bdbdbd', bg: '#ececec', surface: '#fafafa', text: '#111111' },
];

const LOOK_KEY = 'catchup_look';
export const DEFAULT_LOOK = { theme: 'clay', palette: 'pastel', customColor: '#8b6fe0' };

function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
}
function hexToHsl(hex) {
  let [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const onColor = (hex) => (luminance(hex) > 0.45 ? '#1b1626' : '#ffffff');

export function customPalette(hex) {
  const [h, s] = hexToHsl(hex);
  const sat = Math.max(35, Math.min(s, 85));
  return {
    id: 'custom', name: 'Warna sendiri',
    a1: hex,
    a2: hslToHex(h + 40, sat, 72),
    a3: hslToHex(h - 45, sat, 80),
    bg: hslToHex(h, Math.min(sat, 60), 95),
    surface: hslToHex(h, Math.min(sat, 60), 98),
    text: hslToHex(h, 30, 16),
  };
}

export function getPalette(id, customColor) {
  if (id === 'custom') return customPalette(customColor || DEFAULT_LOOK.customColor);
  return PALETTES.find((p) => p.id === id) || PALETTES[0];
}

export function applyLook(look) {
  const l = { ...DEFAULT_LOOK, ...look };
  const p = getPalette(l.palette, l.customColor);
  const root = document.documentElement;
  root.dataset.theme = l.theme;
  const set = (k, v) => root.style.setProperty(k, v);
  set('--a1', p.a1); set('--a2', p.a2); set('--a3', p.a3);
  set('--pbg', p.bg); set('--psurface', p.surface); set('--ptext', p.text);
  set('--on1', onColor(p.a1)); set('--on2', onColor(p.a2)); set('--on3', onColor(p.a3));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', p.a1);
  try { localStorage.setItem(LOOK_KEY, JSON.stringify(l)); } catch (e) { /* abaikan */ }
}

export function loadSavedLook() {
  try { return JSON.parse(localStorage.getItem(LOOK_KEY)) || DEFAULT_LOOK; } catch (e) { return DEFAULT_LOOK; }
}
