import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { meAPI } from '../api/auth.js'


export const Home = () => {
  // const navigate = useNavigate()
  // if(!token) {
  //   navigate('/login')
  // }
  const check = async () => {
    try {
      const res = await meAPI()
      console.log(res)
    } catch (error) {
      console.log(error)
    }
  }
  return (
    <>
      <div>
        <h1>Home</h1>
        <button type="submit" onClick={() => check()}>
          check cookie
        </button>
      </div>
    </>
  )
}
