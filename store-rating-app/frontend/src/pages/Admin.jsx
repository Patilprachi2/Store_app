import React from 'react'
import { api } from '../lib/api'

export default function Admin() {
  const [dash, setDash] = React.useState(null)
  const [users, setUsers] = React.useState([])
  const [stores, setStores] = React.useState([])
  const [qUsers, setQUsers] = React.useState({ name:'', email:'', address:'', role:'', sortBy:'name', order:'asc' })
  const [qStores, setQStores] = React.useState({ name:'', email:'', address:'', sortBy:'name', order:'asc' })

  async function load() {
    try {
      setDash(await api('/admin/dashboard'))
      setUsers(await api(`/admin/users?${new URLSearchParams(qUsers)}`))
      setStores(await api(`/admin/stores?${new URLSearchParams(qStores)}`))
    } catch (e) { alert(e.message) }
  }

  React.useEffect(()=>{ load() }, [qUsers.sortBy, qUsers.order, qStores.sortBy, qStores.order])

  async function addUser(e) {
    e.preventDefault()
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries())
    try {
      await api('/admin/users', { method:'POST', body: JSON.stringify(payload) })
      alert('User created')
      load()
      e.currentTarget.reset()
    } catch (e) { alert(e.message) }
  }

  async function addStore(e) {
    e.preventDefault()
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries())
    if (payload.ownerId === '') payload.ownerId = null
    payload.ownerId = payload.ownerId ? Number(payload.ownerId) : null
    try {
      await api('/stores', { method:'POST', body: JSON.stringify(payload) })
      alert('Store created')
      load()
      e.currentTarget.reset()
    } catch (e) { alert(e.message) }
  }

  return (
    <div style={{display:'grid', gap:14}}>
      <h3>Admin Dashboard</h3>
      {dash && (
        <div style={{display:'flex', gap:16}}>
          <div>Users: <b>{dash.totalUsers}</b></div>
          <div>Stores: <b>{dash.totalStores}</b></div>
          <div>Ratings: <b>{dash.totalRatings}</b></div>
        </div>
      )}

      <section style={{display:'grid', gap:8}}>
        <h4>Add User</h4>
        <form onSubmit={addUser} style={{display:'grid', gap:6, gridTemplateColumns:'repeat(5, 1fr)'}}>
          <input name="name" placeholder="Name (20-60)" minLength={20} maxLength={60} required/>
          <input name="email" placeholder="Email" type="email" required/>
          <input name="address" placeholder="Address (<=400)" maxLength={400} required/>
          <input name="password" type="password" placeholder="Password (8-16, 1 upper, 1 special)" required/>
          <select name="role" required>
            <option value="USER">USER</option>
            <option value="OWNER">OWNER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <button style={{gridColumn:'span 5'}}>Create</button>
        </form>
      </section>

      <section style={{display:'grid', gap:8}}>
        <h4>Add Store</h4>
        <form onSubmit={addStore} style={{display:'grid', gap:6, gridTemplateColumns:'repeat(4, 1fr)'}}>
          <input name="name" placeholder="Name (20-60)" minLength={20} maxLength={60} required/>
          <input name="email" placeholder="Email" type="email" required/>
          <input name="address" placeholder="Address (<=400)" maxLength={400} required/>
          <input name="ownerId" placeholder="Owner ID (optional)" />
          <button style={{gridColumn:'span 4'}}>Create Store</button>
        </form>
      </section>

      <section style={{display:'grid', gap:8}}>
        <h4>Users</h4>
        <div style={{display:'flex', gap:8}}>
          <input placeholder="Name" value={qUsers.name} onChange={e=>setQUsers(v=>({...v,name:e.target.value}))}/>
          <input placeholder="Email" value={qUsers.email} onChange={e=>setQUsers(v=>({...v,email:e.target.value}))}/>
          <input placeholder="Address" value={qUsers.address} onChange={e=>setQUsers(v=>({...v,address:e.target.value}))}/>
          <select value={qUsers.role} onChange={e=>setQUsers(v=>({...v,role:e.target.value}))}>
            <option value="">Role</option>
            <option value="USER">USER</option>
            <option value="OWNER">OWNER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <select value={qUsers.sortBy} onChange={e=>setQUsers(v=>({...v,sortBy:e.target.value}))}>
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="address">Address</option>
            <option value="role">Role</option>
          </select>
          <select value={qUsers.order} onChange={e=>setQUsers(v=>({...v,order:e.target.value}))}>
            <option value="asc">Asc</option>
            <option value="desc">Desc</option>
          </select>
          <button onClick={()=>{ setQUsers(v=>({...v})); /* trigger */ }}>Apply</button>
        </div>
        <table border="1" cellPadding="6" style={{width:'100%', borderCollapse:'collapse'}}>
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Address</th><th>Role</th><th>Owner Rating</th></tr></thead>
          <tbody>
            {users.map(u=> (
              <tr key={u.id}>
                <td>{u.id}</td><td>{u.name}</td><td>{u.email}</td><td>{u.address}</td><td>{u.role}</td><td>{u.owner_rating? Number(u.owner_rating).toFixed(2): '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section style={{display:'grid', gap:8}}>
        <h4>Stores</h4>
        <div style={{display:'flex', gap:8}}>
          <input placeholder="Name" value={qStores.name} onChange={e=>setQStores(v=>({...v,name:e.target.value}))}/>
          <input placeholder="Email" value={qStores.email} onChange={e=>setQStores(v=>({...v,email:e.target.value}))}/>
          <input placeholder="Address" value={qStores.address} onChange={e=>setQStores(v=>({...v,address:e.target.value}))}/>
          <select value={qStores.sortBy} onChange={e=>setQStores(v=>({...v,sortBy:e.target.value}))}>
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="address">Address</option>
            <option value="rating">Rating</option>
          </select>
          <select value={qStores.order} onChange={e=>setQStores(v=>({...v,order:e.target.value}))}>
            <option value="asc">Asc</option>
            <option value="desc">Desc</option>
          </select>
          <button onClick={()=>{ setQStores(v=>({...v})); }}>Apply</button>
        </div>
        <table border="1" cellPadding="6" style={{width:'100%', borderCollapse:'collapse'}}>
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Address</th><th>Rating</th></tr></thead>
          <tbody>
            {stores.map(s=> (
              <tr key={s.id}>
                <td>{s.id}</td><td>{s.name}</td><td>{s.email}</td><td>{s.address}</td><td>{Number(s.rating).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
