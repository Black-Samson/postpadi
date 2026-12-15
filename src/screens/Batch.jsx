import { useRef, useState } from 'react'
import { BlobImg, Button, Spinner, TopBar, inputCls } from '../components/ui.jsx'
import { renderStatus, shrinkPhoto } from '../lib/image.js'
import { getCaption } from '../lib/caption.js'
import { nextCode } from '../lib/store.js'
import { langOf } from '../lib/langs.js'

const MAX = 10

// Add many products at once: pick photos, type prices, AI makes every Status.
export default function Batch({ shop, onDone, onBack, toast }) {
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)
  const [doneCount, setDoneCount] = useState(0)
  const fileRef = useRef(null)

  async function pick(files) {
    const list = [...files].slice(0, MAX - items.length)
    if (files.length > list.length) toast(`Max ${MAX} photos at once — we took the first ${list.length}.`)
    const added = []
    for (const f of list) {
      try { added.push({ key: crypto.randomUUID(), photo: await shrinkPhoto(f), price: '', name: '', state: 'idle' }) }
      catch { /* skip unreadable file */ }
    }
    setItems(prev => [...prev, ...added])
  }

  const set = (key, patch) => setItems(prev => prev.map(it => (it.key === key ? { ...it, ...patch } : it)))

  async function makeAll() {
    setBusy(true); setDoneCount(0)
    const made = []
    let fallbacks = 0
    for (const it of items) {
      set(it.key, { state: 'working' })
      try {
        const code = await nextCode()
        const draft = { code, price: it.price, name: it.name.trim(), caption: '' }
        const r = await getCaption({ photo: it.photo, product: draft, shop, lang: shop.lang || 'english', mode: 'new' })
        if (r.source === 'template') fallbacks++
        const name = draft.name || r.name || ''
        const lang = r.source === 'template' && langOf(shop.lang).beta ? 'english' : (shop.lang || 'english')
        const product = {
          id: crypto.randomUUID(), createdAt: Date.now(), postedOn: null, asks: 0,
          code, photo: it.photo, price: it.price, name, caption: r.caption,
          meaning: langOf(lang).beta ? (r.english || '') : '', lang, style: 'spotlight', queued: true,
        }
        product.status = await renderStatus(it.photo, product, shop, product.style)
        made.push(product)
        set(it.key, { state: 'done', name })
      } catch {
        set(it.key, { state: 'error' })
      }
      setDoneCount(n => n + 1)
    }
    setBusy(false)
    if (fallbacks) toast(`${fallbacks} caption(s) used ready-made text because AI was busy — you can Rewrite them.`)
    onDone(made)
  }

  return (
    <div className="min-h-dvh pb-32">
      <TopBar title="Add more products" onBack={busy ? undefined : onBack} />
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={e => { pick(e.target.files); e.target.value = '' }} />

      <div className="mx-auto max-w-lg p-4">
        {items.length === 0 ? (
          <button onClick={() => fileRef.current.click()}
            className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-3 rounded-3xl border-4 border-dashed border-padi/40 bg-card text-padi active:bg-padi-soft">
            <svg width="72" height="72" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><line x1="12" y1="4" x2="12" y2="20" /><line x1="4" y1="12" x2="20" y2="12" /></svg>
            <span className="text-xl font-extrabold">Pick up to {MAX} product photos</span>
            <span className="px-6 text-center text-sm text-ink/60">Type each price, then PostPadi makes every Status image and caption for you.</span>
          </button>
        ) : (
          <>
            <p className="mb-3 text-sm text-ink/70">Add prices (and names if you like). Leave a name empty and the AI will name it.</p>
            <ul className="space-y-3">
              {items.map((it, n) => (
                <li key={it.key} className="flex gap-3 rounded-2xl bg-card p-3 shadow-sm">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl">
                    <BlobImg blob={it.photo} className="h-full w-full object-cover" />
                    <span className="absolute left-1 top-1 rounded-md bg-[#13201a]/80 px-1.5 text-xs font-bold text-white">{n + 1}</span>
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <input className={`${inputCls} !py-2`} value={it.price} inputMode="numeric" placeholder="Price ₦"
                      disabled={busy} onChange={e => set(it.key, { price: e.target.value })} aria-label={`Price for photo ${n + 1}`} />
                    <input className={`${inputCls} !py-2`} value={it.name} placeholder="Name (optional)" maxLength={40}
                      disabled={busy} onChange={e => set(it.key, { name: e.target.value })} aria-label={`Name for photo ${n + 1}`} />
                  </div>
                  <div className="grid w-8 shrink-0 place-items-center text-lg">
                    {it.state === 'working' ? <Spinner className="text-padi" /> : it.state === 'done' ? '✅' : it.state === 'error' ? '⚠️' : (
                      !busy && <button aria-label="Remove photo" className="h-8 w-8 rounded-full text-ink/50 active:bg-ink/10" onClick={() => setItems(prev => prev.filter(x => x.key !== it.key))}>✕</button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {!busy && items.length < MAX && (
              <Button variant="soft" className="mt-3 w-full" onClick={() => fileRef.current.click()}>＋ Add more photos ({items.length}/{MAX})</Button>
            )}
          </>
        )}
      </div>

      {items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 p-3 backdrop-blur" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          <div className="mx-auto max-w-lg">
            {busy && (
              <div className="mb-2 h-2 overflow-hidden rounded-full bg-padi-soft">
                <div className="h-full bg-sun transition-all" style={{ width: `${(doneCount / items.length) * 100}%` }} />
              </div>
            )}
            <Button variant="sun" className="w-full text-base" disabled={busy} onClick={makeAll}>
              {busy ? <><Spinner /> Making {Math.min(doneCount + 1, items.length)} of {items.length}…</> : `✨ Make ${items.length} Status${items.length === 1 ? '' : 'es'}`}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
