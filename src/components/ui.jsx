import { useEffect, useState } from 'react'

export function Button({ variant = 'primary', className = '', ...props }) {
  const styles = {
    primary: 'bg-padi text-white active:bg-padi-dark',
    sun: 'bg-sun text-[#13201a] active:brightness-95',
    soft: 'bg-card text-ink border border-line active:bg-ink/5',
    ghost: 'bg-transparent text-padi active:bg-padi-soft',
    danger: 'bg-card text-danger border border-danger/30 active:bg-danger-soft',
  }
  return (
    <button
      className={`min-h-12 rounded-2xl px-5 py-3 font-bold text-[15px] transition focus-visible:outline-3 focus-visible:outline-sun ${styles[variant]} ${className}`}
      {...props}
    />
  )
}

export function TopBar({ title, onBack, right }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2 bg-head px-3 py-3 text-white shadow-sm" style={{ paddingTop: 'max(12px, env(safe-area-inset-top))' }}>
      {onBack && (
        <button onClick={onBack} aria-label="Back" className="grid h-10 w-10 place-items-center rounded-full text-2xl active:bg-white/15">←</button>
      )}
      <h1 className="flex-1 truncate text-lg font-extrabold">{title}</h1>
      {right}
    </header>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-ink/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/55">{hint}</span>}
    </label>
  )
}

export const inputCls = 'w-full rounded-xl border border-line bg-card px-4 py-3 text-base outline-none focus:border-padi focus:ring-2 focus:ring-padi/25'

export function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onDone, 3200)
    return () => clearTimeout(t)
  }, [message, onDone])
  if (!message) return null
  return (
    <div role="status" style={{ top: 'max(72px, calc(env(safe-area-inset-top) + 64px))' }} className="fixed inset-x-4 z-50 mx-auto max-w-md rounded-2xl bg-[#13201a] px-4 py-3 text-center text-sm font-semibold text-white shadow-lg ring-1 ring-white/10 dark:bg-[#26372e]">
      {message}
    </div>
  )
}

// Shows a Blob as an <img>, cleaning up its object URL.
export function BlobImg({ blob, className = '', alt = '' }) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    if (!blob) return setUrl(null)
    const u = URL.createObjectURL(blob)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [blob])
  if (!url) return <div className={`bg-ink/10 ${className}`} />
  return <img src={url} alt={alt} className={className} />
}

export function Spinner({ className = '' }) {
  return <span className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent align-[-2px] ${className}`} />
}
