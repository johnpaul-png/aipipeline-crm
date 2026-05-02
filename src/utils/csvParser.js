import Papa from 'papaparse'

function fuzzyMatch(headers, candidates) {
  const lower = headers.map(h => h.toLowerCase().trim())
  for (const candidate of candidates) {
    const idx = lower.findIndex(h => h.includes(candidate))
    if (idx !== -1) return headers[idx]
  }
  return null
}

function uuid() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function parseCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (!results.data?.length) {
          reject(new Error('No rows found in CSV'))
          return
        }

        const headers = Object.keys(results.data[0])

        const nameCol      = fuzzyMatch(headers, ['full name', 'name'])
        const firstCol     = fuzzyMatch(headers, ['first name', 'first'])
        const lastCol      = fuzzyMatch(headers, ['last name', 'last'])
        const titleCol     = fuzzyMatch(headers, ['job title', 'title', 'position', 'role'])
        const companyCol   = fuzzyMatch(headers, ['company', 'organization', 'account', 'employer', 'company name'])
        const liCol        = fuzzyMatch(headers, ['linkedin url', 'linkedin', 'profile url', 'li url', 'profile'])
        const emailCol     = fuzzyMatch(headers, ['work email', 'email address', 'email'])
        const industryCol  = fuzzyMatch(headers, ['industry', 'sector', 'vertical'])
        const locationCol  = fuzzyMatch(headers, ['location', 'city', 'country', 'region'])

        const now = new Date().toISOString()

        const contacts = results.data.map(row => {
          let name = ''
          if (nameCol && row[nameCol]) {
            name = row[nameCol].trim()
          } else if (firstCol || lastCol) {
            name = [(firstCol && row[firstCol]) || '', (lastCol && row[lastCol]) || ''].join(' ').trim()
          }

          return {
            id: uuid(),
            name,
            title:        (titleCol    && row[titleCol])    || '',
            company:      (companyCol  && row[companyCol])  || '',
            linkedin_url: (liCol       && row[liCol])       || '',
            email:        (emailCol    && row[emailCol])    || '',
            industry:     (industryCol && row[industryCol]) || '',
            location:     (locationCol && row[locationCol]) || '',
            enriched_industry:     '',
            sub_industry:          '',
            company_summary:       '',
            enrichment_confidence: '',
            status:          'new',
            notes:           '',
            active_message:  '',
            message_log:     [],
            generated_messages: [],
            enriched_at:     null,
            created_at:      now,
            last_updated:    now,
          }
        }).filter(c => c.name || c.company)

        resolve(contacts)
      },
      error: (err) => reject(err),
    })
  })
}
