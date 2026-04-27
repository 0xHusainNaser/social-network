import './css/Layout.css'
import { Outlet } from "react-router-dom"
import { Sidebar } from "./Sidebar.jsx"
import { useEffect } from 'react'

export const Layout = ({user, setUser}) => {
  return (
    <div className="layout">
      <Sidebar user={user} setUser={setUser} />
      <div className="in-layout">
        <Outlet /> 
      </div>
    </div>
  )
}