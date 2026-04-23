import { useState } from "react";
import intraLogo from '../assets/icons/intraLogo.png'
import { loginIntraAPI } from "../api/auth";
import { useNavigate } from "react-router-dom";

export const LoginIntra = () => {
//   ### `POST /api/login/intra` (public)

// - Body:

// ```json
// { "username": "string", "password": "string" }
// ```

// - Existing user: `200` + `session` cookie.
// - New user flow: `200` with prefilled register data + `jwt` cookie.

  const [errMsg, setErrMsg] = useState('');
  const [data, setData] = useState({ username: '', password: '' });

  const navigate = useNavigate();

const handleSubmit = async (e) => {
  e.preventDefault()

  try {
    const res = await loginIntraAPI(data)
    const body = res.data.Intra
    console.log(res);
    

    if (body.length >= 0) {
      // Empty body — existing user, session cookie set
      navigate('/')
      return
    }

    // Has prefilled data — new user, JWT cookie set
    navigate('/register', {
      state: {
        fromIntra: true ,
        intra: body
      }
    })


  } catch (err) {
    setErrMsg(err.response?.data?.message || 'Invalid username or password')
  }
}
  const handleChanges = (e) => {
    const { name, value } = e.target;
    setData((prevData) => ({ ...prevData, [name]: value }));
  }
  return (
        <div className="outerPage">
      <div className="login">
        <h2>Intra Login</h2>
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
          <button
            className="loginIntra"
            type="submit"
          >
            <p>Login</p>
            <img className="intraLogo" src={intraLogo} alt="Intra Logo" />
          </button>
        </form>
      </div>
    </div>
  );
};