import { BlobImg, Button } from '../components/ui.jsx'
import { naira } from '../lib/format.js'
import { postedToday } from '../lib/store.js'

export default function Home({ shop, products, onAdd, onAddMany, onSample, onOpen, onRun, onSettings, onToggleQueue, onAsk }) {
  const top = [...products].filter(p => p.asks > 0).sort((a, b) => b.asks - a.asks).slice(0, 3)
  const totalAsks = products.reduce((s, p) => s + (p.asks || 0), 0)
  const queued = products.filter(p => p.queued)
  const done = queued.filter(postedToday).length
  const left = queued.length - done
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="min-h-dvh pb-28">
      <header className="bg-head px-5 pb-16 text-white" style={{ paddingTop: 'max(20px, env(safe-area-inset-top))' }}>
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2"><img src="/icon-192.png" alt="" className="h-9 w-9 rounded-xl ring-2 ring-white/30" /><span className="text-base font-extrabold text-white">Post<span className="text-sun">Padi</span></span></span>
          <button onClick={onSettings} aria-label="Shop settings and dark mode"
            className="flex h-11 items-center gap-2 rounded-full bg-white/12 px-4 text-sm font-bold ring-1 ring-white/20 active:bg-white/20">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="4" y1="7" x2="20" y2="7" /><circle cx="9" cy="7" r="2.4" fill="currentColor" />
              <line x1="4" y1="17" x2="20" y2="17" /><circle cx="15" cy="17" r="2.4" fill="currentColor" />
            </svg>
            Settings
          </button>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold leading-tight">{greet}, {shop.name} 👋🏾</h1>
        <p className="mt-1 text-white/80">Let's get your products on Status.</p>
      </header>

      <div className="mx-auto -mt-10 max-w-3xl px-4">
        <section className="rounded-3xl bg-card p-5 shadow-lg">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-ink/60">Today's morning run</p>
              <p className="mt-1 text-3xl font-extrabold">
                {left} <span className="text-base font-bold text-ink/60">to post</span>
                {done > 0 && <span className="ml-2 text-base font-bold text-padi">· {done} posted ✔</span>}
              </p>
            </div>
            <span className="text-4xl">{left ? '☀️' : queued.length ? '🎉' : '🗓️'}</span>
          </div>
          {queued.length > 0 && (
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-padi-soft">
              <div className="h-full rounded-full bg-padi transition-all" style={{ width: `${(done / queued.length) * 100}%` }} />
            </div>
          )}
          <Button variant="sun" className="mt-4 w-full text-base" disabled={!left} onClick={onRun}>
            {left ? `▶ Start morning run (${left})` : queued.length ? 'All posted for today 🎉' : 'Add products to start'}
          </Button>
        </section>

        {top.length > 0 && (
          <section className="mt-5 rounded-3xl bg-card p-5 shadow-sm">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-extrabold">🔥 Most asked</h2>
              <span className="shrink-0 text-sm font-bold text-ink/60">{totalAsks} asks total</span>
            </div>
            <ol className="mt-3 space-y-2">
              {top.map((p, n) => (
                <li key={p.id}>
                  <button onClick={() => onOpen(p.id)} className="flex w-full items-center gap-3 text-left">
                    <span className="w-5 text-sm font-extrabold text-ink/50">{n + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">#{p.code} {p.name}</span>
                      <span className="mt-1 block h-2 overflow-hidden rounded-full bg-padi-soft">
                        <span className="block h-full rounded-full bg-padi" style={{ width: `${(p.asks / top[0].asks) * 100}%` }} />
                      </span>
                    </span>
                    <span className="text-sm font-extrabold text-padi">{p.asks}</span>
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-3 text-xs text-ink/55">Post your top items again, or restock them first.</p>
          </section>
        )}

        <div className="mt-6 flex items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold">Your products ({products.length})</h2>
          {products.length > 0 && <Button variant="soft" className="!min-h-11 !py-2 text-sm" onClick={onAddMany}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true" className="mr-1.5 inline-block align-[-5px]"><line x1="12" y1="4" x2="12" y2="20" /><line x1="4" y1="12" x2="20" y2="12" /></svg>Add more</Button>}
        </div>

        {products.length === 0 ? (
          <div className="mt-3 rounded-3xl border-2 border-dashed border-line bg-card p-6 text-center">
            <p className="text-5xl">🛍️</p>
            <p className="mt-2 font-bold">No products yet</p>
            <p className="text-sm text-ink/60">Snap a product and PostPadi will make the Status image and caption for you.</p>
            <div className="mt-4 grid gap-2">
              <Button onClick={onAdd}>📸 Add first product</Button>
              <Button variant="sun" onClick={onAddMany}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true" className="mr-1.5 inline-block align-[-5px]"><line x1="12" y1="4" x2="12" y2="20" /><line x1="4" y1="12" x2="20" y2="12" /></svg>Add many at once</Button>
              <Button variant="soft" onClick={onSample}>Try with a sample product</Button>
            </div>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {products.map(p => (
              <div key={p.id} className="overflow-hidden rounded-2xl bg-card shadow-sm">
                <button onClick={() => onOpen(p.id)} className="relative block w-full" aria-label={`Open item ${p.code}`}>
                  <BlobImg blob={p.status} alt="" className="aspect-[9/16] w-full object-cover" />
                  {postedToday(p) && <span className="absolute left-2 top-2 rounded-full bg-padi px-2 py-1 text-xs font-bold text-white">Posted ✔</span>}
                </button>
                <div className="p-3">
                  <p className="truncate text-sm font-extrabold">#{p.code} {p.name}</p>
                  <p className="text-sm font-bold text-padi">{naira(p.price) || '—'}</p>
                  <div className="mt-2 flex items-center justify-between gap-1 rounded-xl bg-padi-soft px-2 py-1">
                    <span className="text-xs font-bold text-padi">💬 {p.asks || 0} asked</span>
                    <button onClick={() => onAsk(p.id, 1)} aria-label={`Customer asked about item ${p.code}`}
                      className="min-h-9 rounded-lg bg-padi px-3 text-xs font-extrabold text-white active:bg-padi-dark">+1</button>
                  </div>
                  <label className="mt-2 flex items-center gap-2 text-xs font-semibold text-ink/70">
                    <input type="checkbox" className="h-5 w-5 accent-[#0f7b4b]" checked={!!p.queued} onChange={() => onToggleQueue(p.id)} />
                    In today's run
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {products.length > 0 && (
        <button onClick={onAdd} aria-label="Add product"
          className="fixed bottom-6 right-5 z-30 flex min-h-14 items-center gap-2 rounded-full bg-padi px-6 text-base font-extrabold text-white shadow-xl active:bg-padi-dark"
          style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
          <span className="text-2xl leading-none">＋</span> Add product
        </button>
      )}
    </div>
  )
}
