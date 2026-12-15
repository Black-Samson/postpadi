import { useState } from 'react'
import { Button, Field, TopBar, inputCls } from '../components/ui.jsx'
import { normalizePhone } from '../lib/format.js'
import { LANGS, langOf } from '../lib/langs.js'

const COLORS = ['#0f7b4b', '#1d4ed8', '#b91c1c', '#7c3aed', '#c2410c', '#0f172a', '#be185d', '#0e7490']

export default function Setup({ shop, onSave, onBack }) {
  const [name, setName] = useState(shop?.name || '')
  const [phone, setPhone] = useState(shop?.phone || '')
  const [color, setColor] = useState(shop?.color || COLORS[0])
  const [lang, setLang] = useState(shop?.lang || 'english')
  const phoneOk = normalizePhone(phone).length >= 12

  return (
    <div className="min-h-dvh">
      {shop ? <TopBar title="Shop settings" onBack={onBack} /> : (
        <div className="bg-padi px-6 pb-10 pt-12 text-white">
          <div className="flex items-center gap-3"><img src="/icon-192.png" alt="PostPadi logo" className="h-14 w-14 rounded-2xl ring-2 ring-white/30" /><span className="text-2xl font-extrabold">Post<span className="text-sun">Padi</span></span></div>
          <h1 className="mt-2 text-3xl font-extrabold leading-tight">Your WhatsApp Status padi 📲</h1>
          <p className="mt-3 text-white/85">Snap your products, get ready-to-post Status images with captions — in English, Pidgin, Yorùbá, Hausa or Igbo. Set up your shop once.</p>
        </div>
      )}
      <form
        className="mx-auto -mt-4 max-w-lg space-y-5 rounded-t-3xl bg-[#f4f6f2] px-5 pb-10 pt-6"
        onSubmit={e => { e.preventDefault(); if (name.trim() && phoneOk) onSave({ name: name.trim(), phone, color, lang }) }}
      >
        <Field label="Shop name">
          <input className={inputCls} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ade's Fashion Hub" maxLength={40} required />
        </Field>
        <Field label="WhatsApp number" hint="Customers' order links will open a chat with this number.">
          <input className={inputCls} value={phone} onChange={e => setPhone(e.target.value)} placeholder="0803 123 4567" inputMode="tel" required />
          {phone && !phoneOk && <span className="mt-1 block text-xs font-semibold text-red-700">Check the number — e.g. 0803 123 4567</span>}
        </Field>
        <Field label="Brand colour">
          <div className="flex flex-wrap gap-3">
            {COLORS.map(c => (
              <button type="button" key={c} onClick={() => setColor(c)} aria-label={`Colour ${c}`}
                className={`h-11 w-11 rounded-full border-4 ${color === c ? 'border-sun' : 'border-white'} shadow`} style={{ background: c }} />
            ))}
          </div>
        </Field>
        <Field label="Caption language">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {LANGS.map(l => (
              <button type="button" key={l.id} onClick={() => setLang(l.id)}
                className={`min-h-12 rounded-xl border-2 font-bold ${lang === l.id ? 'border-padi bg-padi-soft text-padi' : 'border-black/10 bg-white'}`}>
                {l.label}{l.beta && <span className="ml-1 rounded bg-sun px-1.5 py-0.5 text-[11px] text-ink">Beta</span>}
              </button>
            ))}
          </div>
          {langOf(lang).beta && <span className="mt-2 block text-xs text-ink/60">Beta: AI captions in {langOf(lang).label} can have mistakes. PostPadi shows the English meaning so you can check before posting.</span>}
        </Field>
        <Button type="submit" className="w-full" disabled={!name.trim() || !phoneOk}>
          {shop ? 'Save changes' : "Let's go →"}
        </Button>
      </form>
    </div>
  )
}
