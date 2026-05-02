const KEY = 'ai_pipeline_crm'

export function loadContacts() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed?.contacts) ? parsed.contacts : []
  } catch {
    return []
  }
}

export function saveContacts(contacts) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ contacts }))
  } catch (e) {
    console.warn('localStorage save failed', e)
  }
}

export function clearAll() {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}
