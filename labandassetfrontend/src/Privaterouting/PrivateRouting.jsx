import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import {
  getDefaultDashboardRoute,
  getUserRole,
  getUserStatus,
  isAuthenticated,
} from '../utils/auth.js'

const PrivateRouting = ({ allowedRoles }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/" replace />
  }

  const userRole = getUserRole()

  if (!userRole) {
    return <Navigate to="/" replace />
  }

  const userStatus = getUserStatus()

  if (userRole === "faculty" && userStatus !== "approved") {
    return <Navigate to="/" replace />
  }

  if (allowedRoles?.length && !allowedRoles.includes(userRole)) {
    return <Navigate to={getDefaultDashboardRoute(userRole)} replace />
  }

  return <Outlet />
}

export default PrivateRouting
