import { useState, useMemo } from 'react'

const PAGE_SIZE = 50

function relativeTime(iso) {
  if (!iso) return '—'
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

function StatusBadge({ status }) {
  const map = {
    new:            { bg: 'rgba(59,130,246,0.12)',  border: '#3b82f6', text: '#3b82f6',  label: 'New' },
    sent:           { bg: 'rgba(245,158,11,0.12)',  border: '#f59e0b', text: '#f59e0b',  label: 'Sent' },
    replied:        { bg: 'rgba(16,185,129,0.12)',  border: '#10b981', text: '#10b981',  label: 'Replied' },
    not_interested: { bg: 'rgba(239,68,68,0.12)',   border: '#ef4444', text: '#ef4444',  label: 'Not Interested' },
    skip:           { bg: 'rgba(107,114,128,0.12)', border: '#6b7280', text: '#6b7280',  label: 'Skip' },
  }
  const s = map[status] || map.new
  return (
    <span style={{
      background: s.bg, border: `1px solid ${s.border}`, color: s.text,
      borderRadius: 4, padding: '2px 8px', fontSize: 10.5, fontWeight: 600,
      letterSpacing: '0.04em', whiteSpace: 'nowrap',
    }}>
      {s.label}
    </span>
  )
}

export default function ContactTable({
  contacts, filters, setFilters, onOpenDrawer,
  selected, setSelected, onBulkStatus, onBulkDelete,
}) {
  const [sort, setSort] = useState({ col: 'created_at', dir: 'desc' })
  const [page, setPage] = useState(1)

  const industries = useMemo(() => {
    const s = new Set()
    contacts.forEach(c => { if (c.industry) s.add(c.industry) })
    return [...s].sort()
  }, [contacts])

  const filtered = useMemo(() => {
    let list = [...contacts]
    const q = filters.search.toLowerCase().trim()
    if (q) {
      list = list.filter(c =>
        [c.name, c.company, c.title, c.industry, c.location]
          .some(v => (v || '').toLowerCase().includes(q))
      )
    }
    if (filters.status)   list = list.filter(c => c.status === filters.status)
    if (filters.industry) list = list.filter(c => c.industry === filters.industry)

    list.sort((a, b) => {
      let va = a[sort.col] || '', vb = b[sort.col] || ''
      if (typeof va === 'string') va = va.toLowerCase()
      if (typeof vb === 'string') vb = vb.toLowerCase()
      if (va < vb) return sort.dir === 'asc' ? -1 : 1
      if (va > vb) return sort.dir === 'asc' ? 1 : -1
      return 0
    })
    return list
  }, [contacts, filters, sort])

  const totalPages    = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage      = Math.min(page, totalPages)
  const pageContacts  = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const allVisibleSelected = pageContacts.length > 0 && pageContacts.every(c => selected.has(c.id))

  function toggleSort(col) {
    setSort(s => s.col === col ? { col, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { col, dir: 'asc' })
    setPage(1)
  }

  function toggleAll() {
    setSelected(prev => {
      const next = new Set(prev)
      if (allVisibleSelected) pageContacts.forEach(c => next.delete(c.id))
      else pageContacts.forEach(c => next.add(c.id))
      return next
    })
  }

  function toggleOne(id) {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  const SortArrow = ({ col }) => {
    if (sort.col !== col) return <span style={{ color: '#1e2a3a', marginLeft: 4 }}>⇅</span>
    return <span style={{ color: '#3b82f6', marginLeft: 4 }}>{sort.dir === 'asc' ? '↑' : '↓'}</span>
  }

  const thStyle = (col) => ({
    padding: '10px 12px',
    textAlign: 'left',
    fontSize: 10,
    color: sort.col === col ? '#3b82f6' : '#4b5563',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    borderBottom: '1px solid #1e1e2e',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    userSelect: 'none',
    fontWeight: 600,
    background: '#0a0a10',
    position: 'sticky',
    top: 0,
    zIndex: 1,
  })

  const inputStyle = {
    background: '#0e0e18', border: '1px solid #1e1e2e',
    color: '#e2e8f0', padding: '8px 12px', borderRadius: 7,
    fontSize: 12.5, outline: 'none',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      {/* Filter bar */}
      <div style={{
        padding: '12px 24px',
        borderBottom: '1px solid #1e1e2e',
        display: 'flex',
        gap: 10,
        flexWrap: 'wrap',
        alignItems: 'center',
        background: '#07070f',
      }}>
        <input
          type="text"
          placeholder="Search name, company, title, industry..."
          value={filters.search}
          onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1) }}
          style={{ ...inputStyle, width: 300 }}
        />
        <select
          value={filters.status}
          onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1) }}
          style={{ ...inputStyle, cursor: 'pointer' }}
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="sent">Sent</option>
          <option value="replied">Replied</option>
          <option value="not_interested">Not Interested</option>
          <option value="skip">Skip</option>
        </select>
        <select
          value={filters.industry}
          onChange={e => { setFilters(f => ({ ...f, industry: e.target.value })); setPage(1) }}
          style={{ ...inputStyle, cursor: 'pointer', maxWidth: 200 }}
        >
          <option value="">All Industries</option>
          {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
        </select>
        <span style={{ marginLeft: 'auto', fontSize: 11, color: '#4b5563' }}>
          Showing {filtered.length} of {contacts.length}
        </span>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div style={{
          padding: '10px 24px',
          background: 'rgba(59,130,246,0.06)',
          borderBottom: '1px solid rgba(59,130,246,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          animation: 'slideInUp 0.15s ease',
        }}>
          <span style={{ fontSize: 12.5, color: '#3b82f6', fontWeight: 600, marginRight: 4 }}>
            {selected.size} selected
          </span>
          {[
            { label: 'Mark Sent',    action: () => { onBulkStatus([...selected], 'sent');    setSelected(new Set()) } },
            { label: 'Mark Replied', action: () => { onBulkStatus([...selected], 'replied'); setSelected(new Set()) } },
            { label: 'Mark Skip',    action: () => { onBulkStatus([...selected], 'skip');    setSelected(new Set()) } },
          ].map(({ label, action }) => (
            <button key={label} onClick={action} style={{
              background: 'transparent', border: '1px solid #2a2a3e',
              color: '#94a3b8', padding: '5px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer',
            }}>
              {label}
            </button>
          ))}
          <button onClick={() => { onBulkDelete([...selected]); setSelected(new Set()) }} style={{
            background: 'transparent', border: '1px solid rgba(239,68,68,0.3)',
            color: '#ef4444', padding: '5px 12px', borderRadius: 6, fontSize: 12, cursor: 'pointer',
          }}>
            Delete
          </button>
          <button onClick={() => setSelected(new Set())} style={{
            marginLeft: 'auto', background: 'none', border: 'none', color: '#4b5563', cursor: 'pointer', fontSize: 12,
          }}>
            Clear
          </button>
        </div>
      )}

      {/* Table */}
      <div style={{ flex: 1, overflowX: 'auto', overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#4b5563', fontSize: 13 }}>
            No contacts match your filters. Try clearing the search.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 860 }}>
            <thead>
              <tr>
                <th style={{ ...thStyle(''), cursor: 'default', width: 40 }}>
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleAll}
                    style={{ cursor: 'pointer', accentColor: '#3b82f6' }}
                  />
                </th>
                {[
                  { col: 'name',         label: 'Name' },
                  { col: 'company',      label: 'Company' },
                  { col: 'title',        label: 'Title' },
                  { col: 'industry',     label: 'Industry' },
                  { col: 'location',     label: 'Location' },
                  { col: 'status',       label: 'Status' },
                  { col: 'last_updated', label: 'Updated' },
                ].map(({ col, label }) => (
                  <th key={col} style={thStyle(col)} onClick={() => toggleSort(col)}>
                    {label}<SortArrow col={col} />
                  </th>
                ))}
                <th style={{ ...thStyle(''), cursor: 'default', width: 50 }}></th>
              </tr>
            </thead>
            <tbody>
              {pageContacts.map(c => (
                <tr
                  key={c.id}
                  style={{ borderBottom: '1px solid #1e1e2e' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '11px 12px', width: 40 }}>
                    <input
                      type="checkbox"
                      checked={selected.has(c.id)}
                      onChange={() => toggleOne(c.id)}
                      style={{ cursor: 'pointer', accentColor: '#3b82f6' }}
                    />
                  </td>
                  <td style={{ padding: '11px 12px', fontWeight: 600, fontSize: 13, color: '#e2e8f0', whiteSpace: 'nowrap' }}>
                    {c.name || '—'}
                  </td>
                  <td style={{ padding: '11px 12px', fontSize: 12.5, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                    {c.company || '—'}
                  </td>
                  <td style={{ padding: '11px 12px', maxWidth: 200 }}>
                    <div title={c.title} style={{ fontSize: 12, color: '#4b5563', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.title || '—'}
                    </div>
                  </td>
                  <td style={{ padding: '11px 12px', fontSize: 12, color: '#4b5563', whiteSpace: 'nowrap' }}>
                    {c.industry || '—'}
                  </td>
                  <td style={{ padding: '11px 12px', fontSize: 12, color: '#4b5563', whiteSpace: 'nowrap' }}>
                    {c.location || '—'}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <StatusBadge status={c.status} />
                  </td>
                  <td style={{ padding: '11px 12px', fontSize: 11, color: '#1e2a3a', whiteSpace: 'nowrap' }}>
                    {relativeTime(c.last_updated)}
                  </td>
                  <td style={{ padding: '11px 12px', textAlign: 'center' }}>
                    <button
                      onClick={() => onOpenDrawer(c.id)}
                      style={{
                        background: 'transparent', border: '1px solid #1e1e2e',
                        color: '#4b5563', padding: '4px 10px', borderRadius: 5,
                        fontSize: 12, cursor: 'pointer', transition: 'all 0.15s',
                      }}
                      onMouseEnter={e => { e.target.style.borderColor = '#3b82f6'; e.target.style.color = '#3b82f6' }}
                      onMouseLeave={e => { e.target.style.borderColor = '#1e1e2e'; e.target.style.color = '#4b5563' }}
                    >
                      →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{
          padding: '14px 24px',
          borderTop: '1px solid #1e1e2e',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 8,
          fontSize: 12,
          flexShrink: 0,
        }}>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={safePage === 1}
            style={{
              background: 'transparent', border: '1px solid #1e1e2e',
              color: safePage === 1 ? '#1e2a3a' : '#94a3b8',
              padding: '5px 14px', borderRadius: 6,
              cursor: safePage === 1 ? 'not-allowed' : 'pointer', fontSize: 12,
            }}
          >
            Previous
          </button>
          <span style={{ color: '#4b5563' }}>Page {safePage} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            style={{
              background: 'transparent', border: '1px solid #1e1e2e',
              color: safePage === totalPages ? '#1e2a3a' : '#94a3b8',
              padding: '5px 14px', borderRadius: 6,
              cursor: safePage === totalPages ? 'not-allowed' : 'pointer', fontSize: 12,
            }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
