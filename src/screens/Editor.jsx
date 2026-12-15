import { useEffect, useRef, useState } from 'react'
import { BlobImg, Button, Field, Spinner, TopBar, inputCls } from '../components/ui.jsx'
import { STYLES, renderStatus, shrinkPhoto } from '../lib/image.js'
import { getCaption } from '../lib/caption.js'
import { fullCaption, naira } from '../lib/format.js'
import { nextCode } from '../lib/store.js'
import { copyText } from '../lib/share.js'
import { LANGS, langOf } from '../lib/langs.js'

export default function Editor({ shop, product, initialPhoto, onSave, onDelete, onBack, toast }) {
  const isNew = !product
  const [photo, setPhoto] = useState(product?.photo || null)
  const [code, setCode] = useState(product?.code || null)
  const [price, setPrice] = useState(product?.price || '')
  const [name, setName] = useState(product?.name || '')
  const [caption, setCaption] = useState(product?.caption || '')
  const [lang, setLang] = useState(product?.lang || shop.lang || 'english')
  const [meaning, setMeaning] = useState(product?.meaning || '')
  const [asks, setAsks] = useState(product?.asks || 0)
  const [style, setStyle] = useState(product?.style || 'spotlight')
  const [queued, setQueued] = useState(product ? product.queued : true)
  const [status, setStatus] = useState(product?.status || null)
  const [rendering, setRendering] = useState(false)
  const [aiBusy, setAiBusy] = useState('')
  const [aiNote, setAiNote] = useState('')
  const [saving, setSaving] = useState(false)
  const fileRef = useRef(null)

  async function takePhoto(file) {
    if (!file) return
    try {
      const small = await shrinkPhoto(file)
      setPhoto(small)
      if (!code) setCode(await nextCode())
    } catch (e) { toast(e.message) }
  }

  // Sample product or photo passed in from home screen
  useEffect(() => { if (initialPhoto && !photo) takePhoto(initialPhoto) }, []) // eslint-disable-line

  // Re-draw the Status image whenever its inputs change
  useEffect(() => {
    if (!photo || !code) return
    let live = true
    setRendering(true)
    const t = setTimeout(async () => {
      const blob = await renderStatus(photo, { code, price, name }, shop, style)
      if (live) { setStatus(blob); setRendering(false) }
    }, 250)
    return () => { live = false; clearTimeout(t) }
  }, [photo, code, price, name, style, shop])

  async function ai(mode, nextLang = lang) {
    if (!photo) return
    setAiBusy(mode); setAiNote('')
    const r = await getCaption({ photo, product: { code, price, name, caption }, shop, lang: nextLang, mode })
    setCaption(r.caption)
    setMeaning(r.english || '')
    if (r.source === 'template' && langOf(nextLang).beta) setLang('english')
    if (!name && r.name) setName(r.name)
    if (r.note) setAiNote(r.reason ? `${r.note}\nReason: ${r.reason}` : r.note)
    setAiBusy('')
  }

  function pickLang(next) {
    if (next === lang || aiBusy) return
    setLang(next)
    if (caption) ai('switch', next)
  }

  async function save() {
    setSaving(true)
    try {
      const fresh = await renderStatus(photo, { code, price, name }, shop, style)
      onSave({
        id: product?.id || crypto.randomUUID(),
        createdAt: product?.createdAt || Date.now(),
        postedOn: product?.postedOn || null,
        asks,
        code, photo, price, name: name.trim(), caption: caption.trim(), meaning: langOf(lang).beta ? meaning : '', lang, style, queued, status: fresh,
      })
    } finally { setSaving(false) }
  }

  const draft = { code, price, name, caption }

  return (
    <div className="min-h-dvh pb-32">
      <TopBar title={isNew ? 'New product' : `Item #${code}`} onBack={onBack} />
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => takePhoto(e.target.files[0])} />

      {!photo ? (
        <div className="mx-auto max-w-lg p-5">
          <button onClick={() => fileRef.current.click()}
            className="flex aspect-[9/12] w-full flex-col items-center justify-center gap-3 rounded-3xl border-4 border-dashed border-padi/40 bg-card text-padi active:bg-padi-soft">
            <span className="text-6xl">📸</span>
            <span className="text-xl font-extrabold">Snap or pick product photo</span>
            <span className="text-sm text-ink/60">Good light, product in the middle</span>
          </button>
        </div>
      ) : (
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 p-4 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
          {/* Preview */}
          <div>
            <div className="relative mx-auto w-full max-w-[340px] overflow-hidden rounded-3xl bg-black shadow-xl" style={{ aspectRatio: '9/16' }}>
              <BlobImg blob={status} alt="Status preview" className="h-full w-full object-cover" />
              {rendering && <div className="absolute right-3 top-3 rounded-full bg-card/90 px-3 py-1 text-xs font-bold"><Spinner /> updating</div>}
            </div>
            <div className="mx-auto mt-3 flex max-w-[340px] gap-2">
              {STYLES.map(s => (
                <button key={s.id} onClick={() => setStyle(s.id)}
                  className={`min-h-11 flex-1 rounded-xl border-2 text-sm font-bold ${style === s.id ? 'border-padi bg-padi-soft text-padi' : 'border-line bg-card'}`}>{s.label}</button>
              ))}
            </div>
            <Button variant="ghost" className="mx-auto mt-1 block" onClick={() => fileRef.current.click()}>Change photo</Button>
          </div>

          {/* Details */}
          <div className="min-w-0 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price (₦)">
                <input className={inputCls} value={price} onChange={e => setPrice(e.target.value)} inputMode="numeric" placeholder="15,000" />
              </Field>
              <Field label="Item code">
                <div className={`${inputCls} bg-padi-soft font-extrabold text-padi`}>#{code}</div>
              </Field>
            </div>
            <Field label="Product name" hint="Leave empty and the AI will name it from the photo.">
              <input className={inputCls} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ankara tote bag" maxLength={40} />
            </Field>

            <div className="rounded-2xl bg-card p-4 shadow-sm">
              <span className="text-sm font-bold">Caption language</span>
              <div className="-mx-1 mt-2 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
                {LANGS.map(l => (
                  <button key={l.id} onClick={() => pickLang(l.id)} disabled={!!aiBusy}
                    className={`min-h-10 shrink-0 rounded-full border-2 px-4 text-sm font-bold ${lang === l.id ? 'border-padi bg-padi text-white' : 'border-line bg-card'}`}>
                    {l.label}{l.beta && <span className={`ml-1 text-[10px] ${lang === l.id ? 'text-sun' : 'text-ink/50'}`}>BETA</span>}
                  </button>
                ))}
              </div>
              {!caption && !aiBusy ? (
                <Button variant="sun" className="w-full" onClick={() => ai('new')}>✨ Write my caption with AI</Button>
              ) : (
                <>
                  <textarea className={`${inputCls} min-h-32`} value={caption} onChange={e => setCaption(e.target.value)} disabled={!!aiBusy} />
                  {aiBusy === 'switch' && <p className="mt-1 text-xs text-ink/60"><Spinner /> Writing it in {langOf(lang).label}…</p>}
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Button variant="soft" className="!px-2 text-sm" disabled={!!aiBusy} onClick={() => ai('rewrite')}>{aiBusy === 'rewrite' || aiBusy === 'new' ? <Spinner /> : '🔄'} Rewrite</Button>
                    <Button variant="soft" className="!px-2 text-sm" disabled={!!aiBusy || !caption} onClick={() => ai('shorter')}>{aiBusy === 'shorter' ? <Spinner /> : '✂️'} Shorter</Button>
                  </div>
                  {langOf(lang).beta && caption && (
                    <div className="mt-3 rounded-xl border border-sun/60 bg-warn p-3 text-sm">
                      <p className="text-xs font-extrabold uppercase text-warn-ink">English meaning · check before posting</p>
                      <p className="mt-1 text-ink/80">{meaning || 'No translation came back — ask the AI to Rewrite, or check with someone who speaks ' + langOf(lang).label + '.'}</p>
                      <p className="mt-2 text-xs text-ink/55">{langOf(lang).label} captions are in Beta and can have mistakes.</p>
                    </div>
                  )}
                </>
              )}
              {aiBusy === 'new' && !caption && <p className="mt-2 text-sm text-ink/60"><Spinner /> Padi dey look your product…</p>}
              {aiNote && <p className="mt-2 whitespace-pre-line break-words rounded-lg bg-warn p-2 text-xs text-warn-ink">{aiNote}</p>}
              {caption && (
                <p className="mt-3 break-all rounded-lg bg-page p-2 text-xs text-ink/60">
                  + order link added automatically: “Hi {shop.name}, I want item #{code}{name ? ` (${name})` : ''}”
                </p>
              )}
            </div>

            {!isNew && (
              <div className="flex min-h-12 items-center justify-between rounded-2xl bg-card px-4 py-2 shadow-sm">
                <span className="font-bold">💬 Customers asked</span>
                <span className="flex items-center gap-2">
                  <button onClick={() => setAsks(a => Math.max(0, a - 1))} aria-label="Remove one ask" className="h-10 w-10 rounded-full bg-ink/10 text-lg font-bold">−</button>
                  <span className="w-8 text-center text-lg font-extrabold text-padi">{asks}</span>
                  <button onClick={() => setAsks(a => a + 1)} aria-label="Add one ask" className="h-10 w-10 rounded-full bg-padi text-lg font-bold text-white">+</button>
                </span>
              </div>
            )}
            <label className="flex min-h-12 items-center justify-between rounded-2xl bg-card px-4 py-3 shadow-sm">
              <span className="font-bold">Add to today's morning run</span>
              <input type="checkbox" className="h-6 w-6 accent-[#0f7b4b]" checked={queued} onChange={e => setQueued(e.target.checked)} />
            </label>

            {caption && (
              <Button variant="soft" className="w-full" onClick={async () => toast((await copyText(fullCaption(shop, draft))) ? 'Caption copied ✔' : 'Could not copy — select the text and copy it')}>
                📋 Copy caption + order link
              </Button>
            )}
            {!isNew && (
              <Button variant="danger" className="w-full" onClick={() => { if (window.confirm('Delete this product?')) onDelete(product.id) }}>Delete product</Button>
            )}
          </div>
        </div>
      )}

      {photo && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 p-3 backdrop-blur" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
          <div className="mx-auto flex max-w-lg gap-2">
            <Button className="flex-1" onClick={save} disabled={saving || !caption || !!aiBusy}>
              {saving ? <Spinner /> : '✔'} {caption ? `Save ${naira(price) || 'product'}` : 'Write a caption first'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
