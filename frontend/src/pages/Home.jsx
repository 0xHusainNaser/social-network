import { use, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { PagePosts } from '../components/PagePosts.jsx'

import './css/Home.css'

export const Home = ({user, setUser}) => {
  
  return (
    <>
      <div id='home'>
        <PagePosts user={user} />
      </div>
    </>
  )
}
