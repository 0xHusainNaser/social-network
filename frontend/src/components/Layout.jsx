import { Outlet } from "react-router-dom"
import { Sidebar } from "./Sidebar.jsx"

export const Layout = () => {
  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <div style={{ flex: 1 }}>
        <Outlet /> 
      </div>
    </div>
  )
}