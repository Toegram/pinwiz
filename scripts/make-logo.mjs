// Header mark: the hand-drawn pinball wizard (design/logo/pinball-wizard-original.jpg, black lines on white)
// turned into orange lines on a transparent background for the dark theme.
import sharp from 'sharp'
const SRC = 'design/logo/pinball-wizard-original.jpg', OUT = 'src/assets/wizard.png', SIZE = 192
const { data, info } = await sharp(SRC).trim({ background: '#fff', threshold: 40 }).resize(SIZE, SIZE, { fit: 'contain', background: '#fff' })
  .grayscale().raw().toBuffer({ resolveWithObject: true })
const [r, g, b] = [0xff, 0x7a, 0x1a] // --dmd
const px = Buffer.alloc(info.width * info.height * 4)
for (let i = 0; i < info.width * info.height; i++) {
  const ink = Math.min(255, Math.max(0, (235 - data[i]) * 1.25)) // white -> clear, black -> solid; drops JPEG speckle
  px.set([r, g, b, Math.round(ink)], i * 4)
}
await sharp(px, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(OUT)
console.log('wrote', OUT, info.width + 'x' + info.height)
