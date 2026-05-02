import { useRef, useState } from 'react'
import { parseCSV } from '../utils/csvParser.js'

export default function DropZone({ onUpload }) {
  const [dragging, setDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const inputRef = useRef()

  async function handle(file) {
    if (!file || !file.name.endsWith('.csv')) {
      return
    }
    setLoading(true)
    try {
      const contacts = await parseCSV(file)
      onUpload(contacts, file.name)
    } catch (e) {
      alert('Could not parse CSV: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 40,
    }}>
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files[0]) }}
        onClick={() => !loading && inputRef.current.click()}
        style={{
          border: `2px dashed ${dragging ? '#3b82f6' : '#1e1e2e'}`,
          borderRadius: 16,
          padding: '64px 80px',
          textAlign: 'center',
          cursor: loading ? 'default' : 'pointer',
          maxWidth: 560,
          width: '100%',
          background: dragging ? 'rgba(59,130,246,0.04)' : '#0a0a10',
          transition: 'all 0.2s ease',
          animation: dragging ? 'none' : 'pulseBorder 3s ease-in-out infinite',
          boxShadow: dragging ? '0 0 30px rgba(59,130,246,0.1)' : 'none',
        }}
      >
        <div style={{ fontSize: 48, marginBottom: 20, opacity: loading ? 0.4 : 1 }}>
          {loading ? '' : '📥'}
          {loading && <span className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />}
        </div>
        <div style={{
          fontFamily: 'Syne, sans-serif',
          fontSize: 22,
          fontWeight: 800,
          color: '#e2e8f0',
          marginBottom: 10,
        }}>
          {loading ? 'Parsing contacts...' : 'Drop your LinkedIn export here'}
        </div>
        <div style={{ fontSize: 13, color: '#4b5563', marginBottom: 28, lineHeight: 1.6 }}>
          Seamless.AI · Apollo · LinkedIn Sales Nav — all formats work
          <br />
          <span style={{ color: '#1e2a3a' }}>.csv files only</span>
        </div>
        {!loading && (
          <button
            onClick={e => { e.stopPropagation(); inputRef.current.click() }}
            style={{
              background: 'transparent',
              border: '1px solid #2a2a3e',
              color: '#94a3b8',
              padding: '9px 24px',
              borderRadius: 7,
              fontSize: 13,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.target.style.borderColor = '#3b82f6'; e.target.style.color = '#3b82f6' }}
            onMouseLeave={e => { e.target.style.borderColor = '#2a2a3e'; e.target.style.color = '#94a3b8' }}
          >
            Browse files
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          style={{ display: 'none' }}
          onChange={e => handle(e.target.files[0])}
        />
      </div>
    </div>
  )
}
