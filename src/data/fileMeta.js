// Reading document-control metadata (Doc ID, version, effective date, status)
// out of the files themselves. DocBuilder stamps .docx files with custom
// properties (DocID, DocVersion, DocStatus) and a cover table; scripts carry a
// "# Version:" / "# Updated:" header block. Filed documents are generated from
// source, so for these four fields the FILE is the record and DocCenter mirrors it.
//
// Pure functions only — the Tauri calls that fetch props/text live in repo.js.

const DOC_ID_RE = /^[A-Z]{2,4}-[A-Z0-9]{2,5}-\d{3}$/
const VERSION_RE = /^\d+(\.\d+)*$/

/** Doc ID at the start of a filename, e.g. "SOP-DNS-001_DNSFilter.docx" → "SOP-DNS-001". */
export function docIdFromFileName(fileName) {
  const m = (fileName ?? '').match(/^([A-Z]{2,4}-[A-Z0-9]{2,5}-\d{3})(?=[_.\s-]|$)/)
  return m ? m[1] : ''
}

/** Version suffix in a filename, e.g. "..._v1.2.docx" → "1.2". */
function versionFromFileName(fileName) {
  const m = (fileName ?? '').replace(/\.[^.]+$/, '').match(/[_\s-]v(\d+(?:\.\d+)*)$/i)
  return m ? m[1] : ''
}

const COVER_LABELS = ['Document ID', 'Version', 'Effective Date', 'Author', 'Category', 'Subcategory', 'Applies To', 'Platform']

/**
 * Reads label/value pairs from a DocBuilder cover table in extracted text.
 * In .docx text each cell is its own line ("Version" then "1.1.0"); PDF text
 * may put both on one line ("Version 1.1.0"). Only the top of the document is
 * searched so headings further down ("Version History") can't match.
 */
export function parseCoverText(text) {
  const lines = (text ?? '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 60)
  const isLabel = (l) => COVER_LABELS.some((lab) => l.toLowerCase() === lab.toLowerCase())
  const find = (label) => {
    const lower = label.toLowerCase()
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i]
      if (l.toLowerCase() === lower) {
        const next = lines[i + 1]
        return next && !isLabel(next) ? next : ''
      }
      // "Version 1.1.0" (PDF text) or "Doc ID: SOP-NET-001" (hand-built covers)
      if (l.toLowerCase().startsWith(lower + ' ') || l.toLowerCase().startsWith(lower + ':')) {
        return l.slice(label.length).replace(/^:/, '').trim()
      }
    }
    return ''
  }
  const docId = find('Document ID') || find('Doc ID')
  const version = find('Version')
  return {
    docId: DOC_ID_RE.test(docId) ? docId : '',
    version: VERSION_RE.test(version) ? version : '',
    effectiveDate: find('Effective Date'),
  }
}

/**
 * Reads the header block at the top of a script: "# Version:", "# Updated:",
 * and the optional "# Changes:", "# Description:", "# Tags:", "# Review By:",
 * "# Source:" lines.
 */
export function parseScriptHeader(text) {
  const head = (text ?? '').split(/\r?\n/).slice(0, 40).join('\n')
  const field = (name) => {
    const m = head.match(new RegExp(`^\\s*(?:#|//|::|REM)\\s*${name}:\\s*(.+?)\\s*$`, 'im'))
    return m ? m[1] : ''
  }
  const version = field('Version')
  return {
    docId: docIdFromFileName(field('Script')),
    version: VERSION_RE.test(version) ? version : '',
    effectiveDate: field('Updated'),
    // "v1.2.0 — Adds X" → "Adds X"
    changeNote: field('Changes').replace(/^v?\d+(\.\d+)*\s*[—–:-]+\s*/, ''),
    summary: field('Description'),
    tags: field('Tags'),
    reviewBy: field('Review\\s*By'),
    source: field('Source'),
  }
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

/** "Hornet Security; M365, Keeper" → ['Hornet Security', 'M365', 'Keeper'] (deduped, case-insensitive). */
export function parseTags(value) {
  const seen = new Set()
  const out = []
  for (const raw of String(value ?? '').split(/[;,]/)) {
    const t = raw.trim()
    if (t && !seen.has(t.toLowerCase())) { seen.add(t.toLowerCase()); out.push(t) }
  }
  return out
}

/** Only web links are kept as a source: the field opens in the browser. */
function cleanUrl(value) {
  const s = String(value ?? '').trim()
  return /^https?:\/\/\S+$/i.test(s) ? s : ''
}

/** Maps a file's DocStatus onto DocCenter's library status. */
export function statusFromFile(docStatus) {
  const s = (docStatus ?? '').trim().toLowerCase()
  if (!s) return ''
  if (s === 'approved') return 'active'
  return 'draft' // Draft, Pending approval, In review, …
}

/**
 * Combines everything a file says about itself into one record. Each field
 * takes the most authoritative source available: document properties, then
 * the cover table / script header, then the filename.
 *   props: { props: {DocID, DocVersion, DocStatus, DocSummary, DocTags, DocReviewBy, DocSource, EffectiveDate?},
 *            title, description } from read_docx_props (or null)
 *   text:  extracted document text or script source (or '')
 * The descriptive fields (§9.3): Comments → changeNote, DocSummary → summary,
 * DocTags → tags, DocReviewBy → reviewBy, DocSource → source.
 */
export function buildFileMeta({ fileName, props, text, script }) {
  const p = props?.props ?? {}
  const body = script ? parseScriptHeader(text) : parseCoverText(text)
  const propId = (p.DocID ?? '').trim()
  const propVersion = (p.DocVersion ?? '').trim()
  const reviewBy = ((p.DocReviewBy ?? '').trim() || body.reviewBy || '').trim()
  return {
    docId: (DOC_ID_RE.test(propId) ? propId : '') || body.docId || docIdFromFileName(fileName),
    version: (VERSION_RE.test(propVersion) ? propVersion : '') || body.version || versionFromFileName(fileName),
    effectiveDate: (p.EffectiveDate ?? '').trim() || body.effectiveDate,
    status: statusFromFile(p.DocStatus),
    changeNote: (props?.description ?? '').trim() || body.changeNote || '',
    summary: (p.DocSummary ?? '').trim() || body.summary || '',
    tags: parseTags(p.DocTags || body.tags),
    reviewBy: DATE_RE.test(reviewBy) ? reviewBy : '',
    source: cleanUrl(p.DocSource || body.source),
  }
}

/** Compares dotted versions numerically: -1, 0 or 1. */
export function compareVersions(a, b) {
  const pa = String(a ?? '').split('.').map((n) => parseInt(n, 10) || 0)
  const pb = String(b ?? '').split('.').map((n) => parseInt(n, 10) || 0)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (d) return d < 0 ? -1 : 1
  }
  return 0
}

