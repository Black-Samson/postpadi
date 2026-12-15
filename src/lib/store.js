// Where PostPadi keeps its data: everything stays on the seller's phone.
// Shop settings → localStorage. Products (with photos) → IndexedDB.
import { get, set } from 'idb-keyval'

const SHOP_KEY = 'postpadi.shop'
const PRODUCTS_KEY = 'postpadi.products'
const COUNTER_KEY = 'postpadi.nextCode'

export function loadShop() {
  try { return JSON.parse(localStorage.getItem(SHOP_KEY)) } catch { return null }
}
export function saveShop(shop) {
  try { localStorage.setItem(SHOP_KEY, JSON.stringify(shop)) } catch { /* storage full or blocked */ }
}

export async function loadProducts() {
  return (await get(PRODUCTS_KEY)) || []
}
export async function saveProducts(list) {
  await set(PRODUCTS_KEY, list)
}

export async function nextCode() {
  const n = (await get(COUNTER_KEY)) || 1
  await set(COUNTER_KEY, n + 1)
  return n
}

export const todayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export const postedToday = p => p.postedOn === todayKey()
