/**
 * Generates the sample artwork used by the block showcase (/design-system/blocks) and the seed script.
 * Everything is drawn as SVG and rasterised with sharp, so no stock photos or downloads are needed.
 *
 *   node scripts/generate-sample-images.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const OUT = path.resolve('public/images/samples')

// Brand-adjacent palette (indigo / violet / teal / amber) to keep samples cohesive.
const palettes = {
  indigo: ['#4f46e5', '#7c3aed', '#c7d2fe'],
  teal: ['#0d9488', '#0891b2', '#ccfbf1'],
  amber: ['#d97706', '#db2777', '#fde68a'],
  slate: ['#1e293b', '#4f46e5', '#e2e8f0'],
  violet: ['#7c3aed', '#db2777', '#ede9fe'],
  sky: ['#0284c7', '#4f46e5', '#e0f2fe'],
}

/** Editorial abstract artwork: deep gradient, glowing colour fields, crisp line geometry and glass shapes. */
function abstract({ width, height, palette, seed = 1 }) {
  const [a, b, c] = palettes[palette]
  const r = (n) => (Math.sin(seed * 9301 + n * 49297) + 1) / 2
  const max = Math.max(width, height)
  const glow = (cx, cy, rad, color, opacity) =>
    `<circle cx="${Math.round(cx)}" cy="${Math.round(cy)}" r="${Math.round(rad)}" fill="${color}" opacity="${opacity}"/>`
  const ox = width * (0.55 + r(1) * 0.25)
  const oy = height * (0.35 + r(2) * 0.3)
  const rings = [0.12, 0.2, 0.28, 0.36, 0.44]
    .map(
      (f, i) =>
        `<circle cx="${Math.round(ox)}" cy="${Math.round(oy)}" r="${Math.round(f * max)}" fill="none" stroke="#fff" stroke-opacity="${0.28 - i * 0.045}" stroke-width="2"/>`,
    )
    .join('')
  const dots = Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2 + r(i) * 0.3
    const rad = max * 0.28
    return `<circle cx="${Math.round(ox + Math.cos(angle) * rad)}" cy="${Math.round(oy + Math.sin(angle) * rad)}" r="${3 + Math.round(r(i + 5) * 4)}" fill="#fff" opacity=".55"/>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0f172a"/><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${Math.round(width / 18)}"/></filter>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".06"/></linearGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#fff" stroke-opacity=".06"/></pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <g filter="url(#blur)">
    ${glow(ox, oy, max * 0.22, c, 0.75)}
    ${glow(width * 0.15, height * 0.85, max * 0.25, b, 0.8)}
    ${glow(width * (0.2 + r(4) * 0.2), height * 0.15, max * 0.16, a, 0.9)}
  </g>
  <rect width="100%" height="100%" fill="url(#grid)"/>
  ${rings}
  ${dots}
  <rect x="${Math.round(width * 0.08)}" y="${Math.round(height * 0.58)}" width="${Math.round(width * 0.26)}" height="${Math.round(height * 0.26)}" rx="${Math.round(max * 0.025)}" fill="url(#glass)" stroke="#fff" stroke-opacity=".35"/>
  <circle cx="${Math.round(ox)}" cy="${Math.round(oy)}" r="${Math.round(max * 0.06)}" fill="url(#glass)" stroke="#fff" stroke-opacity=".5"/>
</svg>`
}

