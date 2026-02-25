import { useState, useEffect } from 'react'
import { Upload, Save, Building, Globe } from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Loading } from '../components/ui'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import { CURRENCIES } from '../services/utils'

export default function Settings() {
  const toast = useToast()
  const { org, updateOrg } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', tax_id: '', currency: 'CAD', address: '', email: '', phone: '', website: '' })
  const [logo, setLogo] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)

  useEffect(() => {
    api.getOrg().then(r => {
      const o = r.data
      setForm({ name: o.name || '', tax_id: o.tax_id || '', currency: o.currency || 'CAD', address: o.address || '', email: o.email || '', phone: o.phone || '', website: o.website || '' })
      if (o.logo_url) setLogoPreview(o.logo_url)
    }).catch(e => toast(e.message, 'error'))
    .finally(() => setLoading(false))
  }, [])

  const handleLogoChange = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setLogo(f)
    setLogoPreview(URL.createObjectURL(f))
  }

  const handleSave = async () => {
    if (!form.name) return toast('Organization name is required', 'warning')
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v))
      if (logo) fd.append('logo', logo)
      const r = await api.updateOrg(fd)
      updateOrg(r.data)
      toast('Organization updated!', 'success')
    } catch (err) { toast(err.message, 'error') }
    finally { setSaving(false) }
  }

  const upd = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  if (loading) return <AppLayout title="Settings"><Loading /></AppLayout>

  return (
    <AppLayout title="Settings">
      <div className="page-hdr">
        <div>
          <h1>Organization Settings</h1>
          <p>Manage your organization profile, logo, and preferences</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving…</> : <><Save size={15} /> Save Changes</>}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20, alignItems: 'start' }}>
        {/* Logo Card */}
        <div className="card">
          <div className="card-header"><span className="card-title">Organization Logo</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            {/* Logo Preview */}
            <div style={{ width: 100, height: 100, borderRadius: 16, border: '2px solid var(--gray-200)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: logoPreview ? 'transparent' : 'var(--blue-50)' }}>
              {logoPreview
                ? <img src={logoPreview} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <Building size={32} color="var(--blue-300)" />}
            </div>
            <div className="upload-zone" style={{ width: '100%' }} onClick={() => document.getElementById('logo-file').click()}>
              <Upload size={18} color="var(--blue-400)" />
              <p>{logo ? logo.name : 'Upload new logo'}</p>
              <input id="logo-file" type="file" accept="image/*" hidden onChange={handleLogoChange} />
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', textAlign: 'center' }}>
              Recommended: 200×200px PNG or SVG. Used on generated invoices.
            </p>
          </div>
        </div>

        {/* Main Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Organization Info */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Organization Info</span>
              <Building size={16} color="var(--gray-400)" />
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div className="form-group col-span-2">
                  <label className="form-label">Organization Name *</label>
                  <input className="form-control" placeholder="Your Company Inc." value={form.name} onChange={upd('name')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Tax ID / Business Number</label>
                  <input className="form-control" placeholder="BN-123456789" value={form.tax_id} onChange={upd('tax_id')} />
                  <div className="form-hint">Used on invoice PDFs</div>
                </div>
                <div className="form-group">
                  <label className="form-label">Default Currency</label>
                  <select className="form-control" value={form.currency} onChange={upd('currency')}>
                    {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group col-span-2">
                  <label className="form-label">Business Address</label>
                  <textarea className="form-control" rows={2} placeholder="123 Business Ave, Toronto, ON M5V 3C6" value={form.address} onChange={upd('address')} />
                </div>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Contact Details</span>
              <Globe size={16} color="var(--gray-400)" />
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Business Email</label>
                  <input className="form-control" type="email" placeholder="contact@company.com" value={form.email} onChange={upd('email')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input className="form-control" placeholder="+1 416 555 0100" value={form.phone} onChange={upd('phone')} />
                </div>
                <div className="form-group col-span-2">
                  <label className="form-label">Website</label>
                  <input className="form-control" placeholder="https://yourcompany.com" value={form.website} onChange={upd('website')} />
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Preview Info */}
          <div className="card" style={{ background: 'var(--blue-50)', border: '1px solid var(--blue-100)' }}>
            <div className="card-header" style={{ background: 'transparent', borderBottom: '1px solid var(--blue-100)' }}>
              <span className="card-title" style={{ color: 'var(--blue-800)' }}>Invoice PDF Preview Info</span>
            </div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                {[
                  { label: 'Company', val: form.name || '—' },
                  { label: 'Tax ID', val: form.tax_id || '—' },
                  { label: 'Currency', val: form.currency },
                  { label: 'Email', val: form.email || '—' },
                  { label: 'Phone', val: form.phone || '—' },
                ].map(item => (
                  <div key={item.label} style={{ minWidth: 120 }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--blue-500)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>{item.label}</div>
                    <div style={{ fontSize: '0.855rem', fontWeight: 600, color: 'var(--blue-900)' }}>{item.val}</div>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--blue-400)', marginTop: 14 }}>
                This information will appear on all generated invoice PDFs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
