import Sidebar from './Sidebar'
import Header from './Header'

export default function AppLayout({ children, title }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <Header title={title} />
      <main className="page-content">{children}</main>
    </div>
  )
}
