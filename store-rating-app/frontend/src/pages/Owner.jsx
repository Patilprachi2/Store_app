import React from 'react'
import { api } from '../lib/api'

export default function Owner() {
  const [data, setData] = React.useState({ average: 0, raters: [] })

  React.useEffect(()=>{
    api('/stores/owner/raters').then(setData).catch(e=>alert(e.message))
  }, [])

  return (
    <div>
      <h3>Owner Dashboard</h3>
      <p>Average rating: <b>{Number(data.average).toFixed(2)}</b></p>
      <table border="1" cellPadding="6" style={{width:'100%', borderCollapse:'collapse'}}>
        <thead><tr><th>User</th><th>Email</th><th>Address</th><th>Rating</th><th>Updated</th></tr></thead>
        <tbody>
          {data.raters.map(r=> (
            <tr key={r.id}>
              <td>{r.name}</td><td>{r.email}</td><td>{r.address}</td><td>{r.rating}</td><td>{new Date(r.updated_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
