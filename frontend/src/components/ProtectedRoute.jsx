import { use } from "react"
import { Navigate } from "react-router-dom"

export const ProtectedRoute = ({ isAuthenticated, children }) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return children
}