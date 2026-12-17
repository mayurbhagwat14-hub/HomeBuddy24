import React, { useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const STORAGE_KEYS = {
  user: { token: 'accessToken', refresh: 'refreshToken', data: 'userData' },
  vendor: { token: 'vendorAccessToken', refresh: 'vendorRefreshToken', data: 'vendorData' },
  worker: { token: 'workerAccessToken', refresh: 'workerRefreshToken', data: 'workerData' },
  admin: { token: 'adminAccessToken', refresh: 'adminRefreshToken', data: 'adminData' },
};

const DEFAULT_REDIRECTS = {
  user: '/user/login',
  vendor: '/vendor/login',
  worker: '/worker/login',
  admin: '/admin/login',
};

const read = (key) => sessionStorage.getItem(key) || localStorage.getItem(key);

const clearSession = ({ token, refresh, data }) => {
  [token, refresh, data].forEach((k) => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  });
};

/**
 * Synchronous auth check (only reads storage), so no loading screen is
 * rendered between page navigations.
 */
const checkAuth = (userType) => {
  const keys = STORAGE_KEYS[userType] || STORAGE_KEYS.user;
  const token = read(keys.token);
  const refreshToken = read(keys.refresh);
  const userData = read(keys.data);

  if (!token || !userData) return false;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;

    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    const now = Math.floor(Date.now() / 1000);

    if (!payload.exp || payload.exp > now) return true;

    // Access token expired: the axios interceptor will refresh it on the first request
    if (refreshToken) return true;

    // Expired and no way to refresh
    clearSession(keys);
    return false;
  } catch (error) {
    console.error('Token validation error:', error);
    return false;
  }
};

/**
 * Protected Route Component
 * Checks if user is authenticated before allowing access
 */
const ProtectedRoute = ({ children, userType = 'user', redirectTo = null }) => {
  const location = useLocation();
  const isAuthenticated = useMemo(() => checkAuth(userType), [userType, location.pathname]);

  if (!isAuthenticated) {
    const redirectPath = redirectTo || DEFAULT_REDIRECTS[userType] || '/user/login';
    return <Navigate to={redirectPath} state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
