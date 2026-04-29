import { Routes, Route, useNavigate } from 'react-router-dom'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { useEffect, useState } from 'react'
import { VerifyEmail } from './pages/VerifyEmail'
import { ProtectedRoute } from './components/ProtectedRoute.jsx'
import { Layout } from './components/Layout'
import { LoginIntra } from './pages/LoginIntra.jsx'
import ErrorNotFound from './pages/errors.jsx'
import Notifications from './pages/Notifications.jsx'
import Profile from './pages/Profile.jsx'

function App() {
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  return (
    <Routes>
      {/* ❌ No sidebar */}
      <Route path="/login" element={<Login />} />
      <Route path="/login/intra" element={<LoginIntra />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify" element={<VerifyEmail />} />
      <Route path="/error" element={<ErrorNotFound statusCode={404} message={"Page Not Found."} />} />
      {/* ✅ With sidebar */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path='/profile' element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        {/* <Route path="/profile" element={<Profile />} /> */}
      </Route>
    </Routes>
  )
}

export default App
