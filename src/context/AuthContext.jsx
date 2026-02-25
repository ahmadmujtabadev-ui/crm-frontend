import { createContext, useContext, useState, useEffect } from 'react'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('crm_user')) } catch { return null }
  })
  const [org, setOrg] = useState(() => {
    try { return JSON.parse(localStorage.getItem('crm_org')) } catch { return null }
  })

  const login = (data) => {
    localStorage.setItem('crm_token', data.token)
    localStorage.setItem('crm_user', JSON.stringify(data.user))
    const orgData = data.user?.organization || data.organization || {}
    localStorage.setItem('crm_org', JSON.stringify(orgData))
    setUser(data.user)
    setOrg(orgData)
  }

  const logout = () => {
    localStorage.clear()
    setUser(null)
    setOrg(null)
  }

  const updateOrg = (orgData) => {
    localStorage.setItem('crm_org', JSON.stringify(orgData))
    setOrg(orgData)
  }

  return (
    <AuthCtx.Provider value={{ user, org, login, logout, updateOrg }}>
      {children}
    </AuthCtx.Provider>
  )
}

export const useAuth = () => useContext(AuthCtx)
