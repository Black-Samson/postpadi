// Light / Dark / Auto (follows the phone's setting). Saved on this phone only.
const KEY = 'postpadi.theme'

export function getTheme() {
  try { return localStorage.getItem(KEY) || 'auto' } catch { return 'auto' }
}

export function applyTheme(mode = getTheme()) {
  const dark = mode === 'dark' || (mode === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0c1411' : '#0f7b4b')
}

export function setTheme(mode) {
  try { localStorage.setItem(KEY, mode) } catch { /* ignore */ }
  applyTheme(mode)
}

// Re-apply when the phone switches between light and dark (Auto mode)
window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => applyTheme())
