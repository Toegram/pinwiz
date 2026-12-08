// Builds the app icons from design/logo/pinwiz-logo.svg (placed on the dark DMD background),
// plus a web copy of the playfield photo when the local reference/ folder is present.
// To change the icon later: replace design/logo/pinwiz-logo.svg (512x512 viewBox) and run `node scripts/make-icons.mjs`.
import sharp from 'sharp'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'

const logo = readFileSync('design/logo/pinwiz-logo.svg', 'utf8')
const inner = logo.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<title>[\s\S]*?<\/title>/, '')

/** Logo centered on the app background; `fill` is the share of the icon the logo spans. */
function icon(fill) {
  const w = 512 * fill, o = (512 - w) / 2
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs><radialGradient id="bg" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#2a1608"/><stop offset="1" stop-color="#0d0907"/></radialGradient></defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <svg x="${o}" y="${o}" width="${w}" height="${w}" viewBox="0 0 512 512">${inner}</svg>
</svg>`)
}

mkdirSync('public/icons', { recursive: true })
// maskable icons get cropped to a circle-ish safe zone (inner 80%), so the logo is smaller there
// rendered at the logo's native 512px (where the felt texture is tuned) and scaled down from there
for (const [name, size, fill] of [['icon-192', 192, .92], ['icon-512', 512, .92], ['icon-512-maskable', 512, .7], ['apple-touch-icon', 180, .86]])
  await sharp(icon(fill), { density: 72 }).resize(size, size).png().toFile(`public/icons/${name}.png`)
console.log('icons done')

if (existsSync('reference/stern/JurassicPark-Pro-Playfield.webp')) {
  mkdirSync('public/img', { recursive: true })
  await sharp('reference/stern/JurassicPark-Pro-Playfield.webp').resize({ width: 1300 }).jpeg({ quality: 80 }).toFile('public/img/jp-pro-playfield.jpg')
  console.log('playfield done')
}
