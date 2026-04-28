import { useState } from "react";
import intraLogo from '../assets/icons/intraLogo.png'
import { loginIntraAPI } from "../api/auth";
import { useNavigate } from "react-router-dom";
import { getUserAndAvatar } from "../utils/helpers";

export const LoginIntra = ({setUser}) => {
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

  const getUser = async () => {
      try {
        const res = await getUserAndAvatar(0)
        console.log(res);
        
        setUser(res)
        navigate("/")
      } catch (error) {
        setUser(null)
      }
    }

const handleSubmit = async (e) => {
  e.preventDefault()

  try {
    const res = await loginIntraAPI(data)
    const body = res.data.Intra
    

    if (body.length >= 0) {
      // Empty body — existing user, session cookie set
      await getUser()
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
    setErrMsg('Invalid username/email or password')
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
            <img loading="lazy"  className="intraLogo" src={intraLogo} alt="Intra Logo" />
          </button>
        </form>
      </div>
    </div>
  );
};