// Gets a sales caption for a product: AI first, a friendly template if AI is unavailable.
import { shrinkPhoto, blobToBase64 } from './image.js'
import { naira } from './format.js'

const pick = a => a[Math.floor(Math.random() * a.length)]

export function templateCaption({ name, price, code, lang }) {
  const item = name || 'this one'
  const p = naira(price)
  if (lang === 'pidgin') {
    return pick([
      `🔥 E don land! ${item} wey go sweet you well well. ${p ? `Na ${p} only.` : ''} Quick quick before e finish! Item #${code} 🛍️`,
      `Fresh market alert 🚨 ${item} dey available now. ${p ? `Price na ${p}.` : ''} DM me sharp sharp, item #${code} ✅`,
      `No dull yourself o! ${item} still dey. ${p ? `${p} last.` : ''} Send "#${code}" make I reserve am for you 😉`,
    ]).replace(/\s+/g, ' ').trim()
  }
  return pick([
    `🔥 Just in: ${item}! Quality you can see. ${p ? `Only ${p}.` : ''} Limited stock — order now! Item #${code} 🛍️`,
    `New arrival alert 🚨 ${item} now available. ${p ? `Price: ${p}.` : ''} Send a DM to grab yours — item #${code} ✅`,
    `Treat yourself 😍 ${item} is here. ${p ? `${p} only.` : ''} First come, first served. Item #${code}`,
  ]).replace(/\s+/g, ' ').trim()
}

/**
 * mode: 'new' | 'rewrite' | 'shorter' | 'switch'
 * returns { name, caption, source: 'ai' | 'template', note? }
 */
export async function getCaption({ photo, product, shop, lang, mode = 'new' }) {
  try {
    const small = await shrinkPhoto(photo, 640, 0.8)
    const res = await fetch('/api/caption', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image: await blobToBase64(small),
        price: naira(product.price),
        name: product.name || '',
        code: product.code,
        shopName: shop?.name || '',
        lang,
        mode,
        previous: product.caption || '',
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.caption) throw new Error(data.error || `AI error ${res.status}`)
    return { name: data.name || product.name, caption: data.caption, english: data.english || '', source: 'ai' }
  } catch (e) {
    // Ready-made captions exist only for English and Pidgin; other languages fall back to English.
    const beta = !['english', 'pidgin'].includes(lang)
    return {
      name: product.name,
      caption: templateCaption({ ...product, lang: beta ? 'english' : lang }),
      english: '',
      source: 'template',
      note: beta
        ? 'AI is not available right now, so we used a ready-made English caption. Try again in a moment for your language.'
        : 'AI no dey available right now, so we used a ready-made caption. You fit edit am.',
      error: e.message,
      reason: e.message,
    }
  }
}
