// Titan · Programme 3 — les 7 peaux de rang, les teintes de profil et les sceaux dessinés
// (portage de Ranks.kt et Sceau.kt : mêmes couleurs, mêmes tracés, aucun PNG).

export const SKINS = [
  { nom: 'Recrue',     seuil: 0,   base: '#8C9099', clair: '#C8CCD4', fonce: '#50545E', encre: '#0B0C10' },
  { nom: 'Combattant', seuil: 4,   base: '#C08A5E', clair: '#F0C49B', fonce: '#7B5233', encre: '#1C0F06' },
  { nom: 'Guerrier',   seuil: 12,  base: '#5A9AD8', clair: '#A9D3FC', fonce: '#2D6398', encre: '#05121F' },
  { nom: 'Élite',      seuil: 24,  base: '#B9C3D2', clair: '#EAF0F8', fonce: '#667180', encre: '#0C1119' },
  { nom: 'Champion',   seuil: 40,  base: '#D9A441', clair: '#FFD98A', fonce: '#8A6220', encre: '#1E1300' },
  { nom: 'Titan',      seuil: 64,  base: '#8E8CFF', clair: '#D2D0FF', fonce: '#4A47B8', encre: '#0E0C33' },
  { nom: 'Légende',    seuil: 100, base: '#4FD8C4', clair: '#C9FFF4', fonce: '#18707A', encre: '#032220' },
];

export const tint = u => (u === 0 ? '#FF7954' : '#C799FF');
export const portraitSrc = u => (u === 0 ? 'img/ottman.webp' : 'img/laura.webp');

let uid = 0;
const n = v => (+v.toFixed(2));

/** Sceau de rang dessiné en SVG (port fidèle de Sceau.kt). */
export function sceauSvg(rang, size) {
  const r0 = Math.max(0, Math.min(SKINS.length - 1, rang));
  const skin = SKINS[r0];
  const d = size, c = d / 2, r = d * 0.40, unit = d / 48;
  const sw = Math.max(1.2, unit * [1.6, 2.1, 2.1, 2.1, 2.5, 3.0, 2.5][r0]);
  const id = 'sg' + (++uid);
  let o = `<svg class="seal" viewBox="0 0 ${d} ${d}" width="${d}" height="${d}" aria-hidden="true">`;
  o += `<defs><radialGradient id="${id}" cx="50%" cy="50%" r="50%">`
    + `<stop offset="0%" stop-color="${skin.base}" stop-opacity=".30"/>`
    + `<stop offset="50%" stop-color="${skin.base}" stop-opacity=".12"/>`
    + `<stop offset="100%" stop-color="${skin.base}" stop-opacity="0"/>`
    + `</radialGradient></defs>`;
  o += `<circle cx="${n(c)}" cy="${n(c)}" r="${n(d * 0.5)}" fill="url(#${id})"/>`;
  o += `<circle cx="${n(c)}" cy="${n(c)}" r="${n(r)}" fill="none" stroke="${skin.clair}" stroke-width="${n(sw)}"/>`;
  if (r0 === 2) o += `<circle cx="${n(c)}" cy="${n(c)}" r="${n(r * 0.80)}" fill="none" stroke="${skin.clair}" stroke-opacity=".72" stroke-width="${n(unit * 1.1)}"/>`;
  if (r0 === 4) o += `<circle cx="${n(c)}" cy="${n(c)}" r="${n(r * 0.72)}" fill="none" stroke="${skin.clair}" stroke-opacity=".72" stroke-width="${n(unit * 1.0)}"/>`;
  const notches = r0 === 1 || r0 === 2 ? 4 : (r0 === 3 || r0 === 4 ? 8 : 0);
  for (let i = 0; i < notches; i++) {
    const a = 2 * Math.PI * i / notches, dx = Math.cos(a), dy = Math.sin(a);
    o += `<line x1="${n(c + dx * r * 0.98)}" y1="${n(c + dy * r * 0.98)}" x2="${n(c + dx * r * 1.17)}" y2="${n(c + dy * r * 1.17)}" stroke="#fff" stroke-opacity=".86" stroke-width="${n(unit * 1.25)}" stroke-linecap="round"/>`;
  }
  if (r0 === 3) o += `<circle cx="${n(c)}" cy="${n(c - (r + unit * 3.4))}" r="${n(unit * 1.5)}" fill="#fff"/>`;
  if (r0 === 5) {
    const w = r * 0.40, h = r * 1.00, sw2 = unit * 1.35;
    o += `<rect x="${n(c - w * 1.35)}" y="${n(c - h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(w * 0.46)}" fill="none" stroke="${skin.clair}" stroke-width="${n(sw2)}"/>`;
    o += `<rect x="${n(c + w * 0.35)}" y="${n(c - h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(w * 0.46)}" fill="none" stroke="${skin.clair}" stroke-width="${n(sw2)}"/>`;
  }
  if (r0 === 6) {
    for (let i = 0; i < 12; i++) {
      const a = 2 * Math.PI * i / 12, dx = Math.cos(a), dy = Math.sin(a);
      o += `<line x1="${n(c + dx * r * 0.97)}" y1="${n(c + dy * r * 0.97)}" x2="${n(c + dx * r * 1.17)}" y2="${n(c + dy * r * 1.17)}" stroke="${skin.clair}" stroke-width="${n(unit * 1.15)}" stroke-linecap="round"/>`;
    }
  }
  return o + '</svg>';
}

/** Le portrait rond entouré du sceau du rang (PortraitSceau). */
export function portraitSceau(u, rang, size) {
  const pad = size * 0.19;
  return `<div class="psceau" style="width:${size}px;height:${size}px">`
    + `<img src="${portraitSrc(u)}" alt="" style="left:${n(pad)}px;top:${n(pad)}px;width:${n(size - pad * 2)}px;height:${n(size - pad * 2)}px">`
    + sceauSvg(rang, size) + '</div>';
}

/** Rail d'XP à encoches de 25/50/75 % (RailXp). */
export function railXp(value, max, color, height = 5) {
  const f = max <= 0 ? 0 : Math.max(0, Math.min(1, value / max));
  const notches = [0.25, 0.5, 0.75].map(x => `<em style="left:calc(${x * 100}% - 1px)"></em>`).join('');
  return `<div class="rail" style="height:${height}px"><i style="width:${n(f * 100)}%;background:${color}"></i>${notches}</div>`;
}
