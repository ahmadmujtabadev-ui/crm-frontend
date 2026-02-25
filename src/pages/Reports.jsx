import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell
} from 'recharts'
import { TrendingUp, DollarSign, FileText, BarChart2 } from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { Loading } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import { fmtCurrency, EXPENSE_CATEGORIES } from '../services/utils'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const CAT_COLORS = ['#2563eb','#8b5cf6','#f59e0b','#06b6d4','#ec4899','#10b981','#f97316','#94a3b8']

export default function Reports() {
  const { org } = useAuth()
  const cur = org?.currency || 'CAD'
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [expData, setExpData] = useState(null)
  const [catFilter, setCatFilter] = useState('')

  useEffect(() => {
    Promise.all([api.getSummary(), api.getExpenseReport({})])
      .then(([s, e]) => { setData(s.data); setExpData(e.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    api.getExpenseReport(catFilter ? { category: catFilter } : {})
      .then(r => setExpData(r.data))
      .catch(() => {})
  }, [catFilter])

  if (loading) return <AppLayout title="Reports"><Loading /></AppLayout>

  const { quickStats, charts, statusBreakdown } = data || {}

  const monthlyData = MONTHS.map((month, i) => ({
    month,
    Revenue: charts?.revenueByMonth?.find(r => r._id.month === i + 1)?.revenue || 0,
    Expenses: charts?.expensesByMonth?.find(e => e._id.month === i + 1)?.expenses || 0,
  })).map(d => ({ ...d, Profit: d.Revenue - d.Expenses }))

  const catBreakdown = expData?.categoryBreakdown || []

  return (
    <AppLayout title="Reports">
      <div className="page-hdr">
        <div>
          <h1>Financial Analytics</h1>
          <p>Visual summary of your organization's financial health</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Revenue', val: fmtCurrency(quickStats?.totalRevenue, cur), icon: <DollarSign size={20} />, bg: 'var(--blue-50)', cl: 'var(--blue-600)', acc: 'var(--blue-500)' },
          { label: 'Total Expenses', val: fmtCurrency(quickStats?.totalExpenses, cur), icon: <TrendingUp size={20} />, bg: 'var(--red-light)', cl: 'var(--red)', acc: 'var(--red)' },
          { label: 'Net Profit', val: fmtCurrency(quickStats?.netProfit, cur), icon: <BarChart2 size={20} />, bg: 'var(--green-light)', cl: 'var(--green)', acc: 'var(--green)' },
          { label: 'Outstanding', val: fmtCurrency(quickStats?.outstandingInvoices?.amount, cur), icon: <FileText size={20} />, bg: 'var(--yellow-light)', cl: 'var(--yellow)', acc: 'var(--yellow)' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ '--accent': s.acc }}>
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.val}</div>
            </div>
            <div className="stat-ico" style={{ background: s.bg, color: s.cl }}>{s.icon}</div>
          </div>
        ))}
      </div>

      {/* Revenue vs Expenses Bar */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <span className="card-title">Monthly Revenue vs Expenses vs Profit</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>Current Year</span>
        </div>
        <div className="card-body" style={{ padding: '16px 10px 10px' }}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`} />
              <Tooltip formatter={(v, n) => [fmtCurrency(v, cur), n]} contentStyle={{ fontFamily: 'DM Sans', fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontFamily: 'DM Sans', fontSize: 12 }} />
              <Bar dataKey="Revenue" fill="#2563eb" radius={[4,4,0,0]} maxBarSize={30} />
              <Bar dataKey="Expenses" fill="#ef4444" radius={[4,4,0,0]} maxBarSize={30} />
              <Bar dataKey="Profit" fill="#10b981" radius={[4,4,0,0]} maxBarSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Expense Breakdown & Invoice Status */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Expense by Category */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Expenses by Category</span>
            <select className="filter-select" value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ fontSize: '0.75rem', padding: '4px 8px' }}>
              <option value="">All</option>
              {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="card-body" style={{ padding: '12px 16px' }}>
            {catBreakdown.length === 0
              ? <p style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '20px 0', fontSize: '0.85rem' }}>No expense data</p>
              : catBreakdown.map((item, i) => {
                const max = catBreakdown[0]?.total || 1
                return (
                  <div key={item._id} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.82rem' }}>
                      <span style={{ color: 'var(--gray-700)', fontWeight: 600 }}>{item._id}</span>
                      <span style={{ color: 'var(--gray-900)', fontWeight: 700 }}>{fmtCurrency(item.total, cur)}</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--gray-100)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: CAT_COLORS[i % CAT_COLORS.length], borderRadius: 3, width: `${(item.total / max) * 100}%`, transition: 'width 0.5s ease' }} />
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: 2 }}>{item.count} transaction{item.count !== 1 ? 's' : ''}</div>
                  </div>
                )
              })
            }
          </div>
        </div>

        {/* Invoice Status Breakdown */}
        <div className="card">
          <div className="card-header"><span className="card-title">Invoice Status Breakdown</span></div>
          <div className="card-body" style={{ padding: '12px 16px' }}>
            {(statusBreakdown || []).length === 0
              ? <p style={{ color: 'var(--gray-400)', textAlign: 'center', padding: '20px 0', fontSize: '0.85rem' }}>No invoice data</p>
              : (statusBreakdown || []).map((item, i) => {
                const colors = { Draft: '#94a3b8', Sent: '#3b82f6', Paid: '#10b981', Partial: '#f59e0b', Overdue: '#ef4444' }
                return (
                  <div key={item._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < statusBreakdown.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: colors[item._id] || '#94a3b8' }} />
                      <span style={{ fontSize: '0.855rem', fontWeight: 600, color: 'var(--gray-800)' }}>{item._id}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.855rem', fontWeight: 700, color: 'var(--gray-900)' }}>{fmtCurrency(item.total, cur)}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)' }}>{item.count} invoice{item.count !== 1 ? 's' : ''}</div>
                    </div>
                  </div>
                )
              })
            }
          </div>
        </div>
      </div>

      {/* Profit Trend */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Profit Trend</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>Monthly profit (Revenue − Expenses)</span>
        </div>
        <div className="card-body" style={{ padding: '16px 10px 10px' }}>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`} />
              <Tooltip formatter={(v) => [fmtCurrency(v, cur), 'Profit']} contentStyle={{ fontFamily: 'DM Sans', fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }} />
              <Line type="monotone" dataKey="Profit" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppLayout>
  )
}
