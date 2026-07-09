import { useEffect, useState } from 'react'
import intraLogo from '../assets/icons/intraLogo.png'
import { Link, useNavigate } from 'react-router-dom'
import { getUserAndAvatar } from '../utils/helpers'
import { API } from '../api/general'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'

export const LoginIntra = ({ setUser }) => {
  //   ### `POST /api/login/intra` (public)

  // - Body:

  // ```json
  // { "username": "string", "password": "string" }
  // ```

  // - Existing user: `200` + `session` cookie.
  // - New user flow: `200` with prefilled register data + `jwt` cookie.

  const [errMsg, setErrMsg] = useState('')
  const [data, setData] = useState({ username: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)

  const navigate = useNavigate()

  const getUser = async () => {
    try {
      const res = await getUserAndAvatar(0)
      console.log(res)

      setUser(res)
      navigate('/')
    } catch (error) {
      setUser(null)
    }
  }

  useEffect(() => {
      getUser()
    }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const res = await API('/login/intra', 'POST', data)
      const body = res.Intra

      if (body.length >= 0) {
        await getUser()
        navigate('/')
        return
      }

      navigate('/register', {
        state: {
          fromIntra: true,
          intra: body
        }
      })
    } catch (err) {
      setErrMsg('Invalid username/email or password')
    }
  }
  const handleChanges = (e) => {
    const { name, value } = e.target
    setData((prevData) => ({ ...prevData, [name]: value }))
  }
  return (
    <div className="outerPage">
      <div className="login">
        <div className="login-header">
          <Link
            to="/login"
            className="back-to-login-link"
            aria-label="Back to login"
          >
            <ArrowLeft size={18} />
            <span>Back to Login</span>
          </Link>
          <h2>Intra Login</h2>
        </div>
        <form action="" method="POST" onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              type="text"
              name="username"
              required
              placeholder=" "
              onChange={handleChanges}
            />
            <label htmlFor="username">Username or Email</label>
          </div>
          <div className="input-group">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder=" "
              required
              onChange={handleChanges}
            />

            <label htmlFor="password">Password</label>

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="password-toggle"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errMsg && <p className="error">{errMsg}</p>}
          <button className="loginIntra" type="submit">
            <p>Login</p>
            <img
              loading="lazy"
              className="intraLogo"
              src={intraLogo}
              alt="Intra Logo"
            />
          </button>
        </form>
      </div>
    </div>
  )
}
