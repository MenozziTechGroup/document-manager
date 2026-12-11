import { useState, useEffect } from 'react'
import { CATEGORY_MAP } from '../data/categories'

const label = (d) => `${d.docId ? `${d.docId} · ` : ''}${d.title}${d.version ? ` v${d.version}` : ''}`

// Step 1: pick the OLD document that the current one replaces.
// Step 2: confirm, with both sides named, before anything changes. Swap fixes a
// pick made the wrong way round.
export default function SupersedeModal({ doc, docs, registry = null, onConfirm, onClose }) {
  const [query, setQuery] = useState('')
  const [pair, setPair] = useState(null) // { oldDoc, newDoc }

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const candidates = docs
    .filter((d) => d.id !== doc.id && d.status !== 'archived')
    .filter((d) => !query || `${d.title} ${d.docId}`.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 60)

  const retires = pair && registry && pair.oldDoc.docId && pair.newDoc.docId && pair.oldDoc.docId !== pair.newDoc.docId

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.4)' }}>
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: '#e5e7eb' }}>
          <div className="min-w-0">
            <h2 className="font-semibold text-base">{pair ? 'Check before archiving' : 'Which older document does this replace?'}</h2>
            <div className="text-xs mt-0.5 truncate max-w-xs" style={{ color: '#6b7280' }}>
              New: {label(pair ? pair.newDoc : doc)}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">×</button>
        </div>

        {!pair ? (
          <>
            <div className="px-5 pt-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
                placeholder="Find the old document…"
                className="w-full text-sm"
                style={{ border: '1px solid #d1d5db', borderRadius: 6, padding: '6px 10px', outline: 'none' }}
              />
              <p className="text-xs mt-2" style={{ color: '#9ca3af' }}>
                Pick the <strong>old</strong> document. You'll see both before anything changes.
              </p>
            </div>
            <div className="px-3 py-2 overflow-y-auto flex-1">
              {candidates.length === 0 ? (
                <div className="text-sm text-center py-6" style={{ color: '#9ca3af' }}>No matching documents.</div>
              ) : candidates.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setPair({ oldDoc: d, newDoc: doc })}
                  className="w-full flex items-center gap-2 px-2 py-2 rounded text-left hover:bg-gray-50"
                >
                  {CATEGORY_MAP[d.category]?.code && (
                    <span className="text-xs px-1.5 py-0.5 rounded font-bold flex-shrink-0" style={{ background: '#eaeff4', color: '#0e2841' }}>{CATEGORY_MAP[d.category].code}</span>
                  )}
                  <span className="text-sm truncate flex-1" style={{ color: '#1f2937' }}>{d.docId ? `${d.docId} · ` : ''}{d.title}</span>
                  {d.version && <span className="text-xs flex-shrink-0" style={{ color: '#9ca3af' }}>v{d.version}</span>}
                </button>
              ))}
            </div>
            <div className="flex justify-end px-5 py-3 border-t" style={{ borderColor: '#e5e7eb' }}>
              <button onClick={onClose} className="text-sm px-4 py-2 rounded border" style={{ borderColor: '#d1d5db', color: '#6b7280' }}>Cancel</button>
            </div>
          </>
        ) : (
          <>
            <div className="px-5 py-4 space-y-3">
              <div className="rounded-lg p-3" style={{ background: '#fcf2f1', border: '1px solid #f3c9c5' }}>
                <div className="text-xs font-bold tracking-wide" style={{ color: '#b91c1c' }}>WILL BE ARCHIVED (OLD)</div>
                <div className="text-sm mt-1" style={{ color: '#1f2937' }}>{label(pair.oldDoc)}</div>
                {retires && (
                  <div className="text-xs mt-1" style={{ color: '#6b7280' }}>
                    {pair.oldDoc.docId} is retired in the registry for good.
                  </div>
                )}
              </div>
              <div className="rounded-lg p-3" style={{ background: '#eef6f0', border: '1px solid #c5e3cd' }}>
                <div className="text-xs font-bold tracking-wide" style={{ color: '#15803d' }}>REPLACED BY (CURRENT)</div>
                <div className="text-sm mt-1" style={{ color: '#1f2937' }}>{label(pair.newDoc)}</div>
                <div className="text-xs mt-1" style={{ color: '#6b7280' }}>Stays as it is.</div>
              </div>
              <p className="text-xs" style={{ color: '#9ca3af' }}>Files aren't touched. Wrong way round? Swap them.</p>
            </div>
            <div className="flex items-center gap-2 px-5 py-3 border-t" style={{ borderColor: '#e5e7eb' }}>
              <button onClick={() => setPair(null)} className="text-sm px-3 py-2 rounded border" style={{ borderColor: '#d1d5db', color: '#6b7280' }}>Back</button>
              <button onClick={() => setPair({ oldDoc: pair.newDoc, newDoc: pair.oldDoc })} className="text-sm px-3 py-2 rounded border" style={{ borderColor: '#d1d5db', color: '#0e2841' }}>⇅ Swap</button>
              <div className="flex-1" />
              <button
                onClick={() => onConfirm(pair.oldDoc, pair.newDoc)}
                className="text-sm px-4 py-2 rounded text-white font-semibold"
                style={{ background: '#e1251b' }}
              >
                Archive {pair.oldDoc.docId || 'old version'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
