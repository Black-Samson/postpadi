// Turns a product photo into a finished 1080×1920 WhatsApp Status image.
import { naira } from './format.js'

export const STYLES = [
  { id: 'spotlight', label: 'Spotlight' },
  { id: 'brand', label: 'Brand card' },
  { id: 'promo', label: 'Full photo' },
]

const W = 1080, H = 1920
const FONT = '"Plus Jakarta Sans", system-ui, sans-serif'

export function loadImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that photo')) }
    img.src = url
  })
}

const toBlob = (canvas, q = 0.9) => new Promise(r => canvas.toBlob(r, 'image/jpeg', q))

// Shrink big camera photos so storage and AI calls stay light.
export async function shrinkPhoto(file, max = 1600, q = 0.88) {
  const img = await loadImage(file)
  const s = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return toBlob(c, q)
}

export async function blobToBase64(blob) {
  const buf = new Uint8Array(await blob.arrayBuffer())
  let s = ''
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  return btoa(s)
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function cover(ctx, img, x, y, w, h) {
  const s = Math.max(w / img.width, h / img.height)
  const iw = img.width * s, ih = img.height * s
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih)
}
function contain(ctx, img, x, y, w, h) {
  const s = Math.min(w / img.width, h / img.height)
  const iw = img.width * s, ih = img.height * s
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih)
  return { x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih }
}

function fitText(ctx, text, maxW, size, weight = 800) {
  let s = size
  do { ctx.font = `${weight} ${s}px ${FONT}`; s -= 4 } while (ctx.measureText(text).width > maxW && s > 24)
}

function pill(ctx, text, cx, cy, { size = 110, bg = '#ffc83d', fg = '#13201a', padX = 56, padY = 34 } = {}) {
  fitText(ctx, text, W - 160, size)
  const tw = ctx.measureText(text).width
  const h = parseInt(ctx.font.match(/(\d+)px/)[1]) + padY * 2
  const w = tw + padX * 2
  ctx.fillStyle = bg
  roundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fill()
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(text, cx, cy + 4)
}

function codeChip(ctx, code, x, y, color = '#ffffff', fg = '#13201a') {
  const t = `#${code}`
  ctx.font = `800 54px ${FONT}`
  const w = ctx.measureText(t).width + 60
  ctx.fillStyle = color
  roundRect(ctx, x, y, w, 92, 26); ctx.fill()
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
  ctx.fillText(t, x + 30, y + 49)
}

export async function renderStatus(photo, product, shop, style = 'spotlight') {
  try { await document.fonts.load(`800 100px "Plus Jakarta Sans"`) } catch { /* fallback font is fine */ }
  const img = await loadImage(photo)
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')
  const brand = shop?.color || '#0f7b4b'
  const price = naira(product.price)
  const name = (product.name || '').trim()
  const shopName = (shop?.name || '').trim()

  if (style === 'brand') {
    ctx.fillStyle = brand; ctx.fillRect(0, 0, W, H)
    // soft circles for texture
    ctx.fillStyle = 'rgba(255,255,255,0.07)'
    ;[[180, 260, 260], [960, 520, 220], [120, 1650, 300], [980, 1780, 200]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill() })
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    fitText(ctx, shopName.toUpperCase(), W - 160, 64, 800)
    ctx.fillText(shopName.toUpperCase(), W / 2, 170)
    // white card
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16
    ctx.fillStyle = '#fff'; roundRect(ctx, 90, 280, W - 180, 1080, 56); ctx.fill(); ctx.restore()
    ctx.save(); roundRect(ctx, 120, 310, W - 240, 1020, 40); ctx.clip()
    ctx.fillStyle = '#f2f2f2'; ctx.fillRect(120, 310, W - 240, 1020)
    contain(ctx, img, 120, 310, W - 240, 1020); ctx.restore()
    codeChip(ctx, product.code, 150, 340, brand, '#fff')
    if (name) { ctx.fillStyle = '#fff'; fitText(ctx, name, W - 160, 76, 700); ctx.textAlign = 'center'; ctx.fillText(name, W / 2, 1470) }
    if (price) pill(ctx, price, W / 2, 1640, { size: 120 })
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = `600 44px ${FONT}`; ctx.textAlign = 'center'
    ctx.fillText(`Send DM to order • item #${product.code}`, W / 2, 1810)
  } else if (style === 'promo') {
    cover(ctx, img, 0, 0, W, H)
    const g = ctx.createLinearGradient(0, H * 0.5, 0, H)
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.85)')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    const tg = ctx.createLinearGradient(0, 0, 0, 320)
    tg.addColorStop(0, 'rgba(0,0,0,0.55)'); tg.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = tg; ctx.fillRect(0, 0, W, 320)
    ctx.fillStyle = '#fff'; ctx.font = `800 56px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
    ctx.fillText(shopName, 70, 140)
    codeChip(ctx, product.code, W - 260, 94, '#ffc83d')
    ctx.textAlign = 'left'
    if (name) { ctx.fillStyle = '#fff'; fitText(ctx, name, W - 140, 92, 800); ctx.fillText(name, 70, 1480) }
    if (price) {
      ctx.fillStyle = '#ffc83d'; fitText(ctx, price, W - 140, 150, 800); ctx.fillText(price, 70, 1640)
    }
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = `600 46px ${FONT}`
    ctx.fillText(`📩 DM to order • item #${product.code}`, 70, 1790)
  } else {
    // spotlight
    ctx.filter = 'blur(48px) brightness(0.55)'
    cover(ctx, img, -80, -80, W + 160, H + 160)
    ctx.filter = 'none'
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 50
    const box = contain(ctx, img, 70, 200, W - 140, 1180); ctx.restore()
    ctx.save(); roundRect(ctx, box.x, box.y, box.w, box.h, 36); ctx.clip()
    ctx.drawImage(img, box.x, box.y, box.w, box.h); ctx.restore()
    codeChip(ctx, product.code, 70, 80)
    if (name) { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; fitText(ctx, name, W - 140, 80, 800); ctx.fillText(name, W / 2, 1490) }
    if (price) pill(ctx, price, W / 2, 1650, { size: 120 })
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = `700 48px ${FONT}`; ctx.textAlign = 'center'
    ctx.fillText(shopName, W / 2, 1830)
  }
  return toBlob(c)
}
