// Draws a simple sample product photo so judges can try PostPadi without their own photos.
export function samplePhoto() {
  const c = document.createElement('canvas')
  c.width = 1200; c.height = 1500
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 1200, 1500)
  g.addColorStop(0, '#f6e7d4'); g.addColorStop(1, '#e8c9a3')
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 1500)
  ctx.fillStyle = 'rgba(0,0,0,0.08)'
  ctx.beginPath(); ctx.ellipse(600, 1260, 380, 60, 0, 0, Math.PI * 2); ctx.fill()
  ctx.font = '760px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText('👜', 600, 760)
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.92))
}
