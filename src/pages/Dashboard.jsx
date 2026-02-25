import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts'
import { DollarSign, TrendingUp, TrendingDown, FileText, Plus, Users } from 'lucide-react'
import AppLayout from '../components/layout/AppLayout'
import { StatCard, Loading } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import { fmtCurrency, fmtDate } from '../services/utils'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const STATUS_COLORS = { Draft:'#94a3b8', Sent:'#3b82f6', Paid:'#10b981', Partial:'#f59e0b', Overdue:'#ef4444' }

export default function Dashboard() {
  const { org } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const cur = org?.currency || 'CAD'

  useEffect(() => {
    api.getSummary().then(r => { setData(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <AppLayout title="Dashboard"><Loading /></AppLayout>
  if (!data) return <AppLayout title="Dashboard"><p style={{ color: 'var(--gray-400)', textAlign: 'center', padding: 60 }}>Failed to load dashboard.</p></AppLayout>

  const { quickStats, topClients, statusBreakdown, charts } = data

  // Build chart data
  const chartData = MONTHS.map((month, i) => {
    const rev = charts.revenueByMonth?.find(r => r._id.month === i + 1)?.revenue || 0
    const exp = charts.expensesByMonth?.find(e => e._id.month === i + 1)?.expenses || 0
    return { month, Revenue: rev, Expenses: exp, Profit: rev - exp }
  })

  const pieData = (statusBreakdown || []).map(s => ({ name: s._id, value: s.count }))

  return (
    <AppLayout title="Dashboard">
      {/* Stats */}
      <div className="stats-grid">
        <StatCard
          label="Total Revenue" value={fmtCurrency(quickStats.totalRevenue, cur)}
          sub={<><TrendingUp size={11} /> All time earnings</>} subType="up"
          accent="var(--blue-500)"
          icon={<div className="stat-ico" style={{ background: 'var(--blue-50)', color: 'var(--blue-600)' }}><DollarSign size={20} /></div>}
        />
        <StatCard
          label="Monthly Profit" value={fmtCurrency(quickStats.monthlyProfit, cur)}
          sub={quickStats.monthlyProfit >= 0
            ? <><TrendingUp size={11} /> This month</>
            : <><TrendingDown size={11} /> This month</>}
          subType={quickStats.monthlyProfit >= 0 ? 'up' : 'down'}
          accent="#10b981"
          icon={<div className="stat-ico" style={{ background: 'var(--green-light)', color: 'var(--green)' }}><TrendingUp size={20} /></div>}
        />
        <StatCard
          label="Outstanding" value={fmtCurrency(quickStats.outstandingInvoices.amount, cur)}
          sub={`${quickStats.outstandingInvoices.count} invoice(s) pending`} subType="down"
          accent="#f59e0b"
          icon={<div className="stat-ico" style={{ background: 'var(--yellow-light)', color: 'var(--yellow)' }}><FileText size={20} /></div>}
        />
        <StatCard
          label="Total Expenses" value={fmtCurrency(quickStats.totalExpenses, cur)}
          sub={<><TrendingDown size={11} /> All time costs</>} subType="down"
          accent="#ef4444"
          icon={<div className="stat-ico" style={{ background: 'var(--red-light)', color: 'var(--red)' }}><TrendingDown size={20} /></div>}
        />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 18, marginBottom: 18 }}>
        {/* Area Chart */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Revenue vs Expenses</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>Current Year</span>
          </div>
          <div className="card-body" style={{ padding: '16px 10px 10px' }}>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.1} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8', fontFamily: 'DM Sans' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`} />
                <Tooltip formatter={(v, n) => [fmtCurrency(v, cur), n]} contentStyle={{ fontFamily: 'DM Sans', fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontFamily: 'DM Sans', fontSize: 12 }} />
                <Area type="monotone" dataKey="Revenue" stroke="#2563eb" strokeWidth={2} fill="url(#rev)" dot={{ r: 3, fill: '#2563eb' }} />
                <Area type="monotone" dataKey="Expenses" stroke="#ef4444" strokeWidth={2} fill="url(#exp)" dot={{ r: 3, fill: '#ef4444' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <div className="card-header"><span className="card-title">Invoice Status</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px 10px' }}>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || '#94a3b8'} />)}
                </Pie>
                <Tooltip contentStyle={{ fontFamily: 'DM Sans', fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', justifyContent: 'center', marginTop: 6 }}>
              {pieData.map(item => (
                <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: 'var(--gray-500)' }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: STATUS_COLORS[item.name] }} />
                  {item.name} ({item.value})
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        {/* Top Clients */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Top Clients</span>
            <Link to="/clients" className="btn btn-ghost btn-sm">View all</Link>
          </div>
          <div style={{ padding: '8px 8px 12px' }}>
            {topClients?.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '28px 0', fontSize: '0.85rem' }}>No clients yet</p>
            ) : (
              topClients?.map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '10px 14px', borderRadius: 8, transition: 'var(--transition)', cursor: 'default' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--blue-50)'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}>
                  <div className="user-ava" style={{ background: `hsl(${i * 60 + 210}, 70%, ${55 + i * 5}%)` }}>
                    {c.client.companyName.slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.855rem', color: 'var(--gray-900)' }}>{c.client.companyName}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)' }}>{c.client.email}</div>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--blue-600)', fontSize: '0.9rem' }}>
                    {fmtCurrency(c.totalRevenue, cur)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header"><span className="card-title">Quick Actions</span></div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link to="/invoices" className="btn btn-primary" style={{ justifyContent: 'center', padding: '11px' }}>
              <Plus size={16} /> New Invoice
            </Link>
            <Link to="/clients" className="btn btn-secondary" style={{ justifyContent: 'center' }}>
              <Users size={16} /> Add Client
            </Link>
            <Link to="/expenses" className="btn btn-secondary" style={{ justifyContent: 'center' }}>
              <DollarSign size={16} /> Record Expense
            </Link>
            <Link to="/reports" className="btn btn-secondary" style={{ justifyContent: 'center' }}>
              <TrendingUp size={16} /> View Reports
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
