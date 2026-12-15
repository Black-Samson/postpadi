// Sharing to WhatsApp. WhatsApp drops text that comes with a shared image,
// so we copy the caption to the clipboard first, then share the image file only.

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* fall through */ }
  try {
    const t = document.createElement('textarea')
    t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'
    document.body.appendChild(t); t.select()
    const ok = document.execCommand('copy'); t.remove(); return ok
  } catch { return false }
}

export function canShareImage(blob) {
  try {
    const f = new File([blob], 'status.jpg', { type: 'image/jpeg' })
    return !!(navigator.canShare && navigator.canShare({ files: [f] }))
  } catch { return false }
}

export function downloadImage(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}

/** returns { copied, shared, method: 'share' | 'download', cancelled? } */
export async function shareToStatus(blob, caption, code) {
  const copied = await copyText(caption)
  const file = new File([blob], `postpadi-item-${code}.jpg`, { type: 'image/jpeg' })
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return { copied, shared: true, method: 'share' }
    } catch (e) {
      if (e.name === 'AbortError') return { copied, shared: false, method: 'share', cancelled: true }
    }
  }
  downloadImage(blob, file.name)
  return { copied, shared: false, method: 'download' }
}
