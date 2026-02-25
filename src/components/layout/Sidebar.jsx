import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard, Users, FileText, DollarSign,
  BarChart2, Settings, LogOut, Grid3x3
} from 'lucide-react'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/clients',   icon: Users,           label: 'Clients' },
  { to: '/invoices',  icon: FileText,        label: 'Invoices' },
  { to: '/expenses',  icon: DollarSign,      label: 'Expenses' },
  { to: '/reports',   icon: BarChart2,       label: 'Reports' },
  { to: '/settings',  icon: Settings,        label: 'Settings' },
]

export default function Sidebar() {
  const { user, org, logout } = useAuth()
  const navigate = useNavigate()
  const initials = (user?.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-mark">
          <Grid3x3 size={18} color="white" />
        </div>
        <div>
          <div className="brand-name">NexusCRM</div>
          <div className="brand-tagline">{org?.name || 'Workspace'}</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="nav-group-label">Main Menu</div>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Icon size={16} className="nav-icon" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="user-tile" onClick={handleLogout}>
          <div className="user-ava">{initials}</div>
          <div>
            <div className="user-tile-name">{user?.name}</div>
            <div className="user-tile-role">{user?.role}</div>
          </div>
          <LogOut size={14} className="logout-btn" />
        </div>
      </div>
    </aside>
  )
}
