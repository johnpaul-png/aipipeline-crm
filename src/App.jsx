import { useState, useEffect, useCallback, useRef } from 'react'
import Papa from 'papaparse'
import { parseCSV } from './utils/csvParser.js'
import DropZone from './components/DropZone.jsx'
import StatsBar from './components/StatsBar.jsx'
import ContactTable from './components/ContactTable.jsx'
import ContactDrawer from './components/ContactDrawer.jsx'
import IndustryView from './components/IndustryView.jsx'
import Toast from './components/Toast.jsx'
import { loadContacts, saveContacts, clearAll } from './utils/storage.js'
import { deduplicate } from './utils/deduplicator.js'

let toastId = 0

export default function App() {
  const [contacts, setContacts] = useState(() => loadContacts())
  const [toasts, setToasts]     = useState([])
  const [tab, setTab]           = useState('contacts')
  const [drawerId, setDrawerId] = useState(null)
  const [filters, setFilters]   = useState({ search: '', status: '', industry: '' })
  const [selected, setSelected] = useState(new Set())
  const uploadRef = useRef()

  useEffect(() => { saveContacts(contacts) }, [contacts])

  function addToast(message, type = 'info') {
    const id = ++toastId
    setToasts(t => [...t, { id, message, type }])
  }
  function removeToast(id) { setToasts(t => t.filter(x => x.id !== id)) }

  function handleUpload(parsed) {
    const { fresh, dupeCount } = deduplicate(parsed, contacts)
    setContacts(prev => [...prev, ...fresh])
    addToast(
      `✅ ${fresh.length} contact${fresh.length !== 1 ? 's' : ''} added · ${dupeCount} duplicate${dupeCount !== 1 ? 's' : ''} removed`,
      'success'
    )
  }

  const handleUpdateContact = useCallback((updated) => {
    setContacts(prev => prev.map(c => c.id === updated.id ? updated : c))
  }, [])

  function handleBulkStatus(ids, status) {
    const now = new Date().toISOString()
    setContacts(prev => prev.map(c =>
      ids.includes(c.id) ? { ...c, status, last_updated: now } : c
    ))
    addToast(`Updated ${ids.length} contact${ids.length !== 1 ? 's' : ''} → ${status}`, 'success')
  }

  function handleBulkDelete(ids) {
    if (!window.confirm(`Delete ${ids.length} contact${ids.length !== 1 ? 's' : ''}? This cannot be undone.`)) return
    setContacts(prev => prev.filter(c => !ids.includes(c.id)))
    addToast(`Deleted ${ids.length} contact${ids.length !== 1 ? 's' : ''}`, 'info')
  }

  function handleExport() {
    const rows = contacts.map(c => ({
      'Name':              c.name,
      'Title':             c.title,
      'Company':           c.company,
      'LinkedIn URL':      c.linkedin_url,
      'Email':             c.email,
      'Industry':          c.industry,
      'Location':          c.location,
      'Status':            c.status,
      'Notes':             c.notes,
      'Active Message':    c.active_message,
      'Messages Sent':     c.message_log?.length || 0,
      'Last Contacted':    c.message_log?.at(-1)?.sent_at || '',
      'Created At':        c.created_at,
      'Last Updated':      c.last_updated,
    }))
    const csv  = Papa.unparse(rows)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `ai-pipeline-crm-export-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    addToast(`📥 Exported ${contacts.length} contacts`, 'success')
  }

  function handleClearAll() {
    if (!window.confirm(`Delete ALL ${contacts.length} contacts? This cannot be undone.`)) return
    clearAll()
    setContacts([])
    setDrawerId(null)
    addToast('All contacts cleared', 'info')
  }

  const drawerContact = drawerId ? contacts.find(c => c.id === drawerId) : null
  const hasContacts   = contacts.length > 0

  const btnStyle = (border, color) => ({
    background: 'transparent',
    border: `1px solid ${border}`,
    color,
    padding: '7px 14px',
    borderRadius: 7,
    fontSize: 12.5,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    transition: 'all 0.15s',
    whiteSpace: 'nowrap',
    fontFamily: 'IBM Plex Mono, monospace',
  })

  const tabStyle = (active) => ({
    background: 'transparent',
    border: 'none',
    borderBottom: `2px solid ${active ? '#3b82f6' : 'transparent'}`,
    color: active ? '#e2e8f0' : '#4b5563',
    padding: '14px 18px',
    fontSize: 12.5,
    fontWeight: active ? 600 : 400,
    cursor: 'pointer',
    transition: 'all 0.15s',
    fontFamily: 'IBM Plex Mono, monospace',
    letterSpacing: '0.04em',
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#07070f' }}>

      {/* ── HEADER ── */}
      <header style={{
        height: 60,
        background: '#0a0a10',
        borderBottom: '1px solid #1e1e2e',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        gap: 20,
        flexShrink: 0,
        zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 8 }}>
          <img
            src="/logo.png"
            alt="AiPipeline"
            style={{ width: 36, height: 36, objectFit: 'contain', borderRadius: 6 }}
          />
          <div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 15, letterSpacing: '-0.01em', lineHeight: 1.1 }}>
              <span style={{ color: '#e2e8f0' }}>Ai</span><span style={{ color: '#3b82f6' }}>Pipeline</span>
            </div>
            <div style={{ fontSize: 10, color: '#4b5563', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Outreach CRM
            </div>
          </div>
        </div>

        {hasContacts && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 'auto' }}>
            <button
              onClick={handleExport}
              style={btnStyle('rgba(59,130,246,0.4)', '#3b82f6')}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.06)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              📥 Export CSV
            </button>
            <button
              onClick={() => uploadRef.current.click()}
              style={btnStyle('#2a2a3e', '#94a3b8')}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              ＋ Upload More
            </button>
            <button
              onClick={handleClearAll}
              style={{ ...btnStyle('transparent', '#ef4444'), border: 'none' }}
            >
              Clear All
            </button>
            <input
              ref={uploadRef}
              type="file"
              accept=".csv"
              style={{ display: 'none' }}
              onChange={async e => {
                const f = e.target.files[0]
                if (!f) return
                try {
                  const parsed = await parseCSV(f)
                  handleUpload(parsed)
                } catch (err) {
                  addToast('Could not parse CSV: ' + err.message, 'error')
                }
                e.target.value = ''
              }}
            />
          </div>
        )}
      </header>

      {!hasContacts ? (
        <DropZone onUpload={handleUpload} />
      ) : (
        <>
          <StatsBar contacts={contacts} />

          {/* Tabs */}
          <div style={{
            borderBottom: '1px solid #1e1e2e',
            display: 'flex',
            padding: '0 24px',
            background: '#07070f',
            flexShrink: 0,
          }}>
            <button style={tabStyle(tab === 'contacts')} onClick={() => setTab('contacts')}>
              Contacts
            </button>
            <button style={tabStyle(tab === 'industry')} onClick={() => setTab('industry')}>
              By Industry
            </button>
          </div>

          {/* Content */}
          <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {tab === 'contacts' ? (
              <ContactTable
                contacts={contacts}
                filters={filters}
                setFilters={setFilters}
                onOpenDrawer={setDrawerId}
                selected={selected}
                setSelected={setSelected}
                onBulkStatus={handleBulkStatus}
                onBulkDelete={handleBulkDelete}
              />
            ) : (
              <div style={{ flex: 1, overflowY: 'auto' }}>
                <IndustryView contacts={contacts} />
              </div>
            )}
          </div>
        </>
      )}

      {drawerContact && (
        <ContactDrawer
          key={drawerContact.id}
          contact={drawerContact}
          contacts={contacts}
          onClose={() => setDrawerId(null)}
          onUpdate={handleUpdateContact}
          onNavigate={setDrawerId}
          addToast={addToast}
        />
      )}

      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
