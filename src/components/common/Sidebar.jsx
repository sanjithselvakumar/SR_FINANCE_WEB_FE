import React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useFinance } from "../../context/FinanceContext";
import {
  Home,
  Users,
  UserPlus,
  Receipt,
  UserCheck,
  LogOut,
  FileEdit,
  BarChart3,
  Building2,
  PlusCircle,
  User,
  Calendar,
  CalendarDays,
  ChevronDown,
  ChevronLeft
} from "lucide-react";

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const { isAdmin, logout } = useAuth();
  const { settings } = useFinance();
  const navigate = useNavigate();
  const location = useLocation();

  const isCustomerActive =
    location.pathname.startsWith("/customers") ||
    location.pathname.startsWith("/admin/customers");

  const [isCustomersOpen, setIsCustomersOpen] = React.useState(isCustomerActive);
  const [collapsedCustomerDropdownOpen, setCollapsedCustomerDropdownOpen] = React.useState(false);

  React.useEffect(() => {
    if (isCustomerActive) {
      setIsCustomersOpen(true);
    }
  }, [isCustomerActive]);

  const isEmployeeActive =
    location.pathname.startsWith("/employees") ||
    location.pathname.startsWith("/admin/employees");

  const [isEmployeesOpen, setIsEmployeesOpen] = React.useState(isEmployeeActive);
  const [collapsedEmployeeDropdownOpen, setCollapsedEmployeeDropdownOpen] = React.useState(false);

  React.useEffect(() => {
    if (isEmployeeActive) {
      setIsEmployeesOpen(true);
    }
  }, [isEmployeeActive]);

  const isDivisionActive =
    location.pathname.startsWith("/divisions") ||
    location.pathname.startsWith("/admin/divisions");

  const isCollectionActive =
    location.pathname.startsWith("/collections") ||
    location.pathname.startsWith("/admin/collections");

  const [isCollectionsOpen, setIsCollectionsOpen] = React.useState(isCollectionActive);
  const [collapsedDropdownOpen, setCollapsedDropdownOpen] = React.useState(false);

  React.useEffect(() => {
    if (isCollectionActive) {
      setIsCollectionsOpen(true);
    }
  }, [isCollectionActive]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      className={`hidden md:flex bg-white text-gray-900 flex-col transition-all duration-300 ease-in-out border-r border-gray-100 z-30 shadow-[0_0_24px_rgba(0,0,0,0.03)] ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header: Exactly as in reference image */}
      <div className="p-4 flex items-center justify-between border-b border-gray-100 bg-white">
        <div className="flex items-center gap-3 overflow-hidden">
          {settings?.companyLogo ? (
            <div className="w-11 h-11 rounded-2xl border border-gray-200/80 bg-white p-1 flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
              <img
                src={settings.companyLogo}
                alt="Company Logo"
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-11 h-11 rounded-2xl bg-[#2563EB] flex items-center justify-center text-white font-black text-base shadow-sm shrink-0">
              SF
            </div>
          )}
          {!isCollapsed && (
            <div className="flex flex-col truncate">
              <span className="font-extrabold text-gray-900 tracking-tight text-sm truncate">
                {(settings.companyName || "SR FINANCE").replace(/\s*SERVICES\s*/gi, "").trim()}
              </span>
              <span className="text-xs text-gray-400 font-medium">
                {isAdmin ? "Admin Portal" : "Employee Portal"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation items */}
      <div className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
        {/* Dashboard / Home */}
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
              isActive
                ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
            }`
          }
          title={isCollapsed ? "Home" : undefined}
        >
          <Home className="w-5 h-5 text-[#2563EB] shrink-0" />
          {!isCollapsed && <span>Home</span>}
        </NavLink>

        {/* --- ADMIN MENU --- */}
        {isAdmin ? (
          <>
            {/* Collections Dropdown Menu (Daily & Monthly) */}
            {!isCollapsed ? (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setIsCollectionsOpen(!isCollectionsOpen)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm transition-all cursor-pointer ${
                    isCollectionActive
                      ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold"
                      : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <Receipt className="w-5 h-5 text-blue-500 shrink-0" />
                    <span>Collections</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                      isCollectionsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isCollectionsOpen && (
                  <div className="pl-3.5 space-y-1 pt-1 border-l-2 border-blue-100 ml-4 animate-in fade-in slide-in-from-top-1 duration-150">
                    <NavLink
                      to="/collections"
                      end
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                          isActive ||
                          location.pathname === "/collections/daily" ||
                          location.pathname === "/admin/collections" ||
                          location.pathname === "/admin/collections/daily"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-extrabold shadow-xs"
                            : "border border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium"
                        }`
                      }
                    >
                      <Calendar className="w-4 h-4 text-blue-500 shrink-0" />
                      <span>Daily Collection</span>
                    </NavLink>

                    <NavLink
                      to="/collections/monthly"
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                          isActive ||
                          location.pathname.startsWith("/admin/collections/monthly") ||
                          location.pathname.startsWith("/collections/monthly")
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-extrabold shadow-xs"
                            : "border border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium"
                        }`
                      }
                    >
                      <CalendarDays className="w-4 h-4 text-indigo-500 shrink-0" />
                      <span>Monthly Collection</span>
                    </NavLink>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCollapsedDropdownOpen(!collapsedDropdownOpen)}
                  className={`w-full flex items-center justify-center p-3 rounded-2xl text-sm transition-all cursor-pointer ${
                    isCollectionActive
                      ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8]"
                      : "border border-transparent text-gray-700 hover:bg-gray-50"
                  }`}
                  title="Collections (Daily & Monthly)"
                >
                  <Receipt className="w-5 h-5 text-blue-500 shrink-0" />
                </button>

                {collapsedDropdownOpen && (
                  <div
                    className="absolute left-full top-0 ml-3 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-left-2"
                    onMouseLeave={() => setCollapsedDropdownOpen(false)}
                  >
                    <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase text-gray-400 border-b border-gray-100 mb-1">
                      Collections
                    </div>
                    <NavLink
                      to="/collections"
                      end
                      onClick={() => setCollapsedDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                          isActive ||
                          location.pathname === "/collections/daily" ||
                          location.pathname === "/admin/collections"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-bold"
                            : "text-gray-700 hover:bg-gray-50 font-medium"
                        }`
                      }
                    >
                      <Calendar className="w-4 h-4 text-blue-500" />
                      <span>Daily Collection</span>
                    </NavLink>
                    <NavLink
                      to="/collections/monthly"
                      onClick={() => setCollapsedDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all mt-1 ${
                          isActive || location.pathname.startsWith("/collections/monthly")
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-bold"
                            : "text-gray-700 hover:bg-gray-50 font-medium"
                        }`
                      }
                    >
                      <CalendarDays className="w-4 h-4 text-indigo-500" />
                      <span>Monthly Collection</span>
                    </NavLink>
                  </div>
                )}
              </div>
            )}

            {/* Customers Dropdown Menu (Add Customers & View Customers) */}
            {!isCollapsed ? (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setIsCustomersOpen(!isCustomersOpen)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm transition-all cursor-pointer ${
                    isCustomerActive
                      ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold"
                      : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <Users className="w-5 h-5 text-rose-500 shrink-0" />
                    <span>Customers</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                      isCustomersOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isCustomersOpen && (
                  <div className="pl-3.5 space-y-1 pt-1 border-l-2 border-blue-100 ml-4 animate-in fade-in slide-in-from-top-1 duration-150">
                    <NavLink
                      to="/customers/add"
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                          isActive ||
                          location.pathname === "/customers/add" ||
                          location.pathname === "/admin/customers/add"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-extrabold shadow-xs"
                            : "border border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium"
                        }`
                      }
                    >
                      <UserPlus className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Add Customers</span>
                    </NavLink>

                    <NavLink
                      to="/customers"
                      end
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                          (isActive ||
                            location.pathname === "/admin/customers" ||
                            (location.pathname.startsWith("/customers/") &&
                              location.pathname !== "/customers/add" &&
                              location.pathname !== "/admin/customers/add")) &&
                          location.pathname !== "/customers/add" &&
                          location.pathname !== "/admin/customers/add"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-extrabold shadow-xs"
                            : "border border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium"
                        }`
                      }
                    >
                      <Users className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>View Customers</span>
                    </NavLink>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCollapsedCustomerDropdownOpen(!collapsedCustomerDropdownOpen)}
                  className={`w-full flex items-center justify-center p-3 rounded-2xl text-sm transition-all cursor-pointer ${
                    isCustomerActive
                      ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8]"
                      : "border border-transparent text-gray-700 hover:bg-gray-50"
                  }`}
                  title="Customers (Add & View)"
                >
                  <Users className="w-5 h-5 text-rose-500 shrink-0" />
                </button>

                {collapsedCustomerDropdownOpen && (
                  <div
                    className="absolute left-full top-0 ml-3 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-left-2"
                    onMouseLeave={() => setCollapsedCustomerDropdownOpen(false)}
                  >
                    <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase text-gray-400 border-b border-gray-100 mb-1">
                      Customers
                    </div>
                    <NavLink
                      to="/customers/add"
                      onClick={() => setCollapsedCustomerDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                          isActive ||
                          location.pathname === "/customers/add" ||
                          location.pathname === "/admin/customers/add"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-bold"
                            : "text-gray-700 hover:bg-gray-50 font-medium"
                        }`
                      }
                    >
                      <UserPlus className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Add Customers</span>
                    </NavLink>
                    <NavLink
                      to="/customers"
                      end
                      onClick={() => setCollapsedCustomerDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all mt-1 ${
                          (isActive ||
                            location.pathname === "/admin/customers" ||
                            (location.pathname.startsWith("/customers/") &&
                              location.pathname !== "/customers/add" &&
                              location.pathname !== "/admin/customers/add")) &&
                          location.pathname !== "/customers/add" &&
                          location.pathname !== "/admin/customers/add"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-bold"
                            : "text-gray-700 hover:bg-gray-50 font-medium"
                        }`
                      }
                    >
                      <Users className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>View Customers</span>
                    </NavLink>
                  </div>
                )}
              </div>
            )}

            {/* Employees Dropdown Menu (Add Employee & View Employees) */}
            {isAdmin && (!isCollapsed ? (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setIsEmployeesOpen(!isEmployeesOpen)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm transition-all cursor-pointer ${
                    isEmployeeActive
                      ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold"
                      : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <UserCheck className="w-5 h-5 text-indigo-600 shrink-0" />
                    <span>Employees</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                      isEmployeesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isEmployeesOpen && (
                  <div className="pl-3.5 space-y-1 pt-1 border-l-2 border-blue-100 ml-4 animate-in fade-in slide-in-from-top-1 duration-150">
                    <NavLink
                      to="/employees/add"
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                          isActive ||
                          location.pathname === "/employees/add" ||
                          location.pathname === "/admin/employees/add"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-extrabold shadow-xs"
                            : "border border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium"
                        }`
                      }
                    >
                      <UserPlus className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Add Employee</span>
                    </NavLink>

                    <NavLink
                      to="/employees"
                      end
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                          (isActive ||
                            location.pathname === "/admin/employees" ||
                            (location.pathname.startsWith("/employees/") &&
                              location.pathname !== "/employees/add" &&
                              location.pathname !== "/admin/employees/add")) &&
                          location.pathname !== "/employees/add" &&
                          location.pathname !== "/admin/employees/add"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-extrabold shadow-xs"
                            : "border border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-medium"
                        }`
                      }
                    >
                      <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span>View Employees</span>
                    </NavLink>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCollapsedEmployeeDropdownOpen(!collapsedEmployeeDropdownOpen)}
                  className={`w-full flex items-center justify-center p-3 rounded-2xl text-sm transition-all cursor-pointer ${
                    isEmployeeActive
                      ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8]"
                      : "border border-transparent text-gray-700 hover:bg-gray-50"
                  }`}
                  title="Employees (Add & View)"
                >
                  <UserCheck className="w-5 h-5 text-indigo-600 shrink-0" />
                </button>

                {collapsedEmployeeDropdownOpen && (
                  <div
                    className="absolute left-full top-0 ml-3 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-left-2"
                    onMouseLeave={() => setCollapsedEmployeeDropdownOpen(false)}
                  >
                    <div className="px-3 py-1.5 text-[11px] font-extrabold uppercase text-gray-400 border-b border-gray-100 mb-1">
                      Employees
                    </div>
                    <NavLink
                      to="/employees/add"
                      onClick={() => setCollapsedEmployeeDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                          isActive ||
                          location.pathname === "/employees/add" ||
                          location.pathname === "/admin/employees/add"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-bold"
                            : "text-gray-700 hover:bg-gray-50 font-medium"
                        }`
                      }
                    >
                      <UserPlus className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Add Employee</span>
                    </NavLink>
                    <NavLink
                      to="/employees"
                      end
                      onClick={() => setCollapsedEmployeeDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all mt-1 ${
                          (isActive ||
                            location.pathname === "/admin/employees" ||
                            (location.pathname.startsWith("/employees/") &&
                              location.pathname !== "/employees/add" &&
                              location.pathname !== "/admin/employees/add")) &&
                          location.pathname !== "/employees/add" &&
                          location.pathname !== "/admin/employees/add"
                            ? "border border-blue-500 bg-blue-50 text-blue-700 font-bold"
                            : "text-gray-700 hover:bg-gray-50 font-medium"
                        }`
                      }
                    >
                      <UserCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span>View Employees</span>
                    </NavLink>
                  </div>
                )}
              </div>
            ))}

            {/* Division (Admin Only) */}
            {isAdmin && (
              <NavLink
                to="/admin/divisions"
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
                    isActive ||
                    location.pathname === "/divisions" ||
                    location.pathname.startsWith("/admin/divisions")
                      ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                      : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                  }`
                }
                title={isCollapsed ? "Division" : undefined}
              >
                <Building2 className="w-5 h-5 text-emerald-600 shrink-0" />
                {!isCollapsed && <span>Division</span>}
              </NavLink>
            )}

            {/* Change Requests */}
            <NavLink
              to="/change-requests"
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
                  isActive || location.pathname.startsWith("/admin/change-requests")
                    ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                    : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                }`
              }
              title={isCollapsed ? "Change Requests" : undefined}
            >
              <FileEdit className="w-5 h-5 text-amber-500 shrink-0" />
              {!isCollapsed && <span>Change Requests</span>}
            </NavLink>

            {/* Reports (Admin Only) */}
            {isAdmin && (
              <NavLink
                to="/reports"
                className={({ isActive }) =>
                  `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
                    isActive || location.pathname.startsWith("/reports") || location.pathname.startsWith("/admin/reports")
                      ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                      : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                  }`
                }
                title={isCollapsed ? "Reports" : undefined}
              >
                <BarChart3 className="w-5 h-5 text-indigo-500 shrink-0" />
                {!isCollapsed && <span>Reports</span>}
              </NavLink>
            )}

            {/* Profile */}
            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
                  isActive || location.pathname === "/profile" || location.pathname.startsWith("/admin/profile")
                    ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                    : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                }`
              }
              title={isCollapsed ? "Profile" : undefined}
            >
              <User className="w-5 h-5 text-blue-600 shrink-0" />
              {!isCollapsed && <span>Profile</span>}
            </NavLink>
          </>
        ) : (
          /* --- EMPLOYEE MENU --- */
          <>
            {/* Add Collection */}
            <NavLink
              to="/employee/collection"
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
                  isActive || location.pathname === "/employee/collection"
                    ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                    : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                }`
              }
              title={isCollapsed ? "Add Collection" : undefined}
            >
              <PlusCircle className="w-5 h-5 text-emerald-500 shrink-0" />
              {!isCollapsed && <span>Add Collection</span>}
            </NavLink>

            {/* My Collections */}
            <NavLink
              to="/employee/collections"
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
                  isActive || location.pathname.startsWith("/employee/collections")
                    ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                    : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                }`
              }
              title={isCollapsed ? "My Collections" : undefined}
            >
              <Receipt className="w-5 h-5 text-blue-500 shrink-0" />
              {!isCollapsed && <span>My Collections</span>}
            </NavLink>

            {/* Find Customer */}
            <NavLink
              to="/employee/customers"
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
                  isActive || location.pathname.startsWith("/employee/customers")
                    ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                    : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                }`
              }
              title={isCollapsed ? "Find Customer" : undefined}
            >
              <Users className="w-5 h-5 text-rose-500 shrink-0" />
              {!isCollapsed && <span>Find Customer</span>}
            </NavLink>

            {/* Change Requests */}
            <NavLink
              to="/employee/change-requests"
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
                  isActive || location.pathname.startsWith("/employee/change-requests")
                    ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                    : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                }`
              }
              title={isCollapsed ? "Change Requests" : undefined}
            >
              <FileEdit className="w-5 h-5 text-amber-500 shrink-0" />
              {!isCollapsed && <span>Change Requests</span>}
            </NavLink>

            {/* Profile */}
            <NavLink
              to="/employee/profile"
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-3.5 py-2.5 rounded-2xl text-sm transition-all duration-150 ${
                  isActive || location.pathname === "/employee/profile" || location.pathname === "/profile"
                    ? "border border-[#2563EB] bg-[#F0F6FF] text-[#1D4ED8] font-semibold shadow-xs"
                    : "border border-transparent text-[#1F2937] hover:text-[#111827] hover:bg-gray-50/90 font-medium"
                }`
              }
              title={isCollapsed ? "Profile" : undefined}
            >
              <User className="w-5 h-5 text-indigo-600 shrink-0" />
              {!isCollapsed && <span>Profile</span>}
            </NavLink>
          </>
        )}
      </div>

      {/* Bottom Section: Collapse & Logout (as shown in image) */}
      <div className="p-3 border-t border-gray-100 bg-white space-y-1 mt-auto">
        {setIsCollapsed && (
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-all cursor-pointer"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            <ChevronLeft
              className={`w-4 h-4 text-gray-500 shrink-0 transition-transform duration-200 ${
                isCollapsed ? "rotate-180" : ""
              }`}
            />
            {!isCollapsed && <span>Collapse</span>}
          </button>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-2xl text-xs font-bold text-rose-600 hover:bg-rose-50/80 transition-all cursor-pointer"
          title={isCollapsed ? "Logout" : undefined}
        >
          <LogOut className="w-4 h-4 shrink-0 text-rose-600" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
