import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { meAPI, logoutAPI } from '../api/auth.js'


export const Home = () => {
  const check = async () => {
    try {
      const res = await logoutAPI()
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
          LOG OUT
        </button>
      </div>
    </>
  )
}
