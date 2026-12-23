import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Each app section is its own chunk: a user never downloads admin/vendor/worker code
const UserRoutes = lazy(() => import('../modules/user/routes'));
const VendorRoutes = lazy(() => import('../modules/vendor/routes'));
const WorkerRoutes = lazy(() => import('../modules/worker/routes'));
const AdminRoutes = lazy(() => import('../modules/admin/routes'));
const LandingPage = lazy(() => import('../modules/landing/pages/LandingPage'));
const PrivacyPolicyPage = lazy(() => import('../components/common/PrivacyPolicyPage'));

const RouteFallback = () => (
  <div className="flex min-h-screen items-center justify-center">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-teal-600" />
  </div>
);

const AppRoutes = () => {
  return (
    <Suspense fallback={<RouteFallback />}>
    <Routes>
      {/* Landing Page */}
      <Route path="/Home" element={<LandingPage />} />
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage audience="all" />} />

      {/* Redirect Root Slash to User App */}
      <Route path="/" element={<Navigate to="/user" replace />} />

      {/* User Routes */}
      <Route path="/user/*" element={<UserRoutes />} />

      {/* Vendor Routes */}
      <Route path="/vendor/*" element={<VendorRoutes />} />

      {/* Worker Routes */}
      <Route path="/worker/*" element={<WorkerRoutes />} />

      {/* Admin Routes */}
      <Route path="/admin/*" element={<AdminRoutes />} />
    </Routes>
    </Suspense>
  );
};

export default AppRoutes;

