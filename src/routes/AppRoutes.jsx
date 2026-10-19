import React, { useState } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import ProtectedRoute from "../components/common/ProtectedRoute";
import RoleRoute from "./RoleRoute";

import Sidebar from "../components/common/Sidebar";
import Header from "../components/common/Header";

import LoginPage from "../pages/LoginPage";
import AdminDashboard from "../pages/AdminDashboard";
import EmployeeDashboard from "../pages/EmployeeDashboard";
import CustomersPage from "../pages/CustomersPage";
import AddCustomerPage from "../pages/AddCustomerPage";
import CustomerDetailPage from "../pages/CustomerDetailPage";
import CollectionsPage from "../pages/CollectionsPage";
import MonthlyCollectionsPage from "../pages/MonthlyCollectionsPage";
import EmployeesPage from "../pages/EmployeesPage";
import AddEmployeePage from "../pages/AddEmployeePage";
import DivisionsPage from "../pages/DivisionsPage";
import ProfilePage from "../pages/ProfilePage";
import ReportsPage from "../pages/ReportsPage";
import NotFoundPage from "../pages/NotFoundPage";

import AdminChangeRequestsPage from "../pages/admin/ChangeRequestsPage";
import EmployeeChangeRequestsPage from "../pages/employee/ChangeRequestsPage";

import CustomerSearchPage from "../pages/employee/CustomerSearchPage";
import CollectionEntryPage from "../pages/employee/CollectionEntryPage";
import MyCollectionsPage from "../pages/employee/MyCollectionsPage";

import BottomNav from "../components/common/BottomNav";

// Shell Layout
const MainLayout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-slate-100 text-slate-900 font-sans overflow-hidden">
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

        <main className="flex-1 overflow-y-auto custom-scrollbar pb-16 md:pb-0">
          <Outlet />
        </main>
      </div>

      <BottomNav />
    </div>
  );
};

// Switch Dashboard based on logged-in user role
const DashboardSwitch = () => {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboard /> : <EmployeeDashboard />;
};

// Switch Change Requests page based on role
const ChangeRequestsSwitch = () => {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminChangeRequestsPage /> : <EmployeeChangeRequestsPage />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Login Routes */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Authenticated Protected Shell */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardSwitch />} />

          {/* Shared Core Routes */}
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/add" element={<AddCustomerPage />} />
          <Route path="/customers/:id" element={<CustomerDetailPage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/collections/daily" element={<CollectionsPage />} />
          <Route path="/collections/monthly" element={<MonthlyCollectionsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/change-requests" element={<ChangeRequestsSwitch />} />

          {/* ADMIN ONLY ROUTES */}
          <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/employees" element={<EmployeesPage />} />
            <Route path="/admin/employees/add" element={<AddEmployeePage />} />
            <Route path="/admin/customers" element={<CustomersPage />} />
            <Route path="/admin/customers/add" element={<AddCustomerPage />} />
            <Route path="/admin/collections" element={<CollectionsPage />} />
            <Route path="/admin/collections/daily" element={<CollectionsPage />} />
            <Route path="/admin/collections/monthly" element={<MonthlyCollectionsPage />} />
            <Route path="/admin/change-requests" element={<AdminChangeRequestsPage />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/employees/add" element={<AddEmployeePage />} />
            <Route path="/divisions" element={<DivisionsPage />} />
            <Route path="/divisions/add" element={<DivisionsPage />} />
            <Route path="/admin/divisions" element={<DivisionsPage />} />
            <Route path="/admin/divisions/add" element={<DivisionsPage />} />
            <Route path="/admin/profile" element={<ProfilePage />} />
          </Route>

          {/* EMPLOYEE ONLY ROUTES */}
          <Route element={<RoleRoute allowedRoles={["EMPLOYEE"]} />}>
            <Route path="/employee" element={<EmployeeDashboard />} />
            <Route path="/employee/customers" element={<CustomerSearchPage />} />
            <Route path="/employee/customers/:id" element={<CustomerDetailPage />} />
            <Route path="/employee/collection" element={<CollectionEntryPage />} />
            <Route path="/employee/collections" element={<MyCollectionsPage />} />
            <Route path="/employee/change-requests" element={<EmployeeChangeRequestsPage />} />
            <Route path="/employee/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRoutes;
