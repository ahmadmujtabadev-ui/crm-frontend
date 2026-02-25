import { useState, useEffect, useCallback } from 'react'
import { Plus, DollarSign, Edit2, Trash2, Upload, Receipt } from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Modal, Pagination, Loading, EmptyState, ConfirmModal } from '../components/ui'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import { fmtCurrency, fmtDate, fmtDateInput, EXPENSE_CATEGORIES } from '../services/utils'

const EMPTY_FORM = { category: 'Software', amount: '', expense_date: new Date().toISOString().split('T')[0], description: '' }

const CAT_COLORS = {
  Rent: '#3b82f6', Payroll: '#8b5cf6', Supplies: '#f59e0b',
  Software: '#06b6d4', Marketing: '#ec4899', Travel: '#10b981',
  Utilities: '#f97316', Other: '#94a3b8'
}

export default function Expenses() {
  const toast = useToast()
  const { org } = useAuth()
  const cur = org?.currency || 'CAD'

  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [category, setCategory] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState({ total: 0, pages: 1, monthlyTotal: 0 })
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)
  const [file, setFile] = useState(null)
  const [confirm, setConfirm] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 10 }
      if (category) params.category = category
      if (startDate) params.startDate = startDate
      if (endDate) params.endDate = endDate
      const res = await api.getExpenses(params)
      setExpenses(res.data)
      setMeta({ total: res.total, pages: res.pages, monthlyTotal: res.monthlyTotal || 0 })
    } catch (err) { toast(err.message, 'error') }
    finally { setLoading(false) }
  }, [page, category, startDate, endDate])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setForm(EMPTY_FORM); setEditId(null); setFile(null); setModal('form') }
  const openEdit = (exp) => {
    setForm({ category: exp.category, amount: exp.amount, expense_date: fmtDateInput(exp.expense_date), description: exp.description || '' })
    setEditId(exp._id); setFile(null); setModal('form')
  }

  const handleSave = async () => {
    if (!form.amount || !form.category) return toast('Category and amount are required', 'warning')
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (file) fd.append('receipt', file)
      if (editId) { await api.updateExpense(editId, fd); toast('Expense updated!', 'success') }
      else { await api.createExpense(fd); toast('Expense recorded!', 'success') }
      setModal(null)
      load()
    } catch (err) { toast(err.message, 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    try { await api.deleteExpense(id); toast('Expense deleted', 'success'); load() }
    catch (err) { toast(err.message, 'error') }
    setConfirm(null)
  }

  const upd = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <AppLayout title="Expenses">
      <div className="page-hdr">
        <div>
          <h1>Expense Tracking</h1>
          <p>Record and categorize all business costs</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Record Expense
        </button>
      </div>

      {/* Monthly Summary Card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
        <div className="card" style={{ padding: '18px 22px' }}>
          <div className="stat-label">Monthly Spend</div>
          <div className="stat-value" style={{ color: 'var(--red)' }}>{fmtCurrency(meta.monthlyTotal, cur)}</div>
        </div>
        <div className="card" style={{ padding: '18px 22px' }}>
          <div className="stat-label">Total Records</div>
          <div className="stat-value">{meta.total}</div>
        </div>
        <div className="card" style={{ padding: '18px 22px' }}>
          <div className="stat-label">Categories Tracked</div>
          <div className="stat-value">{EXPENSE_CATEGORIES.length}</div>
        </div>
      </div>

      <div className="card">
        {/* Filters */}
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <select className="filter-select" value={category} onChange={e => { setCategory(e.target.value); setPage(1) }}>
            <option value="">All Categories</option>
            {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <input type="date" className="filter-select" value={startDate} onChange={e => { setStartDate(e.target.value); setPage(1) }} />
          <input type="date" className="filter-select" value={endDate} onChange={e => { setEndDate(e.target.value); setPage(1) }} />
          {(category || startDate || endDate) && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setCategory(''); setStartDate(''); setEndDate(''); setPage(1) }}>Clear</button>
          )}
        </div>

        {loading ? <Loading /> : expenses.length === 0 ? (
          <EmptyState icon={<Receipt size={26} />} title="No expenses found" desc="Record your first expense to track business costs" />
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr><th>Category</th><th>Description</th><th>Date</th><th>Amount</th><th>Receipt</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {expenses.map(exp => (
                  <tr key={exp._id}>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '3px 10px', borderRadius: 20, background: CAT_COLORS[exp.category] + '18', color: CAT_COLORS[exp.category], fontSize: '0.75rem', fontWeight: 700 }}>
                        <span style={{ width: 6, height: 6, borderRadius: 3, background: CAT_COLORS[exp.category] }} />
                        {exp.category}
                      </span>
                    </td>
                    <td style={{ color: 'var(--gray-600)' }}>{exp.description || '—'}</td>
                    <td style={{ color: 'var(--gray-500)' }}>{fmtDate(exp.expense_date)}</td>
                    <td><strong style={{ color: 'var(--red)', fontFamily: 'var(--font-display)' }}>{fmtCurrency(exp.amount, cur)}</strong></td>
                    <td>
                      {exp.receipt_url
                        ? <a href={exp.receipt_url} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm" style={{ color: 'var(--blue-600)' }}><Upload size={12} /> View</a>
                        : <span style={{ color: 'var(--gray-300)', fontSize: '0.78rem' }}>None</span>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(exp)}><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setConfirm(exp)}><Trash2 size={13} /></button>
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

      {/* Form Modal */}
      {modal === 'form' && (
        <Modal
          title={editId ? 'Edit Expense' : 'Record Expense'}
          onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : (editId ? 'Update' : 'Save Expense')}
            </button>
          </>}
        >
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-control" value={form.category} onChange={upd('category')}>
                {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Amount *</label>
              <input className="form-control" type="number" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={upd('amount')} />
            </div>
            <div className="form-group col-span-2">
              <label className="form-label">Date</label>
              <input className="form-control" type="date" value={form.expense_date} onChange={upd('expense_date')} />
            </div>
            <div className="form-group col-span-2">
              <label className="form-label">Description</label>
              <textarea className="form-control" rows={2} placeholder="What was this expense for?" value={form.description} onChange={upd('description')} />
            </div>
            <div className="form-group col-span-2">
              <label className="form-label">Receipt / Invoice</label>
              <div className="upload-zone" onClick={() => document.getElementById('receipt-file').click()}>
                <Upload size={22} color="var(--blue-400)" />
                <p>{file ? file.name : 'Click to upload receipt (PNG, JPG, PDF)'}</p>
                <input id="receipt-file" type="file" accept="image/*,.pdf" hidden onChange={e => setFile(e.target.files[0])} />
              </div>
            </div>
          </div>
        </Modal>
      )}

      {confirm && (
        <ConfirmModal
          title="Delete Expense"
          message={`Delete "${confirm.category}" expense of ${fmtCurrency(confirm.amount, cur)}? This is a soft delete.`}
          onConfirm={() => handleDelete(confirm._id)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </AppLayout>
  )
}
