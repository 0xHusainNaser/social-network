import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { meAPI, logoutAPI } from '../api/auth.js'
import { CreatePost } from '../components/CreatePost.jsx'
import { ViewPost } from '../components/ViewPost.jsx'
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
        <CreatePost />
        <ViewPost/>
        <button type="submit" onClick={() => check()}>
          LOG OUT
        </button>
      </div>
    </>
  )
}
