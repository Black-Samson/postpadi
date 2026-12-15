// Vercel serverless function: looks at the product photo and writes a WhatsApp Status caption.
// The Gemini key lives only here, in the GEMINI_API_KEY environment variable — never in the browser.

// Try current models in order; if one is retired, missing or out of free quota, try the next.
const MODELS = [
  process.env.GEMINI_MODEL,
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash',
].filter(Boolean)

const MODE_RULES = {
  new: 'Write a fresh caption.',
  rewrite: 'Write a clearly different caption from the previous one (different hook and wording).',
  shorter: 'Make the previous caption much shorter: one punchy line, under 120 characters.',
  switch: 'Rewrite the previous caption in the requested language, keeping the same meaning.',
}

const LANGUAGES = {
  english: 'simple, friendly Nigerian English',
  pidgin: 'Nigerian Pidgin English (natural, the way Lagos traders talk on WhatsApp — e.g. "E don land", "no dull yourself", "sharp sharp")',
  yoruba: 'Yorùbá, with correct tone marks and under-dots (ẹ, ọ, ṣ, à, á…), in the warm, simple style a Yoruba market seller uses — not stiff or textbook',
  hausa: 'Hausa, in the natural, simple style a Hausa trader in Kano would use on WhatsApp — not stiff or textbook',
  igbo: 'Igbo, with correct tone/dot marks (ị, ọ, ụ, ṅ), in the natural, simple style an Igbo trader in Onitsha would use — not stiff or textbook',
}
const NEEDS_MEANING = new Set(['yoruba', 'hausa', 'igbo'])

function buildPrompt({ price, name, code, shopName, lang, mode, previous }) {
  const language = LANGUAGES[lang] || LANGUAGES.english
  const meaning = NEEDS_MEANING.has(lang)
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
- Keep the price digits and "#${code}" exactly as given, even when writing in another language.
${previous ? `Previous caption: """${previous.slice(0, 500)}"""` : ''}

Reply with JSON only: {"name": "short product name in English, 2-4 words", "caption": "the caption"${meaning ? ', "english": "a faithful English translation of the caption, so the seller can check it"' : ''}}`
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
    let data, lastError = 'AI request failed', used = ''
    for (const model of [...new Set(MODELS)]) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(payload),
      })
      const d = await r.json().catch(() => ({}))
      if (r.ok) { data = d; used = model; break }
      lastError = `${model}: ${d?.error?.message || 'HTTP ' + r.status}`
      // Bad key → no point trying other models
      if (r.status === 401 || r.status === 403 || /API key/i.test(lastError)) break
    }
    if (!data) return res.status(502).json({ error: lastError })
    const text = data?.candidates?.[0]?.content?.parts?.filter(p => !p.thought).map(p => p.text || '').join('') || ''
    let out
    try { out = JSON.parse(text.replace(/^```(json)?|```$/g, '').trim()) } catch { out = { caption: text.trim() } }
    if (!out.caption) return res.status(502).json({ error: `${used}: AI returned an empty caption` })
    return res.status(200).json({
      name: String(out.name || '').slice(0, 60),
      caption: String(out.caption).slice(0, 600),
      english: out.english ? String(out.english).slice(0, 600) : '',
      model: used,
    })
  } catch (e) {
    return res.status(500).json({ error: e.message })
  }
}
