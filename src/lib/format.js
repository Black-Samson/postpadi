// Small helpers for prices, phone numbers and WhatsApp order links.

export function cleanPrice(raw) {
  return String(raw || '').replace(/[^\d]/g, '')
}

export function naira(raw) {
  const n = cleanPrice(raw)
  return n ? '₦' + Number(n).toLocaleString('en-NG') : ''
}

// "0803 123 4567" or "+234 803..." → "2348031234567"
export function normalizePhone(raw) {
  let d = String(raw || '').replace(/[^\d]/g, '')
  if (d.startsWith('0')) d = '234' + d.slice(1)
  if (d.length === 10 && !d.startsWith('234')) d = '234' + d
  return d
}

export function orderLink(shop, product) {
  const phone = normalizePhone(shop?.phone)
  const label = product.name ? ` (${product.name})` : ''
  const text = `Hi ${shop?.name || ''}, I want item #${product.code}${label}`.replace(/\s+/g, ' ')
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
}

// The caption the seller pastes: AI text + order link on its own line.
export function fullCaption(shop, product) {
  const body = (product.caption || '').trim()
  return `${body}\n\n👉 Tap to order: ${orderLink(shop, product)}`
}
