import React from 'react'
import { useOutletContext } from 'react-router-dom'
import { api } from '../lib/api'

export default function Stores() {
  const { me } = useOutletContext()
  const [rows, setRows] = React.useState([])
  const [q, setQ] = React.useState({ name:'', address:'', sortBy:'name', order:'asc' })

  async function load() {
    const qs = new URLSearchParams(Object.fromEntries(Object.entries(q).filter(([,v])=>v))).toString()
    try {
      const data = await api(`/stores?${qs}`)
      setRows(data)
    } catch (e) { alert(e.message) }
  }

  React.useEffect(()=>{ load() }, [q.sortBy, q.order])

  function submitRating(id, rating) {
    api(`/ratings/${id}`, { method:'POST', body: JSON.stringify({ rating }) })
      .then(load).catch(e=>alert(e.message))
  }

  return (
    <div>
      <div style={{display:'flex', gap:8, marginBottom:12}}>
        <input placeholder="Search by name" value={q.name} onChange={e=>setQ(v=>({...v,name:e.target.value}))}/>
        <input placeholder="Search by address" value={q.address} onChange={e=>setQ(v=>({...v,address:e.target.value}))}/>
        <button onClick={load}>Search</button>
        <select value={q.sortBy} onChange={e=>setQ(v=>({...v,sortBy:e.target.value}))}>
          <option value="name">Name</option>
          <option value="address">Address</option>
          <option value="rating">Rating</option>
        </select>
        <select value={q.order} onChange={e=>setQ(v=>({...v,order:e.target.value}))}>
          <option value="asc">Asc</option>
          <option value="desc">Desc</option>
        </select>
      </div>
      <table border="1" cellPadding="6" style={{width:'100%', borderCollapse:'collapse'}}>
        <thead>
          <tr><th>Name</th><th>Address</th><th>Overall Rating</th><th>Your Rating</th><th>Action</th></tr>
        </thead>
        <tbody>
          {rows.map(r=> (
            <tr key={r.id}>
              <td>{r.name}</td>
              <td>{r.address}</td>
              <td>{Number(r.rating).toFixed(2)}</td>
              <td>{r.my_rating ?? '-'}</td>
              <td>
                {me ? (
                  <select value={r.my_rating ?? ''} onChange={e=>submitRating(r.id, Number(e.target.value))}>
                    <option value="" disabled>Rate</option>
                    {[1,2,3,4,5].map(n=>(<option key={n} value={n}>{n}</option>))}
                  </select>
                ) : 'Login to rate'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
