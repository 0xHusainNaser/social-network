import { useEffect, useState } from 'react'
import { verifyOTP, resendEmailOTP } from '../api/auth.js'
import './css/Register.css'
import { useNavigate, useParams, useLocation } from 'react-router-dom'

export const VerifyEmail = () => {
  const navigate = useNavigate()
  const [data, setData] = useState({ email: '', token: '' })

  const [otp, setOtp] = useState(['', '', '', ''])

  const [errMsg, setErrMsg] = useState('')

  const location = useLocation()
  const email = location.state?.email

  const [timer, setTimer] = useState(60)
  useEffect(() => {
    if (timer <= 0) return
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [timer])

  const [expireTimer, setExpireTimer] = useState(120) // 2 minutes
  useEffect(() => {
    if (expireTimer <= 0) return
    const interval = setInterval(() => {
      setExpireTimer((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [expireTimer])

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    if (value && index < 3) {
      document.getElementById(`otp-${index + 1}`).focus()
    }
  }

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (otp[index]) {
        const newOtp = [...otp]
        newOtp[index] = ''
        setOtp(newOtp)
      } else if (index > 0) {
        const newOtp = [...otp]
        newOtp[index - 1] = ''
        setOtp(newOtp)
        document.getElementById(`otp-${index - 1}`).focus()
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const token = otp.join('')
    setData((prev) => ({ ...prev, email }))
    if (token.length === 4 && /^\d+$/.test(token)) {
      setData((prev) => ({ ...prev, token }))
      console.log('Token entered:', token)

      const formData = new FormData()
      formData.append('email', email)
      formData.append('token', token)
      console.log(email)
      console.log(token)

      try {
        const res = await verifyOTP(data)
        console.log('Token verification response:', res)
        navigate('/login')
      } catch (error) {
        const message = error.response.data.Verify
        setErrMsg(message)
        console.error(message)
      }
    } else {
      console.log('Invalid token format. Please enter a 4-digit number.')
    }
  }
  const handleResend = async () => {
    try {
      const res = await resendEmailOTP({ email })
      setTimer(60)
      setExpireTimer(120)
    } catch (error) {
      console.log(error.response.data.Resend)
    }
  }
  return (
    <div className="outerPage">
      <div className="verify">
        <form onSubmit={handleSubmit} className="otp-form">
          <h1 className="otp-title">Check your email</h1>
          <p className="subtitle">
            Please enter the four digit verification code we sent to
          </p>
          <p className="email">{email}</p>

          <div className="otp-container">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                inputMode="numeric"
                maxLength="1"
                value={digit}
                onChange={(e) => handleChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className="otp-input"
                required
              />
            ))}
          </div>
          {errMsg && <p className="error errOTP">{errMsg}</p>}
          <p className="expires-text">Code expires in {expireTimer}s</p>

          <button type="submit" className="verify-btn">
            Verify
          </button>
          <p className="resend-txt">
            Didn't get the email?{' '}
            <button
              type="button"
              onClick={handleResend}
              disabled={timer > 0}
              className="resend-btn"
            >
              {timer > 0 ? `Resend in ${timer}s` : 'Resend'}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}
