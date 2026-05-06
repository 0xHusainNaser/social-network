import './css/Layout.css'
import { Outlet } from "react-router-dom"
import { Sidebar } from "./Sidebar.jsx"
import { useContext, useEffect } from 'react'
import { GlobalContext } from './GlobalContext.jsx'

export const Layout = ({user, setUser}) => {
  useContext(GlobalContext)
  return (
    <div className="layout">
      <Sidebar user={user} setUser={setUser} />
      <div className="in-layout">
        <Outlet /> 
      </div>
    </div>
  )
}