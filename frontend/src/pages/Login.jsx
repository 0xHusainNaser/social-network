import './css/Login.css'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import intraLogo from '../assets/icons/intraLogo.png'
import { getUserAndAvatar } from '../utils/helpers.js'
import { API } from '../api/general.js'

export const Login = ({setUser}) => {
  const [data, setData] = useState({ username: '', password: '' })
  const [errMsg, setErrMsg] = useState('')

  const navigate = useNavigate()
  const getUser = async () => {
    try {
      const res = await getUserAndAvatar(0)      
      setUser(res)
      navigate("/")
    } catch (error) {
    }
  }
  const handleChanges = (e) => {
    const { name, value } = e.target
    setData((prevData) => ({ ...prevData, [name]: value }))
  }
  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await loginAPI(data)
      await API("/login","POST",data)
      setErrMsg('')
      await getUser()
      navigate('/')
    } catch (error) {
      setErrMsg('Wrong username/email or password')
    }
  }

  return (
    <div className="outerPage">
      <div className="login">
        <h2>Login</h2>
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
              type="password"
              name="password"
              required
              placeholder=" "
              onChange={handleChanges}
            />
            <label htmlFor="password">Password</label>
          </div>
          {errMsg && <p className="error">{errMsg}</p>}
          <div className="buttons">
            <button type="submit">Login</button>
            <p>
              Don't have an account? <Link to="/register">Register</Link>
            </p>
          </div>
          <button
            className="loginIntra"
            type="button"
            onClick={() => navigate('/login/intra')}
          >
            <p>Continue with Intra</p>
            <img loading="lazy"  className="intraLogo" src={intraLogo} alt="Intra Logo" />
          </button>
        </form>
      </div>
    </div>
  )
}
