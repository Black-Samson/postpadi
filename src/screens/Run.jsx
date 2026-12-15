import { useMemo, useRef, useState } from 'react'
import { BlobImg, Button, Spinner, TopBar } from '../components/ui.jsx'
import { fullCaption, naira } from '../lib/format.js'
import { postedToday } from '../lib/store.js'
import { copyText, shareToStatus } from '../lib/share.js'

export default function Run({ shop, products, onPosted, onExit }) {
  // Freeze the list when the run starts so items don't jump around
  const list = useMemo(() => products.filter(p => p.queued && !postedToday(p)), []) // eslint-disable-line
  const [i, setI] = useState(0)
  const [phase, setPhase] = useState('ready') // ready | sharing | shared
  const [banner, setBanner] = useState(null)
  const [posted, setPosted] = useState(0)
  const started = useRef(Date.now())

  const p = list[i]
  const finished = i >= list.length

  async function share() {
    setPhase('sharing')
    const r = await shareToStatus(p.status, fullCaption(shop, p), p.code)
    if (r.cancelled) { setPhase('ready'); setBanner({ tone: 'info', text: 'Share cancelled. Tap Share when you ready.' }); return }
    setPhase('shared')
    setBanner(r.method === 'download'
      ? { tone: 'warn', text: `Image saved to your phone${r.copied ? ' and caption copied' : ''}. Open WhatsApp → Status → pick the image → long-press caption box → Paste.` }
      : r.copied
        ? { tone: 'ok', text: 'Caption copied ✔ In WhatsApp, pick My Status, then long-press the caption box and tap Paste.' }
        : { tone: 'warn', text: 'Image sent to WhatsApp. Copy the caption below and paste it as your Status caption.' })
  }

  function next(markPosted) {
    if (markPosted) { onPosted(p.id); setPosted(n => n + 1) }
    setI(n => n + 1); setPhase('ready'); setBanner(null)
  }

  if (finished) {
    const secs = Math.round((Date.now() - started.current) / 1000)
    const time = secs < 60 ? `${secs}s` : `${Math.floor(secs / 60)}m ${secs % 60}s`
    return (
      <div className="grid min-h-dvh place-items-center bg-padi p-6 text-center text-white">
        <div>
          <p className="text-7xl">🎉</p>
          <h1 className="mt-4 text-3xl font-extrabold">Morning run done!</h1>
          <p className="mt-2 text-lg text-white/85">{posted} Status{posted === 1 ? '' : 'es'} posted in {time}.</p>
          <p className="mt-1 text-white/70">Customers go see am. Watch your DMs for “item #” messages.</p>
          <Button variant="sun" className="mt-8 w-full max-w-xs" onClick={onExit}>Back home</Button>
        </div>
      </div>
    )
  }

  const tone = { ok: 'bg-padi-soft text-padi-dark', warn: 'bg-amber-50 text-amber-900', info: 'bg-black/5 text-ink' }

  return (
    <div className="min-h-dvh pb-40">
      <TopBar title={`Morning run · ${i + 1} of ${list.length}`} onBack={onExit} />
      <div className="h-2 bg-padi-soft"><div className="h-full bg-sun transition-all" style={{ width: `${(i / list.length) * 100}%` }} /></div>

      <div className="mx-auto max-w-lg p-4">
        <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-3xl bg-black shadow-xl" style={{ aspectRatio: '9/16' }}>
          <BlobImg blob={p.status} alt={`Status for item ${p.code}`} className="h-full w-full object-cover" />
        </div>
        <p className="mt-3 text-center font-extrabold">#{p.code} {p.name} · <span className="text-padi">{naira(p.price)}</span></p>

        {banner && <p role="status" className={`mt-3 rounded-2xl p-3 text-sm font-semibold ${tone[banner.tone]}`}>{banner.text}</p>}

        <details className="mt-3 rounded-2xl bg-white p-3 shadow-sm">
          <summary className="cursor-pointer text-sm font-bold">Caption to paste</summary>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm">{fullCaption(shop, p)}</p>
          <Button variant="soft" className="mt-2 w-full text-sm" onClick={async () => { const ok = await copyText(fullCaption(shop, p)); setBanner({ tone: ok ? 'ok' : 'warn', text: ok ? 'Caption copied ✔' : 'Copy failed — long-press the text above to copy.' }) }}>📋 Copy caption again</Button>
        </details>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/95 p-3 backdrop-blur" style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}>
        <div className="mx-auto max-w-lg space-y-2">
          {phase !== 'shared' ? (
            <Button className="w-full text-lg" onClick={share} disabled={phase === 'sharing'}>
              {phase === 'sharing' ? <><Spinner /> Opening share…</> : '📤 Share to WhatsApp Status'}
            </Button>
          ) : (
            <Button variant="sun" className="w-full text-lg" onClick={() => next(true)}>✔ Posted — next item</Button>
          )}
          <div className="flex gap-2">
            {phase === 'shared' && <Button variant="soft" className="flex-1 text-sm" onClick={share}>Share again</Button>}
            <Button variant="ghost" className="flex-1 text-sm" onClick={() => next(false)}>Skip for now</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