/** A product dashboard mock-up: the kind of hero visual a SaaS site would use. */
function dashboard({ width = 1600, height = 1100 }) {
  const bars = [62, 80, 45, 92, 70, 85, 58, 96, 74, 88, 66, 99]
    .map((h, i) => {
      const x = 640 + i * 70
      const barH = h * 3.4
      return `<rect x="${x}" y="${830 - barH}" width="40" height="${barH}" rx="8" fill="${i === 11 ? '#4f46e5' : '#c7d2fe'}"/>`
    })
    .join('')
  const rows = [0, 1, 2, 3]
    .map(
      (i) => `<g transform="translate(120 ${560 + i * 92})">
        <circle cx="24" cy="24" r="24" fill="${['#c7d2fe', '#fde68a', '#ccfbf1', '#fbcfe8'][i]}"/>
        <rect x="68" y="8" width="${220 - i * 22}" height="14" rx="7" fill="#1e293b" opacity=".75"/>
        <rect x="68" y="32" width="${150 + i * 12}" height="10" rx="5" fill="#94a3b8" opacity=".6"/>
      </g>`,
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2ff"/><stop offset="1" stop-color="#f5f3ff"/></linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="24" stdDeviation="30" flood-color="#312e81" flood-opacity=".18"/></filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <g filter="url(#shadow)">
    <rect x="60" y="60" width="${width - 120}" height="${height - 120}" rx="28" fill="#fff"/>
  </g>
  <rect x="60" y="60" width="${width - 120}" height="80" rx="28" fill="#f8fafc"/>
  <rect x="60" y="112" width="${width - 120}" height="28" fill="#f8fafc"/>
  <circle cx="110" cy="100" r="9" fill="#f87171"/><circle cx="140" cy="100" r="9" fill="#fbbf24"/><circle cx="170" cy="100" r="9" fill="#34d399"/>
  <rect x="120" y="190" width="280" height="22" rx="11" fill="#1e293b"/>
  <rect x="120" y="226" width="200" height="14" rx="7" fill="#94a3b8" opacity=".7"/>
  ${[0, 1, 2]
    .map(
      (i) => `<g transform="translate(${120 + i * 150} 290)"><rect width="130" height="190" rx="18" fill="${['#eef2ff', '#fef3c7', '#ccfbf1'][i]}"/>
        <rect x="20" y="28" width="60" height="12" rx="6" fill="#64748b" opacity=".6"/>
        <rect x="20" y="60" width="88" height="34" rx="8" fill="${['#4f46e5', '#d97706', '#0d9488'][i]}"/>
        <rect x="20" y="140" width="70" height="10" rx="5" fill="#64748b" opacity=".4"/></g>`,
    )
    .join('')}
  ${rows}
  <rect x="600" y="190" width="${width - 720}" height="680" rx="22" fill="#f8fafc"/>
  <rect x="640" y="230" width="220" height="20" rx="10" fill="#1e293b" opacity=".8"/>
  <rect x="640" y="264" width="150" height="12" rx="6" fill="#94a3b8" opacity=".7"/>
  <path d="M640 520 C760 440 860 560 980 470 S1200 380 1420 420" fill="none" stroke="#7c3aed" stroke-width="6" stroke-linecap="round" opacity=".5"/>
  ${bars}
</svg>`
}

function avatar({ initials, palette }) {
  const [a, b] = palettes[palette]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="256" height="256" fill="url(#g)"/>
  <circle cx="128" cy="104" r="46" fill="#fff" opacity=".9"/>
  <path d="M44 236c10-50 46-76 84-76s74 26 84 76" fill="#fff" opacity=".9"/>
  <text x="128" y="118" font-family="Arial, Helvetica, sans-serif" font-size="40" font-weight="700" text-anchor="middle" fill="${a}">${initials}</text>
</svg>`
}

/** Fictional company wordmarks for the logo cloud. */
function logo({ name, mark }) {
  const width = 80 + name.length * 26
  const shapes = {
    circle: '<circle cx="28" cy="40" r="20" fill="#1e293b"/><circle cx="28" cy="40" r="9" fill="#fff"/>',
    square: '<rect x="8" y="20" width="40" height="40" rx="10" fill="#1e293b"/><rect x="20" y="32" width="16" height="16" rx="3" fill="#fff"/>',
    triangle: '<path d="M28 18 50 60H6Z" fill="#1e293b"/>',
    bolt: '<path d="M34 14 14 46h14l-6 22 22-34H30Z" fill="#1e293b"/>',
    wave: '<path d="M6 46c8-14 16-14 22 0s14 14 22 0" fill="none" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>',
    hex: '<path d="M28 16 48 28v24L28 64 8 52V28Z" fill="#1e293b"/>',
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="80" viewBox="0 0 ${width} 80">
  ${shapes[mark]}
  <text x="62" y="52" font-family="Arial, Helvetica, sans-serif" font-size="32" font-weight="700" letter-spacing="-1" fill="#1e293b">${name}</text>
</svg>`
}

const images = [
  { file: 'hero-dashboard.webp', svg: dashboard({}) },
  { file: 'abstract-indigo.webp', svg: abstract({ width: 1920, height: 1080, palette: 'indigo', seed: 2 }) },
  { file: 'abstract-teal.webp', svg: abstract({ width: 1600, height: 1200, palette: 'teal', seed: 5 }) },
  { file: 'abstract-amber.webp', svg: abstract({ width: 1600, height: 1200, palette: 'amber', seed: 8 }) },
  { file: 'abstract-slate.webp', svg: abstract({ width: 1600, height: 1200, palette: 'slate', seed: 3 }) },
  { file: 'abstract-violet.webp', svg: abstract({ width: 1600, height: 1200, palette: 'violet', seed: 13 }) },
  { file: 'abstract-sky.webp', svg: abstract({ width: 1600, height: 1200, palette: 'sky', seed: 21 }) },
  { file: 'avatar-1.webp', svg: avatar({ initials: 'AM', palette: 'indigo' }) },
  { file: 'avatar-2.webp', svg: avatar({ initials: 'JR', palette: 'teal' }) },
  { file: 'avatar-3.webp', svg: avatar({ initials: 'SK', palette: 'amber' }) },
  { file: 'avatar-4.webp', svg: avatar({ initials: 'LP', palette: 'violet' }) },
  { file: 'logo-northwind.png', svg: logo({ name: 'Northwind', mark: 'circle' }) },
  { file: 'logo-blockly.png', svg: logo({ name: 'Blockly', mark: 'square' }) },
  { file: 'logo-summit.png', svg: logo({ name: 'Summit', mark: 'triangle' }) },
  { file: 'logo-voltra.png', svg: logo({ name: 'Voltra', mark: 'bolt' }) },
  { file: 'logo-tidal.png', svg: logo({ name: 'Tidal', mark: 'wave' }) },
  { file: 'logo-hexa.png', svg: logo({ name: 'Hexa', mark: 'hex' }) },
]

await mkdir(OUT, { recursive: true })
for (const { file, svg } of images) {
  const image = sharp(Buffer.from(svg))
  const output = file.endsWith('.png') ? image.png({ compressionLevel: 9 }) : image.webp({ quality: 82 })
  const buffer = await output.toBuffer()
  await writeFile(path.join(OUT, file), buffer)
  const { width, height } = await sharp(buffer).metadata()
  console.log(`${file.padEnd(24)} ${width}×${height}  ${(buffer.length / 1024).toFixed(1)} KB`)
}
