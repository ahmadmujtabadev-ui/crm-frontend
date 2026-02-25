import { useState, useEffect, useCallback } from 'react'
import { Plus, FileText, Download, Eye, Trash2, X } from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Modal, Badge, Pagination, Loading, EmptyState, ConfirmModal } from '../components/ui'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import { fmtCurrency, fmtDate, fmtDateInput, INVOICE_STATUSES } from '../services/utils'

const EMPTY_ITEM = { description: '', quantity: 1, unit_price: '' }
const EMPTY_FORM = { client: '', issue_date: new Date().toISOString().split('T')[0], due_date: '', status: 'Draft', tax_rate: 13, notes: '', items: [{ ...EMPTY_ITEM }] }

export default function Invoices() {
  const toast = useToast()
  const { org } = useAuth()
  const cur = org?.currency || 'CAD'

  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [clients, setClients] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState({ total: 0, pages: 1 })
  const [modal, setModal] = useState(null) // null | 'create' | 'view' | 'status'
  const [form, setForm] = useState(EMPTY_FORM)
  const [selected, setSelected] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 10 }
      if (statusFilter) params.status = statusFilter
      if (startDate) params.startDate = startDate
      if (endDate) params.endDate = endDate
      const res = await api.getInvoices(params)
      setInvoices(res.data)
      setMeta({ total: res.total, pages: res.pages })
    } catch (err) { toast(err.message, 'error') }
    finally { setLoading(false) }
  }, [page, statusFilter, startDate, endDate])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    api.getClients({ limit: 200 }).then(r => setClients(r.data || [])).catch(() => {})
  }, [])

  /* Items helpers */
  const setItem = (i, key, val) => setForm(p => {
    const items = [...p.items]
    items[i] = { ...items[i], [key]: val }
    return { ...p, items }
  })
  const addItem = () => setForm(p => ({ ...p, items: [...p.items, { ...EMPTY_ITEM }] }))
  const removeItem = (i) => setForm(p => ({ ...p, items: p.items.filter((_, idx) => idx !== i) }))

  const calcTotals = () => {
    const subtotal = form.items.reduce((s, it) => s + (parseFloat(it.quantity) || 0) * (parseFloat(it.unit_price) || 0), 0)
    const tax = subtotal * (parseFloat(form.tax_rate) || 0) / 100
    return { subtotal, tax, total: subtotal + tax }
  }

  const handleCreate = async () => {
    if (!form.client) return toast('Please select a client', 'warning')
    if (!form.items.length || !form.items[0].description) return toast('Add at least one item', 'warning')
    setSaving(true)
    try {
      await api.createInvoice({ ...form, items: form.items.map(it => ({ ...it, quantity: Number(it.quantity), unit_price: Number(it.unit_price) })) })
      toast('Invoice created!', 'success')
      setModal(null)
      setForm(EMPTY_FORM)
      load()
    } catch (err) { toast(err.message, 'error') }
    finally { setSaving(false) }
  }

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.updateInvoiceStatus(id, newStatus)
      toast('Status updated!', 'success')
      setModal(null)
      load()
    } catch (err) { toast(err.message, 'error') }
  }

  const handleDelete = async (id) => {
    try { await api.deleteInvoice(id); toast('Invoice deleted', 'success'); load() }
    catch (err) { toast(err.message, 'error') }
    setConfirm(null)
  }

  const openView = async (inv) => {
    try { const r = await api.getInvoice(inv._id); setSelected(r.data); setModal('view') }
    catch (err) { toast(err.message, 'error') }
  }

  const { subtotal, tax, total } = calcTotals()

  return (
    <AppLayout title="Invoices">
      <div className="page-hdr">
        <div>
          <h1>Invoices & Sales</h1>
          <p>Track all transactions and generate professional PDFs</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setForm(EMPTY_FORM); setModal('create') }}>
          <Plus size={16} /> New Invoice
        </button>
      </div>

      <div className="card">
        {/* Filters */}
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <select className="filter-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
            <option value="">All Status</option>
            {INVOICE_STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
          <input type="date" className="filter-select" value={startDate} onChange={e => { setStartDate(e.target.value); setPage(1) }} />
          <input type="date" className="filter-select" value={endDate} onChange={e => { setEndDate(e.target.value); setPage(1) }} />
          {(statusFilter || startDate || endDate) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setStatusFilter(''); setStartDate(''); setEndDate(''); setPage(1) }}>Clear</button>
          )}
        </div>

        {loading ? <Loading /> : invoices.length === 0 ? (
          <EmptyState icon={<FileText size={26} />} title="No invoices found" desc="Create your first invoice to track sales" />
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr><th>Invoice #</th><th>Client</th><th>Issue Date</th><th>Due Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {invoices.map(inv => (
                  <tr key={inv._id}>
                    <td><span className="td-mono">{inv.invoice_number}</span></td>
                    <td>
                      <div className="td-bold">{inv.client?.companyName || '—'}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)' }}>{inv.client?.email}</div>
                    </td>
                    <td style={{ color: 'var(--gray-500)' }}>{fmtDate(inv.issue_date)}</td>
                    <td style={{ color: 'var(--gray-500)' }}>{fmtDate(inv.due_date)}</td>
                    <td><strong style={{ color: 'var(--blue-700)', fontFamily: 'var(--font-display)' }}>{fmtCurrency(inv.total_amount, cur)}</strong></td>
                    <td><Badge status={inv.status} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button className="btn btn-secondary btn-sm btn-icon" title="View" onClick={() => openView(inv)}><Eye size={13} /></button>
                        <a className="btn btn-secondary btn-sm btn-icon" href={`http://localhost:5000/api/v1/invoices/${inv._id}/download`} target="_blank" rel="noreferrer" title="Download PDF">
                          <Download size={13} />
                        </a>
                        <button className="btn btn-ghost btn-sm" style={{ fontSize: '0.72rem' }}
                          onClick={() => { setSelected(inv); setModal('status') }}>
                          Status
                        </button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setConfirm(inv)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} pages={meta.pages} total={meta.total} limit={10} onPage={setPage} />
      </div>

      {/* CREATE MODAL */}
      {modal === 'create' && (
        <Modal title="Create New Invoice" onClose={() => setModal(null)} size="modal-xl"
          footer={<>
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Creating…</> : 'Create Invoice'}
            </button>
          </>}
        >
          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            <div className="form-group" style={{ gridColumn: 'span 1' }}>
              <label className="form-label">Client *</label>
              <select className="form-control" value={form.client} onChange={e => setForm(p => ({ ...p, client: e.target.value }))}>
                <option value="">Select client…</option>
                {clients.map(c => <option key={c._id} value={c._id}>{c.companyName}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))}>
                {INVOICE_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tax Rate (%)</label>
              <input className="form-control" type="number" min="0" max="100" value={form.tax_rate} onChange={e => setForm(p => ({ ...p, tax_rate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Issue Date</label>
              <input className="form-control" type="date" value={form.issue_date} onChange={e => setForm(p => ({ ...p, issue_date: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input className="form-control" type="date" value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} />
            </div>
          </div>

          <div className="divider" />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div className="card-title">Line Items</div>
            <button className="btn btn-secondary btn-sm" onClick={addItem}><Plus size={13} /> Add Item</button>
          </div>

          <div style={{ background: 'var(--gray-50)', borderRadius: 10, padding: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 130px 36px', gap: 8, padding: '0 4px 8px', fontSize: '0.68rem', fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <span>Description</span><span>Qty</span><span>Unit Price</span><span></span>
            </div>
            {form.items.map((item, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 130px 36px', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                <input className="form-control" placeholder="Service/product description" value={item.description} onChange={e => setItem(i, 'description', e.target.value)} />
                <input className="form-control" type="number" min="1" placeholder="1" value={item.quantity} onChange={e => setItem(i, 'quantity', e.target.value)} />
                <input className="form-control" type="number" min="0" placeholder="0.00" value={item.unit_price} onChange={e => setItem(i, 'unit_price', e.target.value)} />
                <button className="btn btn-ghost btn-icon" style={{ color: 'var(--red)', padding: 6 }} onClick={() => removeItem(i)} disabled={form.items.length === 1}><X size={14} /></button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <div className="summary-box" style={{ minWidth: 260 }}>
              <div className="summary-row"><span>Subtotal</span><span>{fmtCurrency(subtotal, cur)}</span></div>
              <div className="summary-row"><span>Tax ({form.tax_rate}%)</span><span>{fmtCurrency(tax, cur)}</span></div>
              <div className="summary-row total"><span>Grand Total</span><span>{fmtCurrency(total, cur)}</span></div>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 14 }}>
            <label className="form-label">Notes</label>
            <textarea className="form-control" rows={2} placeholder="Payment terms, thank you message…" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} />
          </div>
        </Modal>
      )}

      {/* STATUS MODAL */}
      {modal === 'status' && selected && (
        <Modal title={`Update Status — ${selected.invoice_number}`} onClose={() => setModal(null)} size="">
          <p style={{ color: 'var(--gray-500)', fontSize: '0.85rem', marginBottom: 18 }}>
            Current: <Badge status={selected.status} />
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {INVOICE_STATUSES.map(s => (
              <button key={s} className={`btn ${s === selected.status ? 'btn-primary' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start' }}
                onClick={() => handleStatusUpdate(selected._id, s)}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: { Draft:'#94a3b8', Sent:'#3b82f6', Paid:'#10b981', Partial:'#f59e0b', Overdue:'#ef4444' }[s] }} />
                {s}
              </button>
            ))}
          </div>
        </Modal>
      )}

      {/* VIEW MODAL */}
      {modal === 'view' && selected && (
        <Modal title={`Invoice ${selected.invoice_number}`} onClose={() => setModal(null)} size="modal-lg"
          footer={<>
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Close</button>
            <a className="btn btn-primary" href={`http://localhost:5000/api/v1/invoices/${selected._id}/download`} target="_blank" rel="noreferrer">
              <Download size={14} /> Download PDF
            </a>
          </>}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--gray-900)' }}>{selected.client?.companyName}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--gray-400)' }}>{selected.client?.contactPerson}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--blue-600)' }}>{selected.client?.email}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Badge status={selected.status} />
              <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)', marginTop: 6 }}>Issued: {fmtDate(selected.issue_date)}</div>
              {selected.due_date && <div style={{ fontSize: '0.78rem', color: 'var(--gray-400)' }}>Due: {fmtDate(selected.due_date)}</div>}
            </div>
          </div>
          <table style={{ marginBottom: 16 }}>
            <thead>
              <tr><th>Description</th><th>Qty</th><th>Unit Price</th><th style={{ textAlign: 'right' }}>Total</th></tr>
            </thead>
            <tbody>
              {selected.items?.map((it, i) => (
                <tr key={i}>
                  <td>{it.description}</td>
                  <td>{it.quantity}</td>
                  <td>{fmtCurrency(it.unit_price, cur)}</td>
                  <td style={{ textAlign: 'right' }}><strong>{fmtCurrency(it.line_total, cur)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div className="summary-box" style={{ minWidth: 260 }}>
              <div className="summary-row"><span>Subtotal</span><span>{fmtCurrency(selected.subtotal, cur)}</span></div>
              <div className="summary-row"><span>Tax ({selected.tax_rate}%)</span><span>{fmtCurrency(selected.tax_amount, cur)}</span></div>
              <div className="summary-row total"><span>Grand Total</span><span>{fmtCurrency(selected.total_amount, cur)}</span></div>
            </div>
          </div>
          {selected.notes && <p style={{ marginTop: 14, fontSize: '0.83rem', color: 'var(--gray-500)', fontStyle: 'italic' }}>{selected.notes}</p>}
        </Modal>
      )}

      {/* Confirm Delete */}
      {confirm && (
        <ConfirmModal
          title="Delete Invoice"
          message={`Invoice "${confirm.invoice_number}" will be soft-deleted and kept for audit purposes.`}
          onConfirm={() => handleDelete(confirm._id)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </AppLayout>
  )
}
