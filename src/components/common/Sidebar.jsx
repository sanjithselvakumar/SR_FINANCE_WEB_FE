import React from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useFinance } from "../../context/FinanceContext";
import logoImg from "../../assets/logo.png";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Receipt,
  UserCheck,
  LogOut,
  FileEdit,
  PlusCircle,
  Calendar,
  CalendarDays,
  ChevronDown
} from "lucide-react";

const Sidebar = ({ isCollapsed }) => {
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
            {/* Customers Dropdown Menu (Add Customers & View Customers) */}
            {!isCollapsed ? (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setIsCustomersOpen(!isCustomersOpen)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isCustomerActive
                      ? "bg-blue-50 text-blue-800 border border-blue-200"
                      : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Users className={`w-5 h-5 shrink-0 ${isCustomerActive ? "text-blue-600" : "text-gray-600"}`} />
                    <span>Customers</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                      isCustomersOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isCustomersOpen && (
                  <div className="pl-3 space-y-1 pt-1 border-l-2 border-blue-200 ml-4 animate-in fade-in slide-in-from-top-1 duration-150">
                    <NavLink
                      to="/customers/add"
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          isActive ||
                          location.pathname === "/customers/add" ||
                          location.pathname === "/admin/customers/add"
                            ? "bg-blue-600 text-white shadow-xs font-extrabold"
                            : "text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                        }`
                      }
                    >
                      <UserPlus className="w-4 h-4 shrink-0" />
                      <span>Add Customers</span>
                    </NavLink>

                    <NavLink
                      to="/customers"
                      end
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          (isActive ||
                            location.pathname === "/admin/customers" ||
                            (location.pathname.startsWith("/customers/") &&
                              location.pathname !== "/customers/add" &&
                              location.pathname !== "/admin/customers/add")) &&
                          location.pathname !== "/customers/add" &&
                          location.pathname !== "/admin/customers/add"
                            ? "bg-blue-600 text-white shadow-xs font-extrabold"
                            : "text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                        }`
                      }
                    >
                      <Users className="w-4 h-4 shrink-0" />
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
                  className={`w-full flex items-center justify-center p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isCustomerActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                      : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                  }`}
                  title="Customers (Add & View)"
                >
                  <Users className="w-5 h-5 shrink-0" />
                </button>

                {collapsedCustomerDropdownOpen && (
                  <div
                    className="absolute left-full top-0 ml-3 w-52 bg-white border border-gray-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-left-2"
                    onMouseLeave={() => setCollapsedCustomerDropdownOpen(false)}
                  >
                    <div className="px-3 py-1 text-[10px] font-extrabold uppercase text-gray-500 border-b border-gray-100 mb-1">
                      Customers
                    </div>
                    <NavLink
                      to="/customers/add"
                      onClick={() => setCollapsedCustomerDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          isActive ||
                          location.pathname === "/customers/add" ||
                          location.pathname === "/admin/customers/add"
                            ? "bg-blue-600 text-white font-extrabold"
                            : "text-gray-700 hover:bg-gray-100"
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
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all mt-1 ${
                          (isActive ||
                            location.pathname === "/admin/customers" ||
                            (location.pathname.startsWith("/customers/") &&
                              location.pathname !== "/customers/add" &&
                              location.pathname !== "/admin/customers/add")) &&
                          location.pathname !== "/customers/add" &&
                          location.pathname !== "/admin/customers/add"
                            ? "bg-blue-600 text-white font-extrabold"
                            : "text-gray-700 hover:bg-gray-100"
                        }`
                      }
                    >
                      <Users className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>View Customers</span>
                    </NavLink>
                  </div>
                )}
              </div>
            )}

            {/* Employees Dropdown Menu (Add Employee & View Employees) */}
            {!isCollapsed ? (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setIsEmployeesOpen(!isEmployeesOpen)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isEmployeeActive
                      ? "bg-blue-50 text-blue-800 border border-blue-200"
                      : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <UserCheck className={`w-5 h-5 shrink-0 ${isEmployeeActive ? "text-blue-600" : "text-gray-600"}`} />
                    <span>Employees</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                      isEmployeesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isEmployeesOpen && (
                  <div className="pl-3 space-y-1 pt-1 border-l-2 border-blue-200 ml-4 animate-in fade-in slide-in-from-top-1 duration-150">
                    <NavLink
                      to="/employees/add"
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          isActive ||
                          location.pathname === "/employees/add" ||
                          location.pathname === "/admin/employees/add"
                            ? "bg-blue-600 text-white shadow-xs font-extrabold"
                            : "text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                        }`
                      }
                    >
                      <UserPlus className="w-4 h-4 shrink-0" />
                      <span>Add Employee</span>
                    </NavLink>

                    <NavLink
                      to="/employees"
                      end
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          (isActive ||
                            location.pathname === "/admin/employees" ||
                            (location.pathname.startsWith("/employees/") &&
                              location.pathname !== "/employees/add" &&
                              location.pathname !== "/admin/employees/add")) &&
                          location.pathname !== "/employees/add" &&
                          location.pathname !== "/admin/employees/add"
                            ? "bg-blue-600 text-white shadow-xs font-extrabold"
                            : "text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                        }`
                      }
                    >
                      <UserCheck className="w-4 h-4 shrink-0" />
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
                  className={`w-full flex items-center justify-center p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isEmployeeActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                      : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                  }`}
                  title="Employees (Add & View)"
                >
                  <UserCheck className="w-5 h-5 shrink-0" />
                </button>

                {collapsedEmployeeDropdownOpen && (
                  <div
                    className="absolute left-full top-0 ml-3 w-52 bg-white border border-gray-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-left-2"
                    onMouseLeave={() => setCollapsedEmployeeDropdownOpen(false)}
                  >
                    <div className="px-3 py-1 text-[10px] font-extrabold uppercase text-gray-500 border-b border-gray-100 mb-1">
                      Employees
                    </div>
                    <NavLink
                      to="/employees/add"
                      onClick={() => setCollapsedEmployeeDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          isActive ||
                          location.pathname === "/employees/add" ||
                          location.pathname === "/admin/employees/add"
                            ? "bg-blue-600 text-white font-extrabold"
                            : "text-gray-700 hover:bg-gray-100"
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
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all mt-1 ${
                          (isActive ||
                            location.pathname === "/admin/employees" ||
                            (location.pathname.startsWith("/employees/") &&
                              location.pathname !== "/employees/add" &&
                              location.pathname !== "/admin/employees/add")) &&
                          location.pathname !== "/employees/add" &&
                          location.pathname !== "/admin/employees/add"
                            ? "bg-blue-600 text-white font-extrabold"
                            : "text-gray-700 hover:bg-gray-100"
                        }`
                      }
                    >
                      <UserCheck className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>View Employees</span>
                    </NavLink>
                  </div>
                )}
              </div>
            )}

            {/* Collections Dropdown Menu (Daily & Monthly) */}
            {!isCollapsed ? (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setIsCollectionsOpen(!isCollectionsOpen)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isCollectionActive
                      ? "bg-blue-50 text-blue-800 border border-blue-200"
                      : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Receipt className={`w-5 h-5 shrink-0 ${isCollectionActive ? "text-blue-600" : "text-gray-600"}`} />
                    <span>Collections</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${
                      isCollectionsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isCollectionsOpen && (
                  <div className="pl-3 space-y-1 pt-1 border-l-2 border-blue-200 ml-4 animate-in fade-in slide-in-from-top-1 duration-150">
                    <NavLink
                      to="/collections"
                      end
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          isActive ||
                          location.pathname === "/collections/daily" ||
                          location.pathname === "/admin/collections" ||
                          location.pathname === "/admin/collections/daily"
                            ? "bg-blue-600 text-white shadow-xs font-extrabold"
                            : "text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                        }`
                      }
                    >
                      <Calendar className="w-4 h-4 shrink-0" />
                      <span>Daily Collection</span>
                    </NavLink>

                    <NavLink
                      to="/collections/monthly"
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          isActive ||
                          location.pathname.startsWith("/admin/collections/monthly") ||
                          location.pathname.startsWith("/collections/monthly")
                            ? "bg-blue-600 text-white shadow-xs font-extrabold"
                            : "text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                        }`
                      }
                    >
                      <CalendarDays className="w-4 h-4 shrink-0" />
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
                  className={`w-full flex items-center justify-center p-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isCollectionActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                      : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
                  }`}
                  title="Collections (Daily & Monthly)"
                >
                  <Receipt className="w-5 h-5 shrink-0" />
                </button>

                {collapsedDropdownOpen && (
                  <div
                    className="absolute left-full top-0 ml-3 w-52 bg-white border border-gray-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-left-2"
                    onMouseLeave={() => setCollapsedDropdownOpen(false)}
                  >
                    <div className="px-3 py-1 text-[10px] font-extrabold uppercase text-gray-500 border-b border-gray-100 mb-1">
                      Collections
                    </div>
                    <NavLink
                      to="/collections"
                      end
                      onClick={() => setCollapsedDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          isActive ||
                          location.pathname === "/collections/daily" ||
                          location.pathname === "/admin/collections"
                            ? "bg-blue-600 text-white font-extrabold"
                            : "text-gray-700 hover:bg-gray-100"
                        }`
                      }
                    >
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>Daily Collection</span>
                    </NavLink>
                    <NavLink
                      to="/collections/monthly"
                      onClick={() => setCollapsedDropdownOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all mt-1 ${
                          isActive || location.pathname.startsWith("/collections/monthly")
                            ? "bg-blue-600 text-white font-extrabold"
                            : "text-gray-700 hover:bg-gray-100"
                        }`
                      }
                    >
                      <CalendarDays className="w-4 h-4 text-blue-600" />
                      <span>Monthly Collection</span>
                    </NavLink>
                  </div>
                )}
              </div>
            )}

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
