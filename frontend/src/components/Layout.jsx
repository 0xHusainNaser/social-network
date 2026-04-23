import './css/Layout.css'
import { Outlet } from "react-router-dom"
import { Sidebar } from "./Sidebar.jsx"

export const Layout = () => {
  return (
    <div className="layout">
      <Sidebar />
      <div className="in-layout">
        <Outlet /> 
      </div>
    </div>
  )
}