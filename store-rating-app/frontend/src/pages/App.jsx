import React from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { clearToken, getToken, api } from '../lib/api'

export default function App() {
  const [me, setMe] = React.useState(null)
  const nav = useNavigate()

  React.useEffect(() => {
    const token = getToken()
    if (!token) return
    api('/users/me').then(setMe).catch(()=>{})
  }, [])

  function logout() {
    clearToken()
    setMe(null)
    nav('/login')
  }

  return (
    <div style={{fontFamily:'Inter, system-ui, Arial', maxWidth: 1100, margin:'0 auto', padding:'1rem'}}>
      <header style={{display:'flex', gap:16, alignItems:'center', justifyContent:'space-between'}}>
        <h2>Store Rating</h2>
        <nav style={{display:'flex', gap:12}}>
          <Link to="/stores">Stores</Link>
          {me?.role==='ADMIN' && <Link to="/admin">Admin</Link>}
          {me?.role==='OWNER' && <Link to="/owner">Owner</Link>}
          {me && <Link to="/password">Change Password</Link>}
          {!me && <Link to="/login">Login</Link>}
          {!me && <Link to="/register">Register</Link>}
          {me && <button onClick={logout}>Logout</button>}
        </nav>
      </header>
      <main style={{marginTop: 20}}>
        <Outlet context={{ me, setMe }} />
      </main>
    </div>
  )
}
