// Builds app icons and favicon (a dot-matrix "PW" on the DMD background) and, when the local reference/ folder
// is present, a web copy of the playfield photo.
import sharp from 'sharp'
import { existsSync, mkdirSync } from 'node:fs'

const P = ['#### #   #', '#  # #   #', '#### # # #', '#    ## ##', '#    #   #']
function svg(size, pad) {
  const cols = P[0].length, rows = P.length
  const cell = (size - pad * 2) / cols
  const top = (size - rows * cell) / 2
  let dots = ''
  P.forEach((r, y) => [...r].forEach((c, x) => {
    const cx = pad + x * cell + cell / 2, cy = top + y * cell + cell / 2
    dots += `<circle cx="${cx}" cy="${cy}" r="${cell * 0.4}" fill="${c === '#' ? '#ff7a1a' : '#3d2213'}"/>`
  }))
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="100%" height="100%" fill="#0d0907"/>${dots}</svg>`)
}
mkdirSync('public/icons', { recursive: true })
for (const [name, size, pad] of [['icon-192', 192, 22], ['icon-512', 512, 58], ['icon-512-maskable', 512, 110], ['apple-touch-icon', 180, 24]])
  await sharp(svg(size, pad)).png().toFile(`public/icons/${name}.png`)
console.log('icons done')
if (existsSync('reference/stern/JurassicPark-Pro-Playfield.webp')) {
  mkdirSync('public/img', { recursive: true })
  await sharp('reference/stern/JurassicPark-Pro-Playfield.webp').resize({ width: 1300 }).jpeg({ quality: 80 }).toFile('public/img/jp-pro-playfield.jpg')
  // Shot map base: the playfield only (no cabinet). Keep this crop in sync with CROP in src/pages/ShotMap.tsx.
  const W = 2240, H = 3772, crop = { x: 0.14, y: 0.05, w: 0.72, h: 0.73 }
  await sharp('reference/stern/JurassicPark-Pro-Playfield.webp')
    .extract({ left: Math.round(crop.x * W), top: Math.round(crop.y * H), width: Math.round(crop.w * W), height: Math.round(crop.h * H) })
    .resize({ width: 1000 }).jpeg({ quality: 78, mozjpeg: true }).toFile('public/img/jp-pro-shotmap.jpg')
  console.log('playfield + shot map done')
}
