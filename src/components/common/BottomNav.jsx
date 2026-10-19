import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Receipt,
  Users,
  UserCheck,
  User,
  FileEdit
} from "lucide-react";

const BottomNav = () => {
  const { isAdmin } = useAuth();
  const location = useLocation();

  const isCollectionsActive = isAdmin
    ? location.pathname.startsWith("/collections") || location.pathname.startsWith("/admin/collections")
    : location.pathname.startsWith("/employee/collections");

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-1.5 z-40 shadow-lg flex items-center justify-around">
      <NavLink
        to="/dashboard"
        className={({ isActive }) =>
          `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold transition-all ${
            isActive ? "text-blue-600 font-bold" : "text-gray-500 hover:text-gray-900"
          }`
        }
      >
        <LayoutDashboard className="w-5 h-5" />
        <span>Dashboard</span>
      </NavLink>

      <NavLink
        to={isAdmin ? "/collections" : "/employee/collections"}
        className={() =>
          `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold transition-all ${
            isCollectionsActive ? "text-blue-600 font-bold" : "text-gray-500 hover:text-gray-900"
          }`
        }
      >
        <Receipt className="w-5 h-5" />
        <span>Collections</span>
      </NavLink>

      <NavLink
        to={isAdmin ? "/customers" : "/employee/customers"}
        className={({ isActive }) =>
          `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold transition-all ${
            isActive ? "text-blue-600 font-bold" : "text-gray-500 hover:text-gray-900"
          }`
        }
      >
        <Users className="w-5 h-5" />
        <span>Customers</span>
      </NavLink>

      {isAdmin ? (
        <NavLink
          to="/employees"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold transition-all ${
              isActive ? "text-blue-600 font-bold" : "text-gray-500 hover:text-gray-900"
            }`
          }
        >
          <UserCheck className="w-5 h-5" />
          <span>Employees</span>
        </NavLink>
      ) : (
        <NavLink
          to="/employee/change-requests"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold transition-all ${
              isActive ? "text-blue-600 font-bold" : "text-gray-500 hover:text-gray-900"
            }`
          }
        >
          <FileEdit className="w-5 h-5" />
          <span>Requests</span>
        </NavLink>
      )}

      {!isAdmin && (
        <NavLink
          to="/employee/profile"
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-extrabold transition-all ${
              isActive || location.pathname === "/profile" || location.pathname === "/employee/profile"
                ? "text-blue-600 font-bold"
                : "text-gray-500 hover:text-gray-900"
            }`
          }
        >
          <User className="w-5 h-5" />
          <span>Profile</span>
        </NavLink>
      )}
    </nav>
  );
};

export default BottomNav;
