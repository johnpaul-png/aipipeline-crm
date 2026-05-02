import { useEffect } from 'react'

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const t = setTimeout(() => onRemove(toast.id), 4000)
    return () => clearTimeout(t)
  }, [toast.id, onRemove])

  const borderColor = toast.type === 'success' ? '#10b981' : toast.type === 'error' ? '#ef4444' : '#3b82f6'

  return (
    <div
      onClick={() => onRemove(toast.id)}
      style={{
        background: '#0e0e18',
        border: `1px solid ${borderColor}`,
        borderRadius: 8,
        padding: '12px 16px',
        maxWidth: 380,
        fontSize: 13,
        color: '#e2e8f0',
        cursor: 'pointer',
        animation: 'slideInRight 0.2s ease',
        lineHeight: 1.5,
        boxShadow: `0 4px 20px rgba(0,0,0,0.4), 0 0 0 1px ${borderColor}22`,
      }}
    >
      {toast.message}
    </div>
  )
}

export default function Toast({ toasts, onRemove }) {
  if (!toasts.length) return null
  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      alignItems: 'flex-end',
    }}>
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  )
}
