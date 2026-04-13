import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { isAuthenticated } from '../utils/auth.js'

const PrivateRouting = ({ allowedRoles }) => {

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default PrivateRouting