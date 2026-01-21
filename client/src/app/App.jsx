import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "../auth/AuthProvider";
import ProtectedRoute from "../auth/ProtectedRoute";
import AppShell from "../components/AppShell";

import HomePage from "../pages/common/HomePage";
import RegisterPage from "../pages/auth/RegisterPage";
import LoginPage from "../pages/auth/LoginPage";
import PendingApprovalPage from "../pages/auth/PendingApprovalPage";
import DashboardRouter from "../pages/common/DashboardRouter";

import PackagesListPage from "../pages/packages/PackagesListPage";
import PackageDetailPage from "../pages/packages/PackageDetailPage";
import ProductsListPage from "../pages/products/ProductsListPage";
import ProductDetailPage from "../pages/products/ProductDetailPage";
import EventsPage from "../pages/events/EventsPage";

import CustomerDashboard from "../pages/customer/CustomerDashboard";
import ProviderDashboard from "../pages/provider/ProviderDashboard";
import PractitionerDashboard from "../pages/practitioner/PractitionerDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" />
        <Routes>
          <Route
            path="/"
            element={
              <AppShell>
                <HomePage />
              </AppShell>
            }
          />

          <Route
            path="/register"
            element={
              <AppShell>
                <RegisterPage />
              </AppShell>
            }
          />

          <Route
            path="/register/customer"
            element={
              <AppShell>
              </AppShell>
            }
          />

          <Route
            path="/register/provider"
            element={
              <ProtectedRoute>
                <AppShell>
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/register/practitioner"
            element={
              <ProtectedRoute>
                <AppShell>
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/login/:role"
            element={
              <AppShell>
                <LoginPage />
              </AppShell>
            }
          />

          <Route
            path="/pending-approval"
            element={
              <AppShell>
                <PendingApprovalPage />
              </AppShell>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppShell>
                  <DashboardRouter />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/customer"
            element={
              <ProtectedRoute allowRoles={["customer"]}>
                <AppShell>
                  <CustomerDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/provider"
            element={
              <ProtectedRoute allowRoles={["provider"]}>
                <AppShell>
                  <ProviderDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/practitioner"
            element={
              <ProtectedRoute allowRoles={["practitioner"]}>
                <AppShell>
                  <PractitionerDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute allowRoles={["admin"]}>
                <AppShell>
                  <AdminDashboard />
                </AppShell>
              </ProtectedRoute>
            }
          />

          <Route
            path="/packages"
            element={
              <AppShell>
                <PackagesListPage />
              </AppShell>
            }
          />
          <Route
            path="/packages/:id"
            element={
              <AppShell>
                <PackageDetailPage />
              </AppShell>
            }
          />

          <Route
            path="/products"
            element={
              <AppShell>
                <ProductsListPage />
              </AppShell>
            }
          />
          <Route
            path="/products/:id"
            element={
              <AppShell>
                <ProductDetailPage />
              </AppShell>
            }
          />

          <Route
            path="/events"
            element={
              <AppShell>
                <EventsPage />
              </AppShell>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
