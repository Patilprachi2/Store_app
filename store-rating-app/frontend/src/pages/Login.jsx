import React from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { api, setToken } from '../lib/api'

export default function Login() {
  const nav = useNavigate()
  const { setMe } = useOutletContext()

  async function onSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const payload = Object.fromEntries(form.entries())
    try {
      const res = await api('/auth/login',{ method:'POST', body: JSON.stringify(payload)})
      setToken(res.token)
      setMe(res.user)
      nav('/stores')
    } catch (e) { alert(e.message) }
  }

  return (
    <form onSubmit={onSubmit} style={{display:'grid', gap:8, maxWidth:360}}>
      <h3>Login</h3>
      <input name="email" placeholder="Email" required/>
      <input name="password" type="password" placeholder="Password" required/>
      <button>Login</button>
    </form>
  )
}
