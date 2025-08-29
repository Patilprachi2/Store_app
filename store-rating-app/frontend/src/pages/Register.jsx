import React from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'

export default function Register() {
  const nav = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const payload = Object.fromEntries(form.entries())
    try {
      await api('/auth/register',{ method:'POST', body: JSON.stringify(payload)})
      alert('Registered! Please login.')
      nav('/login')
    } catch (e) { alert(e.message) }
  }

  return (
    <form onSubmit={onSubmit} style={{display:'grid', gap:8, maxWidth:420}}>
      <h3>Sign Up</h3>
      <input name="name" placeholder="Full Name (20-60 chars)" minLength={20} maxLength={60} required/>
      <input name="email" placeholder="Email" type="email" required/>
      <input name="address" placeholder="Address (max 400 chars)" maxLength={400} required/>
      <input name="password" type="password" placeholder="Password (8-16, 1 uppercase, 1 special)" required/>
      <button>Create account</button>
    </form>
  )
}
