import React from 'react'
import { api } from '../lib/api'

export default function Password() {
  async function onSubmit(e) {
    e.preventDefault()
    const payload = Object.fromEntries(new FormData(e.currentTarget).entries())
    if (payload.newPassword !== payload.confirm) return alert('Passwords do not match')
    try {
      await api('/users/me/password', { method:'PUT', body: JSON.stringify({ oldPassword: payload.oldPassword, newPassword: payload.newPassword }) })
      alert('Password updated')
      e.currentTarget.reset()
    } catch (e) { alert(e.message) }
  }

  return (
    <form onSubmit={onSubmit} style={{display:'grid', gap:8, maxWidth:360}}>
      <h3>Change Password</h3>
      <input name="oldPassword" type="password" placeholder="Current password" required/>
      <input name="newPassword" type="password" placeholder="New password (8-16, 1 upper, 1 special)" required/>
      <input name="confirm" type="password" placeholder="Confirm new password" required/>
      <button>Update Password</button>
    </form>
  )
}
