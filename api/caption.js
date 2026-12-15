// Vercel serverless function: looks at the product photo and writes a WhatsApp Status caption.
// The Gemini key lives only here, in the GEMINI_API_KEY environment variable — never in the browser.

const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash'

const MODE_RULES = {
  new: 'Write a fresh caption.',
  rewrite: 'Write a clearly different caption from the previous one (different hook and wording).',
  shorter: 'Make the previous caption much shorter: one punchy line, under 120 characters.',
  switch: 'Rewrite the previous caption in the requested language, keeping the same meaning.',
}

function buildPrompt({ price, name, code, shopName, lang, mode, previous }) {
  const language = lang === 'pidgin'
    ? 'Nigerian Pidgin English (natural, the way Lagos traders talk on WhatsApp — e.g. "E don land", "no dull yourself", "sharp sharp")'
    : 'simple, friendly Nigerian English'
  return `You are PostPadi, an assistant that helps small Nigerian businesses sell on WhatsApp Status.
Look at the product photo and write a short sales caption.

Facts (use exactly, never invent other prices, discounts or stock numbers):
- Shop: ${shopName || 'not given'}
- Product name from seller: ${name || 'not given — identify it from the photo in 2-4 words'}
- Price: ${price || 'not given — do not mention a price'}
- Item code: #${code}

Rules:
- Language: ${language}.
- ${MODE_RULES[mode] || MODE_RULES.new}
- Under 300 characters, 1-3 short lines, 2-4 fitting emojis.
- Mention 1 real selling point you can see (colour, material, size, freshness, style).
- Include the price if given and the item code as "#${code}".
- End with a call to action to send a DM. Do not include any links or phone numbers.
${previous ? `Previous caption: """${previous.slice(0, 500)}"""` : ''}

Reply with JSON only: {"name": "short product name, 2-4 words", "caption": "the caption"}`
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' })
  const key = process.env.GEMINI_API_KEY
  if (!key) return res.status(503).json({ error: 'AI key not set on the server' })

  let body = req.body
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch { body = {} } }
  const { image } = body || {}
  if (!image || typeof image !== 'string' || image.length > 3_000_000) {
    return res.status(400).json({ error: 'Send one product photo (under ~2 MB)' })
  }

  const payload = {
    contents: [{
      role: 'user',
      parts: [
        { inline_data: { mime_type: 'image/jpeg', data: image } },
        { text: buildPrompt(body) },
      ],
    }],
    generationConfig: { temperature: 0.9, responseMimeType: 'application/json' },
  }

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(payload),
    })
    const data = await r.json()
    if (!r.ok) return res.status(502).json({ error: data?.error?.message || 'AI request failed' })
    const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || ''
    let out
    try { out = JSON.parse(text.replace(/^```(json)?|```$/g, '').trim()) } catch { out = { caption: text.trim() } }
    if (!out.caption) return res.status(502).json({ error: 'AI returned an empty caption' })
    return res.status(200).json({ name: String(out.name || '').slice(0, 60), caption: String(out.caption).slice(0, 600) })
  } catch (e) {
    return res.status(500).json({ error: e.message })
  }
}
