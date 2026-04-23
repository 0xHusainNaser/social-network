import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { meAPI, logoutAPI } from '../api/auth.js'
import { PagePosts } from '../components/PagePosts.jsx'

import './css/Home.css'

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
      <div id='home'>
        <PagePosts />
        <button type="submit" onClick={() => check()}>
          LOG OUT
        </button>
      </div>
    </>
  )
}
