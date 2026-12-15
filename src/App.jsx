import { useCallback, useEffect, useState } from 'react'
import Setup from './screens/Setup.jsx'
import Home from './screens/Home.jsx'
import Editor from './screens/Editor.jsx'
import Run from './screens/Run.jsx'
import Batch from './screens/Batch.jsx'
import { Toast, Spinner } from './components/ui.jsx'
import { loadShop, saveShop, loadProducts, saveProducts, todayKey } from './lib/store.js'
import { renderStatus } from './lib/image.js'
import { samplePhoto } from './lib/sample.js'

export default function App() {
  const [shop, setShop] = useState(loadShop)
  const [products, setProducts] = useState(null)
  const [view, setView] = useState({ name: 'home' })
  const [toastMsg, setToastMsg] = useState('')
  const toast = useCallback(m => setToastMsg(m), [])
  const clearToast = useCallback(() => setToastMsg(''), [])

  useEffect(() => { loadProducts().then(setProducts).catch(() => setProducts([])) }, [])

  // Keep the screen at the top when moving between screens
  useEffect(() => { window.scrollTo(0, 0) }, [view.name])

  async function update(list) {
    setProducts(list)
    try { await saveProducts(list) } catch { toast('Could not save — phone storage may be full') }
  }

  async function saveShopAndRefresh(next) {
    const changedLook = shop && (shop.name !== next.name || shop.color !== next.color)
    saveShop(next); setShop(next)
    setView({ name: 'home' })
    if (changedLook && products?.length) {
      toast('Updating your Status images…')
      const list = []
      for (const p of products) list.push({ ...p, status: await renderStatus(p.photo, p, next, p.style) })
      update(list)
    }
  }

  if (!shop) return <Setup onSave={saveShopAndRefresh} />
  if (!products) return <div className="grid min-h-dvh place-items-center text-padi"><Spinner className="!h-8 !w-8" /></div>

  let screen
  if (view.name === 'settings') {
    screen = <Setup shop={shop} onSave={saveShopAndRefresh} onBack={() => setView({ name: 'home' })} />
  } else if (view.name === 'edit') {
    const product = products.find(p => p.id === view.id)
    screen = (
      <Editor
        key={view.id || 'new'}
        shop={shop}
        product={product}
        initialPhoto={view.photo}
        toast={toast}
        onBack={() => setView({ name: 'home' })}
        onDelete={id => { update(products.filter(p => p.id !== id)); setView({ name: 'home' }); toast('Product deleted') }}
        onSave={p => {
          const exists = products.some(x => x.id === p.id)
          update(exists ? products.map(x => (x.id === p.id ? p : x)) : [p, ...products])
          setView({ name: 'home' })
          toast(exists ? 'Saved ✔' : `Item #${p.code} added ${p.queued ? "to today's run" : ''} ✔`)
        }}
      />
    )
  } else if (view.name === 'batch') {
    screen = (
      <Batch
        shop={shop}
        toast={toast}
        onBack={() => setView({ name: 'home' })}
        onDone={made => {
          setProducts(prev => { const list = [...made, ...prev]; saveProducts(list); return list })
          setView({ name: 'home' })
          if (made.length) setTimeout(() => toast(`${made.length} Status${made.length === 1 ? '' : 'es'} ready for your morning run ✔`), 50)
        }}
      />
    )
  } else if (view.name === 'run') {
    screen = (
      <Run
        shop={shop}
        products={products}
        onExit={() => setView({ name: 'home' })}
        onPosted={id => setProducts(prev => {
          const list = prev.map(p => (p.id === id ? { ...p, postedOn: todayKey() } : p))
          saveProducts(list)
          return list
        })}
      />
    )
  } else {
    screen = (
      <Home
        shop={shop}
        products={products}
        onAdd={() => setView({ name: 'edit' })}
        onAddMany={() => setView({ name: 'batch' })}
        onAsk={(id, d) => update(products.map(p => (p.id === id ? { ...p, asks: Math.max(0, (p.asks || 0) + d) } : p)))}
        onSample={async () => setView({ name: 'edit', photo: await samplePhoto() })}
        onOpen={id => setView({ name: 'edit', id })}
        onRun={() => setView({ name: 'run' })}
        onSettings={() => setView({ name: 'settings' })}
        onToggleQueue={id => update(products.map(p => (p.id === id ? { ...p, queued: !p.queued } : p)))}
      />
    )
  }

  return (
    <>
      {screen}
      <Toast message={toastMsg} onDone={clearToast} />
    </>
  )
}
