import { useState, useEffect, useCallback } from 'react'

const SECTION_LABEL = {
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: '#4b5563',
  marginBottom: 10,
}

const DIVIDER = { borderTop: '1px solid #1e1e2e', margin: '18px 0' }

function Field({ label, value, href }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 10, color: '#4b5563', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, color: '#94a3b8' }}>
        {href
          ? <a href={href} style={{ color: '#3b82f6' }}>{value || '—'}</a>
          : (value || '—')
        }
      </div>
    </div>
  )
}

export default function ContactDrawer({ contact, contacts, onClose, onUpdate, onNavigate, addToast }) {
  const [local, setLocal] = useState(contact)

  useEffect(() => {
    setLocal(contact)
  }, [contact.id])

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const save = useCallback((patch) => {
    const updated = { ...local, ...patch, last_updated: new Date().toISOString() }
    setLocal(updated)
    onUpdate(updated)
  }, [local, onUpdate])

  const currentIdx = contacts.findIndex(c => c.id === contact.id)
  const hasPrev    = currentIdx > 0
  const hasNext    = currentIdx < contacts.length - 1

  function handleMarkSent() {
    if (!local.active_message.trim()) {
      addToast('Add an active message first', 'error')
      return
    }
    const log = [...(local.message_log || []), {
      message:  local.active_message,
      sent_at:  new Date().toISOString(),
    }]
    save({ status: 'sent', message_log: log })
    addToast('✅ Logged as sent', 'success')
  }

  async function copyToClipboard(text) {
    try { await navigator.clipboard.writeText(text) } catch {}
  }

  const charCount = (local.active_message || '').length
  const charOver  = charCount > 300

  const STATUS_OPTIONS = ['new', 'sent', 'replied', 'not_interested', 'skip']

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 200 }}
      />

      {/* Panel */}
      <div style={{
        position: 'fixed',
        top: 0, right: 0, bottom: 0,
        width: 500,
        background: '#0a0a10',
        borderLeft: '1px solid #1e1e2e',
        zIndex: 201,
        display: 'flex',
        flexDirection: 'column',
        animation: 'slideInRight 0.22s ease',
      }}>

        {/* Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid #1e1e2e',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          flexShrink: 0,
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 18, color: '#e2e8f0', marginBottom: 3 }}>
              {local.name || '—'}
            </div>
            <div style={{ fontSize: 12, color: '#4b5563' }}>
              {[local.title, local.company].filter(Boolean).join(' · ') || '—'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
            <button
              onClick={() => hasPrev && onNavigate(contacts[currentIdx - 1].id)}
              disabled={!hasPrev}
              style={{
                background: 'transparent', border: '1px solid #1e1e2e',
                color: hasPrev ? '#94a3b8' : '#1e2a3a',
                padding: '4px 10px', borderRadius: 6, fontSize: 13,
                cursor: hasPrev ? 'pointer' : 'not-allowed',
              }}
            >←</button>
            <button
              onClick={() => hasNext && onNavigate(contacts[currentIdx + 1].id)}
              disabled={!hasNext}
              style={{
                background: 'transparent', border: '1px solid #1e1e2e',
                color: hasNext ? '#94a3b8' : '#1e2a3a',
                padding: '4px 10px', borderRadius: 6, fontSize: 13,
                cursor: hasNext ? 'pointer' : 'not-allowed',
              }}
            >→</button>
            <button
              onClick={onClose}
              style={{
                background: 'transparent', border: 'none',
                color: '#4b5563', fontSize: 18, cursor: 'pointer',
                lineHeight: 1, padding: '2px 6px',
              }}
            >✕</button>
          </div>
        </div>

        {/* Scrollable body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>

          {/* LinkedIn */}
          {local.linkedin_url && (
            <a
              href={local.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 7,
                background: 'rgba(10,102,194,0.12)', border: '1px solid rgba(10,102,194,0.3)',
                color: '#60a5fa', padding: '7px 14px', borderRadius: 7,
                fontSize: 12.5, fontWeight: 600, marginBottom: 16, textDecoration: 'none',
              }}
            >
              🔗 Open LinkedIn Profile
            </a>
          )}

          {/* Status */}
          <div style={DIVIDER} />
          <div style={SECTION_LABEL}>Status</div>
          <select
            value={local.status}
            onChange={e => save({ status: e.target.value })}
            style={{
              width: '100%', background: '#0e0e18', border: '1px solid #1e1e2e',
              color: '#e2e8f0', padding: '9px 12px', borderRadius: 7,
              fontSize: 13, cursor: 'pointer',
            }}
          >
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>
            ))}
          </select>

          {/* Contact info */}
          <div style={DIVIDER} />
          <div style={SECTION_LABEL}>Contact Info</div>
          <Field label="Industry" value={local.industry} />
          <Field label="Location" value={local.location} />
          <Field label="Email"    value={local.email} href={local.email ? `mailto:${local.email}` : null} />

          {/* Active Message */}
          <div style={DIVIDER} />
          <div style={SECTION_LABEL}>Message</div>
          <div style={{ position: 'relative' }}>
            <textarea
              value={local.active_message || ''}
              onChange={e => setLocal(l => ({ ...l, active_message: e.target.value }))}
              onBlur={e => save({ active_message: e.target.value })}
              rows={5}
              style={{
                width: '100%', background: '#0e0e18',
                border: `1px solid ${charOver ? '#ef4444' : '#1e1e2e'}`,
                color: '#e2e8f0', padding: '10px 12px',
                borderRadius: 7, fontSize: 13, lineHeight: 1.6, resize: 'vertical',
              }}
              placeholder="Write your LinkedIn message here..."
            />
            <div style={{
              position: 'absolute', bottom: 8, right: 10,
              fontSize: 10.5, color: charOver ? '#ef4444' : '#4b5563',
              pointerEvents: 'none',
            }}>
              {charCount} / 300
            </div>
          </div>
          <button
            onClick={async () => {
              await copyToClipboard(local.active_message)
              addToast('📋 Copied to clipboard', 'success')
            }}
            style={{
              marginTop: 8, background: 'transparent', border: '1px solid #1e1e2e',
              color: '#94a3b8', padding: '6px 14px', borderRadius: 6,
              fontSize: 12, cursor: 'pointer',
            }}
          >
            Copy to Clipboard
          </button>

          {/* Notes */}
          <div style={DIVIDER} />
          <div style={SECTION_LABEL}>Notes</div>
          <textarea
            defaultValue={local.notes || ''}
            onBlur={e => save({ notes: e.target.value })}
            rows={3}
            style={{
              width: '100%', background: '#0e0e18', border: '1px solid #1e1e2e',
              color: '#e2e8f0', padding: '10px 12px', borderRadius: 7,
              fontSize: 13, lineHeight: 1.6, resize: 'vertical',
            }}
            placeholder="Add notes about this contact..."
          />

          {/* Message Log */}
          {local.message_log?.length > 0 && (
            <>
              <div style={DIVIDER} />
              <div style={SECTION_LABEL}>Message Log</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[...local.message_log].reverse().map((entry, i) => (
                  <div key={i} style={{ background: '#0e0e18', border: '1px solid #1e1e2e', borderRadius: 7, padding: '10px 12px' }}>
                    <div style={{ fontSize: 10, color: '#1e2a3a', marginBottom: 5 }}>
                      {new Date(entry.sent_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    </div>
                    <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.5 }}>{entry.message}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div style={{ height: 80 }} />
        </div>

        {/* Sticky footer */}
        <div style={{
          padding: '14px 20px',
          borderTop: '1px solid #1e1e2e',
          display: 'flex',
          gap: 10,
          flexShrink: 0,
          background: '#0a0a10',
        }}>
          <button
            onClick={() => { onUpdate(local); addToast('Saved', 'success') }}
            style={{
              flex: 1, background: '#0e0e18', border: '1px solid #2a2a3e',
              color: '#e2e8f0', padding: '10px', borderRadius: 7,
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}
          >
            Save Changes
          </button>
          <button
            onClick={handleMarkSent}
            style={{
              flex: 1, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.35)',
              color: '#10b981', padding: '10px', borderRadius: 7,
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}
          >
            ✓ Mark as Sent
          </button>
        </div>
      </div>
    </>
  )
}
