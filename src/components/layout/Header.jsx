import { Bell } from 'lucide-react'

export default function Header({ title }) {
  return (
    <header className="header">
      <div className="header-title">{title}</div>
      <button className="btn btn-ghost btn-icon">
        <Bell size={17} />
      </button>
    </header>
  )
}
