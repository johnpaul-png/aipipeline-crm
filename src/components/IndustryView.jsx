export default function IndustryView({ contacts }) {
  const hasIndustry = contacts.some(c => c.industry)

  if (!hasIndustry) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <div style={{
          background: '#0e0e18',
          border: '1px solid #1e1e2e',
          borderRadius: 10,
          padding: '32px 40px',
          maxWidth: 480,
          margin: '0 auto',
        }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>📊</div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 16, marginBottom: 8 }}>
            No industry data
          </div>
          <div style={{ fontSize: 13, color: '#4b5563', lineHeight: 1.6 }}>
            Your contacts don't have an industry field in the uploaded CSV.
          </div>
        </div>
      </div>
    )
  }

  const groups = {}
  for (const c of contacts) {
    const key = c.industry || 'Unknown'
    if (!groups[key]) groups[key] = { industry: key, contacts: [] }
    groups[key].contacts.push(c)
  }

  const rows = Object.values(groups).sort((a, b) => b.contacts.length - a.contacts.length)

  const thStyle = {
    padding: '10px 16px',
    textAlign: 'left',
    fontSize: 10,
    color: '#4b5563',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    borderBottom: '1px solid #1e1e2e',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    background: '#0a0a10',
    position: 'sticky',
    top: 0,
  }

  return (
    <div style={{ padding: '0 0 40px' }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={thStyle}>Industry</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Total</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>New</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Sent</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Replied</th>
              <th style={{ ...thStyle, textAlign: 'right' }}>Rate</th>
              <th style={thStyle}>Breakdown</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => {
              const total   = row.contacts.length
              const newC    = row.contacts.filter(c => c.status === 'new').length
              const sent    = row.contacts.filter(c => c.status === 'sent').length
              const replied = row.contacts.filter(c => c.status === 'replied').length
              const rate    = sent > 0 ? Math.round((replied / sent) * 100) : 0
              const rateColor = rate >= 15 ? '#10b981' : rate > 0 ? '#f59e0b' : '#4b5563'
              const sentPct    = total > 0 ? (sent    / total) * 100 : 0
              const repliedPct = total > 0 ? (replied / total) * 100 : 0

              return (
                <tr
                  key={row.industry}
                  style={{ borderBottom: '1px solid #1e1e2e' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px 16px', fontWeight: 600, fontSize: 13, color: '#e2e8f0' }}>
                    {row.industry}
                  </td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 700, color: '#e2e8f0' }}>{total}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: '#3b82f6' }}>{newC}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: '#f59e0b' }}>{sent}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', color: '#10b981' }}>{replied}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'right', fontWeight: 600, color: rateColor }}>
                    {sent > 0 ? `${rate}%` : '—'}
                  </td>
                  <td style={{ padding: '12px 16px', minWidth: 120 }}>
                    <div style={{ height: 6, background: '#1e1e2e', borderRadius: 999, overflow: 'hidden', position: 'relative' }}>
                      <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${sentPct}%`, background: '#f59e0b', borderRadius: 999 }} />
                      <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${repliedPct}%`, background: '#10b981', borderRadius: 999 }} />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
