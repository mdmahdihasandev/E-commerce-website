import React from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useSelector } from 'react-redux'
import { selectIsAuthenticated, selectIsCustomer, selectUser } from '../slices/authSlice'

export const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isCustomer = useSelector(selectIsCustomer)
  const user = useSelector(selectUser)
  const location = useLocation()

  if (!isAuthenticated || !user || !isCustomer) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children || <Outlet />
}

export const GuestOnlyRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isCustomer = useSelector(selectIsCustomer)

  if (isAuthenticated && isCustomer) {
    return <Navigate to="/account" replace />
  }

  return children || <Outlet />
}