/**
 * Which of a document's fields should change to match its file. Returns an
 * object of changed fields (possibly empty). Rules:
 *  - a field changes only when the file actually provides a value;
 *  - a file whose version is OLDER than the library's changes nothing — that's
 *    a machine whose SharePoint copy hasn't synced yet, not a rollback;
 *  - an Archived document stays archived (superseding is a library decision);
 *  - a BLANK domain is filled from the Doc ID (SOP-MDM-003 → MDM); a domain
 *    someone set by hand is never overwritten.
 * The descriptive fields (description, version notes, review date, source link)
 * fill a BLANK field, and replace it when the file's version is NEWER than the
 * library's (a new version brings its own summary, change note and review date).
 * Otherwise what someone typed in DocCenter is kept. Tags are only ever added,
 * never removed, and take the spelling of a tag DocCenter already has
 * (knownTags), so "m365" in a file joins the existing "M365".
 */
export function fileMetaChanges(doc, meta, knownTags = []) {
  if (!meta) return {}
  if (meta.version && doc.version && VERSION_RE.test(doc.version) && compareVersions(meta.version, doc.version) < 0) {
    return {}
  }
  const changes = {}
  if (meta.docId && meta.docId !== doc.docId) changes.docId = meta.docId
  if (meta.version && meta.version !== doc.version) changes.version = meta.version
  if (meta.effectiveDate && meta.effectiveDate !== doc.effectiveDate) changes.effectiveDate = meta.effectiveDate
  if (meta.status && doc.status !== 'archived' && meta.status !== doc.status) changes.status = meta.status
  const domain = (changes.docId ?? doc.docId ?? '').split('-')[1]
  if (!doc.domain && domain && /^[A-Z]{2,4}-[A-Z0-9]{2,5}-\d{3}$/.test(changes.docId ?? doc.docId)) changes.domain = domain

  const newer = !!(meta.version && doc.version && compareVersions(meta.version, doc.version) > 0)
  const fill = (field, value) => {
    if (value && value !== (doc[field] ?? '') && (!doc[field] || newer)) changes[field] = value
  }
  fill('description', meta.summary)
  fill('versionNotes', meta.changeNote)
  fill('reviewBy', meta.reviewBy)
  fill('sourceUrl', meta.source)

  if (meta.tags?.length) {
    const current = doc.tags ?? []
    const have = new Set(current.map((t) => t.toLowerCase()))
    const spelling = new Map([...knownTags, ...current].map((t) => [t.toLowerCase(), t]))
    const add = []
    for (const t of meta.tags) {
      const key = t.toLowerCase()
      if (have.has(key)) continue
      have.add(key)
      add.push(spelling.get(key) ?? t)
    }
    if (add.length) changes.tags = [...current, ...add]
  }
  return changes
}

/** One-line description of applied changes, for the audit log. */
export function describeChanges(doc, changes) {
  const label = {
    docId: 'Doc ID', version: 'version', effectiveDate: 'effective date', status: 'status', domain: 'domain',
    description: 'description', versionNotes: 'version notes', reviewBy: 'review date', sourceUrl: 'source link',
  }
  const short = (v) => (String(v).length > 60 ? `${String(v).slice(0, 57)}…` : v)
  return Object.entries(changes)
    .map(([k, v]) => {
      if (k === 'tags') {
        const before = new Set((doc.tags ?? []).map((t) => t.toLowerCase()))
        return `tags + ${v.filter((t) => !before.has(t.toLowerCase())).join(', ')}`
      }
      if (k === 'description' || k === 'versionNotes') return `${label[k]} set`
      return `${label[k]} ${short(doc[k] || '(blank)')} → ${short(v)}`
    })
    .join('; ')
}

/**
 * What a document still needs before its details count as filled in: the
 * fields the New Documents banner tracks. Source link is optional (not every
 * document has a chat behind it), so it isn't listed.
 */
export function missingDetails(doc) {
  const missing = []
  if (!(doc.description ?? '').trim()) missing.push('Description')
  if (!(doc.versionNotes ?? '').trim()) missing.push('Version notes')
  if (!doc.reviewBy) missing.push('Review date')
  if (!(doc.tags ?? []).length) missing.push('Tags')
  return missing
}

/** True when the filename's Doc ID disagrees with the document's Doc ID. */
export function fileNameIdMismatch(doc) {
  const fromName = docIdFromFileName(doc.fileName)
  return !!(fromName && doc.docId && fromName !== doc.docId)
}
