function normUrl(s) {
  return (s || '').toLowerCase().trim().replace(/\/$/, '')
}
function normName(s) {
  return (s || '').toLowerCase().trim().replace(/\s+/g, ' ')
}

export function deduplicate(incoming, existing) {
  const existingUrls = new Set(
    existing.map(c => normUrl(c.linkedin_url)).filter(Boolean)
  )
  const existingNameCo = new Set(
    existing.map(c => `${normName(c.name)}||${normName(c.company)}`).filter(s => s !== '||')
  )

  const incomingUrls = new Set()
  const incomingNameCo = new Set()
  const fresh = []
  let dupeCount = 0

  for (const c of incoming) {
    const url = normUrl(c.linkedin_url)
    const nameCo = `${normName(c.name)}||${normName(c.company)}`

    const urlDupe = url && (existingUrls.has(url) || incomingUrls.has(url))
    const nameDupe = nameCo !== '||' && (existingNameCo.has(nameCo) || incomingNameCo.has(nameCo))

    if (urlDupe || nameDupe) {
      dupeCount++
      continue
    }

    if (url) incomingUrls.add(url)
    if (nameCo !== '||') incomingNameCo.add(nameCo)
    fresh.push(c)
  }

  return { fresh, dupeCount }
}
