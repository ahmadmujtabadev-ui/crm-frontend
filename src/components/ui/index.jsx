import { X, ChevronLeft, ChevronRight } from 'lucide-react'

/* ── MODAL ── */
export function Modal({ title, onClose, children, footer, size = '' }) {
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${size}`}>
        <div className="modal-hdr">
          <h3>{title}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  )
}

/* ── BADGE ── */
export function Badge({ status }) {
  const map = {
    Draft: 'badge-gray', Sent: 'badge-blue', Paid: 'badge-green',
    Partial: 'badge-yellow', Overdue: 'badge-red',
    active: 'badge-green', inactive: 'badge-gray',
  }
  return (
    <span className={`badge ${map[status] || 'badge-gray'}`}>
      <span className="badge-dot" />
      {status}
    </span>
  )
}

/* ── PAGINATION ── */
export function Pagination({ page, pages, total, limit, onPage }) {
  const start = (page - 1) * limit + 1
  const end = Math.min(page * limit, total)
  const visible = Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1)
  return (
    <div className="pagination">
      <div className="pag-info">Showing {total ? start : 0}–{end} of {total}</div>
      <div className="pag-btns">
        <button className="pag-btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft size={14} />
        </button>
        {visible.map(n => (
          <button key={n} className={`pag-btn ${page === n ? 'active' : ''}`} onClick={() => onPage(n)}>{n}</button>
        ))}
        <button className="pag-btn" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}

/* ── LOADING ── */
export function Loading() {
  return (
    <div className="loading-center">
      <div className="spinner spinner-blue" />
    </div>
  )
}

/* ── EMPTY STATE ── */
export function EmptyState({ icon, title, desc }) {
  return (
    <div className="empty-state">
      <div className="empty-ico">{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  )
}

/* ── STAT CARD ── */
export function StatCard({ label, value, sub, subType = 'neutral', icon, accent }) {
  return (
    <div className="stat-card" style={{ '--accent': accent }}>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {sub && <div className={`stat-sub ${subType}`}>{sub}</div>}
      </div>
      {icon && <div className="stat-ico">{icon}</div>}
    </div>
  )
}

/* ── CONFIRM DIALOG ── */
export function ConfirmModal({ title, message, onConfirm, onCancel, danger = true }) {
  return (
    <div className="overlay" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="modal" style={{ maxWidth: 400 }}>
        <div className="modal-hdr">
          <h3>{title}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onCancel}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--gray-600)', fontSize: '0.9rem' }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>Confirm</button>
        </div>
      </div>
    </div>
  )
}
