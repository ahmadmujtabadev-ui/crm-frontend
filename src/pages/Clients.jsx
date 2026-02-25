import { useState, useEffect, useCallback } from 'react'
import { Search, Plus, Edit2, Trash2, Users } from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Modal, Badge, Pagination, Loading, EmptyState, ConfirmModal } from '../components/ui'
import { useToast } from '../context/ToastContext'
import { api } from '../services/api'
import { fmtDate } from '../services/utils'

const EMPTY_FORM = { companyName: '', contactPerson: '', email: '', phone: '', address: '' }

export default function Clients() {
  const toast = useToast()
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [meta, setMeta] = useState({ total: 0, pages: 1 })
  const [modal, setModal] = useState(null) // null | 'create' | 'edit'
  const [confirm, setConfirm] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editId, setEditId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, limit: 10 }
      if (search) params.search = search
      if (status) params.status = status
      const res = await api.getClients(params)
      setClients(res.data)
      setMeta({ total: res.total, pages: res.pages })
    } catch (err) { toast(err.message, 'error') }
    finally { setLoading(false) }
  }, [page, search, status])

  useEffect(() => { load() }, [load])

  // debounced search
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); load() }, 350)
    return () => clearTimeout(t)
  }, [search])

  const openCreate = () => { setForm(EMPTY_FORM); setEditId(null); setModal('form') }
  const openEdit = async (client) => {
    setForm({ companyName: client.companyName, contactPerson: client.contactPerson, email: client.email, phone: client.phone || '', address: client.address || '' })
    setEditId(client._id)
    setModal('form')
  }

  const handleSave = async () => {
    const { companyName, contactPerson, email } = form
    if (!companyName || !contactPerson || !email) return toast('Company name, contact & email are required', 'warning')
    setSaving(true)
    try {
      if (editId) { await api.updateClient(editId, form); toast('Client updated!', 'success') }
      else { await api.createClient(form); toast('Client added!', 'success') }
      setModal(null)
      load()
    } catch (err) { toast(err.message, 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    try { await api.deleteClient(id); toast('Client deactivated', 'success'); load() }
    catch (err) { toast(err.message, 'error') }
    setConfirm(null)
  }

  const upd = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <AppLayout title="Clients">
      <div className="page-hdr">
        <div>
          <h1>Client Management</h1>
          <p>Manage and track all your business clients</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Client
        </button>
      </div>

      <div className="card">
        {/* Filters */}
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="search-bar">
            <Search size={14} />
            <input placeholder="Search clients…" value={search} onChange={e => { setSearch(e.target.value) }} />
          </div>
          <select className="filter-select" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Table */}
        {loading ? <Loading /> : clients.length === 0 ? (
          <EmptyState icon={<Users size={26} />} title="No clients found" desc="Add your first client to get started" />
        ) : (
          <div className="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Company</th><th>Contact</th><th>Email</th><th>Phone</th><th>Status</th><th>Added</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map(c => (
                  <tr key={c._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="user-ava" style={{ background: 'var(--blue-100)', color: 'var(--blue-700)', fontSize: '0.7rem', width: 32, height: 32, borderRadius: 8 }}>
                          {c.companyName.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="td-bold">{c.companyName}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)' }}>{c.address || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td>{c.contactPerson}</td>
                    <td><a href={`mailto:${c.email}`} style={{ color: 'var(--blue-600)' }}>{c.email}</a></td>
                    <td style={{ color: 'var(--gray-500)' }}>{c.phone || '—'}</td>
                    <td><Badge status={c.status} /></td>
                    <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>{fmtDate(c.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(c)} title="Edit"><Edit2 size={13} /></button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => setConfirm(c)} title="Deactivate"><Trash2 size={13} /></button>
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
          title={editId ? 'Edit Client' : 'Add New Client'}
          onClose={() => setModal(null)}
          footer={<>
            <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : (editId ? 'Update' : 'Add Client')}
            </button>
          </>}
        >
          <div className="form-grid">
            <div className="form-group col-span-2">
              <label className="form-label">Company Name *</label>
              <input className="form-control" placeholder="Acme Corporation" value={form.companyName} onChange={upd('companyName')} />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Person *</label>
              <input className="form-control" placeholder="Jane Smith" value={form.contactPerson} onChange={upd('contactPerson')} />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-control" type="email" placeholder="jane@acme.com" value={form.email} onChange={upd('email')} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-control" placeholder="+1 555 0100" value={form.phone} onChange={upd('phone')} />
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-control" placeholder="123 Main St, Toronto, ON" value={form.address} onChange={upd('address')} />
            </div>
          </div>
        </Modal>
      )}

      {/* Confirm Delete */}
      {confirm && (
        <ConfirmModal
          title="Deactivate Client"
          message={`"${confirm.companyName}" will be deactivated but not deleted. You can reactivate them later.`}
          onConfirm={() => handleDelete(confirm._id)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </AppLayout>
  )
}
