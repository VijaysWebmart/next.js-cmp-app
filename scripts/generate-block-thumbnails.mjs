/**
 * Draws the wireframe thumbnails shown in the CMS "Add section" drawer (public/blocks/*.svg).
 * 480×320 (3:2) as Payload recommends. One visual language: slate lines, indigo accent, white cards.
 *
 *   node scripts/generate-block-thumbnails.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = path.resolve('public/blocks')
const W = 480
const H = 320
const C = {
  bg: '#f1f5f9',
  card: '#ffffff',
  line: '#cbd5e1',
  text: '#334155',
  soft: '#e2e8f0',
  accent: '#4f46e5',
  accentSoft: '#c7d2fe',
  dark: '#1e1b4b',
}

const rect = (x, y, w, h, fill, rx = 6, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`
const bar = (x, y, w, h = 8, fill = C.line) => rect(x, y, w, h, fill, h / 2)
const heading = (x, y, w, h = 14) => bar(x, y, w, h, C.text)
const button = (x, y, w = 70, primary = true) =>
  primary ? rect(x, y, w, 24, C.accent, 6) : rect(x, y, w, 24, C.card, 6, `stroke="${C.line}" stroke-width="1.5"`)
const image = (x, y, w, h, rx = 10) => `<g>
  ${rect(x, y, w, h, C.accentSoft, rx)}
  <path d="M${x + w * 0.15} ${y + h * 0.78} L${x + w * 0.42} ${y + h * 0.42} L${x + w * 0.6} ${y + h * 0.62} L${x + w * 0.72} ${y + h * 0.5} L${x + w * 0.88} ${y + h * 0.78} Z" fill="#a5b4fc"/>
  <circle cx="${x + w * 0.72}" cy="${y + h * 0.28}" r="${Math.min(w, h) * 0.08}" fill="#a5b4fc"/>
</g>`
const card = (x, y, w, h) => rect(x, y, w, h, C.card, 10, `stroke="${C.soft}" stroke-width="1.5"`)
const icon = (x, y) => rect(x, y, 22, 22, C.accentSoft, 6) + rect(x + 7, y + 7, 8, 8, C.accent, 2)
const center = (w) => (W - w) / 2
const svg = (body, bg = C.bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">${rect(0, 0, W, H, bg, 0)}${body}</svg>\n`

const thumbnails = {
  hero: svg(`
    ${rect(0, 0, W, H, 'url(#dots)', 0)}
    <defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${C.line}"/></pattern></defs>
    ${rect(36, 86, 86, 16, C.card, 8, `stroke="${C.soft}"`)}
    ${heading(36, 116, 180, 18)}${heading(36, 142, 140, 18)}
    ${bar(36, 176, 170)}${bar(36, 192, 130)}
    ${button(36, 218, 76)}${button(122, 218, 76, false)}
    ${image(252, 62, 196, 196, 14)}`),

  content: svg(`
    ${card(60, 32, 360, 256)}
    ${heading(96, 64, 200, 16)}
    ${bar(96, 98, 288)}${bar(96, 114, 270)}${bar(96, 130, 280)}${bar(96, 146, 210)}
    ${heading(96, 178, 140, 12)}
    ${bar(96, 204, 288)}${bar(96, 220, 250)}${bar(96, 236, 180)}`),

  'media-content': svg(`
    ${image(32, 56, 200, 208, 14)}
    ${bar(262, 86, 60, 8, C.accent)}
    ${heading(262, 104, 170, 16)}${heading(262, 128, 120, 16)}
    ${bar(262, 162, 180)}${bar(262, 178, 160)}${bar(262, 194, 170)}
    ${button(262, 222, 80)}`),

  'feature-grid': svg(`
    ${heading(center(180), 30, 180, 14)}${bar(center(240), 54, 240)}
    ${[0, 1, 2]
      .map((i) => {
        const x = 32 + i * 144
        return `${card(x, 90, 128, 96)}${icon(x + 14, 104)}${heading(x + 14, 138, 70, 10)}${bar(x + 14, 156, 96, 6)}${bar(x + 14, 168, 80, 6)}`
      })
      .join('')}
    ${[0, 1, 2]
      .map((i) => {
        const x = 32 + i * 144
        return `${card(x, 200, 128, 96)}${icon(x + 14, 214)}${heading(x + 14, 248, 70, 10)}${bar(x + 14, 266, 96, 6)}${bar(x + 14, 278, 80, 6)}`
      })
      .join('')}`),

  faq: svg(`
    ${bar(36, 70, 50, 8, C.accent)}${heading(36, 88, 130, 16)}${heading(36, 112, 100, 16)}${bar(36, 142, 120)}${bar(36, 158, 100)}
    ${card(196, 40, 252, 240)}
    ${[0, 1, 2, 3, 4]
      .map((i) => {
        const y = 40 + i * 48
        return `${i ? `<path d="M196 ${y}H448" stroke="${C.soft}" stroke-width="1.5"/>` : ''}${heading(214, y + 20, 150 - i * 10, 9)}<circle cx="424" cy="${y + 24}" r="9" stroke="${C.line}" stroke-width="1.5"/><path d="M420 ${y + 24}h8M424 ${y + 20}v8" stroke="${C.text}" stroke-width="1.5"/>`
      })
      .join('')}`),

  media: svg(`
    ${image(48, 36, 384, 216, 14)}
    ${bar(center(160), 270, 160, 7)}`),

  gallery: svg(`
    ${heading(center(140), 24, 140, 14)}
    ${[0, 1, 2]
      .map((col) =>
        [0, 1]
          .map((row) => image(32 + col * 142, 58 + row * 128, 132, 116, 10))
          .join(''),
      )
      .join('')}`),

  'call-to-action': svg(`
    ${rect(32, 64, 416, 192, C.accent, 20)}
    <circle cx="420" cy="80" r="70" fill="#fff" opacity=".1"/><circle cx="60" cy="250" r="60" fill="#fff" opacity=".08"/>
    ${bar(center(220), 112, 220, 16, '#fff')}
    ${bar(center(260), 142, 260, 8, '#a5b4fc')}${bar(center(200), 158, 200, 8, '#a5b4fc')}
    ${rect(160, 190, 74, 26, '#fff', 6)}${rect(246, 190, 74, 26, '#6366f1', 6)}`),

  stats: svg(`
    ${heading(center(160), 64, 160, 14)}${bar(center(220), 88, 220)}
    ${[0, 1, 2, 3]
      .map((i) => {
        const x = 40 + i * 104
        return `<path d="M${x} 140V230" stroke="${C.accentSoft}" stroke-width="3"/>${bar(x + 14, 148, 62, 26, C.accent)}${heading(x + 14, 190, 66, 9)}${bar(x + 14, 208, 54, 6)}`
      })
      .join('')}`),

  testimonials: svg(`
    ${heading(center(170), 28, 170, 14)}
    ${[0, 1, 2]
      .map((i) => {
        const x = 32 + i * 144
        const h = [150, 190, 130][i]
        return `${card(x, 64, 128, h)}
          <text x="${x + 14}" y="${96}" font-family="Georgia, serif" font-size="30" fill="${C.accentSoft}">“</text>
          ${bar(x + 14, 104, 100, 6)}${bar(x + 14, 116, 96, 6)}${bar(x + 14, 128, 80, 6)}
          <circle cx="${x + 26}" cy="${64 + h - 26}" r="12" fill="${C.accentSoft}"/>${heading(x + 44, 64 + h - 32, 56, 8)}${bar(x + 44, 64 + h - 20, 40, 5)}`
      })
      .join('')}`),

  pricing: svg(`
    ${heading(center(150), 22, 150, 14)}
    ${[0, 1, 2]
      .map((i) => {
        const x = 32 + i * 144
        const highlighted = i === 1
        return `${rect(x, 54, 128, 244, C.card, 12, `stroke="${highlighted ? C.accent : C.soft}" stroke-width="${highlighted ? 2.5 : 1.5}"`)}
          ${highlighted ? rect(x + 14, 46, 60, 16, C.accent, 8) : ''}
          ${heading(x + 14, 78, 50, 9)}${bar(x + 14, 104, 70, 20, C.text)}
          ${highlighted ? rect(x + 14, 140, 100, 22, C.accent, 6) : rect(x + 14, 140, 100, 22, C.card, 6, `stroke="${C.line}" stroke-width="1.5"`)}
          ${[0, 1, 2, 3, 4].map((j) => `<circle cx="${x + 19}" cy="${184 + j * 20}" r="4" fill="${C.accent}"/>${bar(x + 30, 180 + j * 20, 70 - j * 6, 7)}`).join('')}`
      })
      .join('')}`),

  'feature-accordion': svg(`
    ${heading(center(170), 26, 170, 14)}${bar(center(230), 50, 230)}
    ${rect(32, 82, 196, 70, C.card, 10, `stroke="${C.accent}" stroke-width="2"`)}
    ${icon(46, 96)}${heading(80, 100, 110, 10)}${bar(80, 120, 130, 6)}${bar(80, 132, 100, 6)}
    ${[0, 1, 2]
      .map((i) => {
        const y = 164 + i * 44
        return `${card(32, y, 196, 36)}${rect(46, y + 9, 18, 18, C.accentSoft, 5)}${heading(74, y + 14, 100 - i * 12, 8)}<path d="M206 ${y + 15}l5 5 5-5" stroke="${C.line}" stroke-width="2" fill="none"/>`
      })
      .join('')}
    ${image(248, 82, 200, 214, 14)}`),

  articles: svg(`
    ${heading(32, 26, 150, 14)}${bar(32, 50, 200)}
    ${card(32, 76, 238, 220)}${image(32, 76, 238, 118, 10)}
    ${rect(46, 208, 44, 12, C.accentSoft, 6)}${bar(98, 210, 50, 7)}
    ${heading(46, 230, 190, 11)}${heading(46, 248, 140, 11)}${bar(46, 272, 70, 7, C.accent)}
    ${[0, 1, 2]
      .map((i) => {
        const y = 76 + i * 76
        return `${card(282, y, 166, 68)}${image(282, y, 58, 68, 10)}${bar(350, y + 12, 40, 6)}${heading(350, y + 26, 84, 8)}${heading(350, y + 38, 60, 8)}${bar(350, y + 52, 40, 6, C.accent)}`
      })
      .join('')}`),

  'logo-cloud': svg(`
    ${bar(center(160), 104, 160, 9, C.text)}
    ${[0, 1, 2, 3, 4]
      .map((i) => {
        const x = 40 + i * 84
        return `<circle cx="${x + 10}" cy="166" r="10" fill="#94a3b8"/>${bar(x + 26, 161, 44, 11, '#94a3b8')}`
      })
      .join('')}`),
}

await mkdir(OUT, { recursive: true })
for (const [name, content] of Object.entries(thumbnails)) {
  await writeFile(path.join(OUT, `${name}.svg`), content)
  console.log(`public/blocks/${name}.svg`)
}
