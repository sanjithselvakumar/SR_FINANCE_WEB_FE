import React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useFinance } from "../../context/FinanceContext";
import logoImg from "../../assets/logo.png";
import {
  LayoutDashboard,
  Users,
  Receipt,
  UserCheck,
  LogOut,
  FileEdit,
  PlusCircle
} from "lucide-react";

const Sidebar = ({ isCollapsed }) => {
  const { isAdmin, logout } = useAuth();
  const { settings } = useFinance();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={`hidden md:flex bg-gray-100 text-gray-900 flex-col transition-all duration-300 ease-in-out border-r border-gray-300 z-30 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-gray-300 bg-white">
        <div className="flex items-center gap-3 overflow-hidden">
          <img
            src={logoImg}
            alt="SR FINANCE Logo"
            className="w-10 h-10 rounded-xl object-cover ring-2 ring-blue-600/20 shrink-0"
          />
          {!isCollapsed && (
            <div className="flex flex-col truncate">
              <span className="font-extrabold text-gray-900 tracking-wide text-sm truncate">
                {(settings.companyName || "SR FINANCE").replace(/\s*SERVICES\s*/gi, "").trim()}
              </span>
              <span className="text-[10px] text-blue-700 font-bold tracking-wider uppercase">
                {isAdmin ? "Admin Portal" : "Employee Portal"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation items */}
      <div className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
        {/* Dashboard */}
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              isActive
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
            }`
          }
          title={isCollapsed ? "Dashboard" : undefined}
        >
          <LayoutDashboard className="w-5 h-5 shrink-0" />
          {!isCollapsed && <span>Dashboard</span>}
        </NavLink>

        {/* --- ADMIN MENU --- */}
        {isAdmin ? (
          <>
            {/* Customers */}
            <NavLink
              to="/customers"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive || location.pathname.startsWith("/admin/customers")
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`
              }
              title={isCollapsed ? "Customers" : undefined}
            >
              <Users className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>Customers</span>}
            </NavLink>

            {/* Employees */}
            <NavLink
              to="/employees"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive || location.pathname.startsWith("/admin/employees")
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`
              }
              title={isCollapsed ? "Employees" : undefined}
            >
              <UserCheck className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>Employees</span>}
            </NavLink>

            {/* Collections */}
            <NavLink
              to="/collections"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive || location.pathname.startsWith("/admin/collections")
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`
              }
              title={isCollapsed ? "Collections" : undefined}
            >
              <Receipt className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>Collections</span>}
            </NavLink>

            {/* Change Requests */}
            <NavLink
              to="/change-requests"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive || location.pathname.startsWith("/admin/change-requests")
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`
              }
              title={isCollapsed ? "Change Requests" : undefined}
            >
              <FileEdit className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>Change Requests</span>}
            </NavLink>
          </>
        ) : (
          /* --- EMPLOYEE MENU --- */
          <>
            {/* Find Customer */}
            <NavLink
              to="/employee/customers"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive || location.pathname.startsWith("/employee/customers")
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`
              }
              title={isCollapsed ? "Find Customer" : undefined}
            >
              <Users className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>Find Customer</span>}
            </NavLink>

            {/* Add Collection */}
            <NavLink
              to="/employee/collection"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive || location.pathname === "/employee/collection"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`
              }
              title={isCollapsed ? "Add Collection" : undefined}
            >
              <PlusCircle className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>Add Collection</span>}
            </NavLink>

            {/* My Collections */}
            <NavLink
              to="/employee/collections"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive || location.pathname.startsWith("/employee/collections")
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`
              }
              title={isCollapsed ? "My Collections" : undefined}
            >
              <Receipt className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>My Collections</span>}
            </NavLink>

            {/* Change Requests */}
            <NavLink
              to="/employee/change-requests"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive || location.pathname.startsWith("/employee/change-requests")
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                }`
              }
              title={isCollapsed ? "Change Requests" : undefined}
            >
              <FileEdit className="w-5 h-5 shrink-0" />
              {!isCollapsed && <span>Change Requests</span>}
            </NavLink>
          </>
        )}
      </div>

      {/* Logout Footer */}
      <div className="p-3 border-t border-gray-300 bg-white">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 px-3 py-2.5 rounded-xl text-xs font-extrabold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-all"
          title={isCollapsed ? "Logout" : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
