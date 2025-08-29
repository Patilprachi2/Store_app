import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import App from './pages/App.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Stores from './pages/Stores.jsx'
import Admin from './pages/Admin.jsx'
import Owner from './pages/Owner.jsx'
import Password from './pages/Password.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />}>
        <Route index element={<Navigate to="/stores" />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="stores" element={<Stores />} />
        <Route path="admin" element={<Admin />} />
        <Route path="owner" element={<Owner />} />
        <Route path="password" element={<Password />} />
      </Route>
    </Routes>
  </BrowserRouter>
)
