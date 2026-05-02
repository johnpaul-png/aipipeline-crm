function StatCard({ label, value, color }) {
  return (
    <div style={{
      background: '#0e0e18',
      border: '1px solid #1e1e2e',
      borderRadius: 8,
      padding: '12px 20px',
      minWidth: 110,
      flexShrink: 0,
    }}>
      <div style={{
        fontSize: 26,
        fontWeight: 700,
        color: color || '#e2e8f0',
        lineHeight: 1,
        marginBottom: 5,
      }}>
        {value}
      </div>
      <div style={{ fontSize: 10, color: '#4b5563', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        {label}
      </div>
    </div>
  )
}

export default function StatsBar({ contacts }) {
  const total   = contacts.length
  const newC    = contacts.filter(c => c.status === 'new').length
  const sent    = contacts.filter(c => c.status === 'sent').length
  const replied = contacts.filter(c => c.status === 'replied').length
  const notInt  = contacts.filter(c => c.status === 'not_interested').length
  const rate    = sent > 0 ? Math.round((replied / sent) * 100) : 0
  const rateColor = rate >= 15 ? '#10b981' : '#f59e0b'

  return (
    <div style={{
      background: '#0a0a10',
      borderBottom: '1px solid #1e1e2e',
      padding: '12px 24px',
      display: 'flex',
      gap: 10,
      overflowX: 'auto',
    }}>
      <StatCard label="Total"          value={total}    />
      <StatCard label="Remaining"      value={newC}     color="#3b82f6" />
      <StatCard label="Sent"           value={sent}     color="#f59e0b" />
      <StatCard label="Replied"        value={replied}  color="#10b981" />
      <StatCard label="Response Rate"  value={`${rate}%`} color={rateColor} />
      <StatCard label="Not Interested" value={notInt}   color="#ef4444" />
    </div>
  )
}
