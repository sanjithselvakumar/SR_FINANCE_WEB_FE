import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useFinance } from "../../context/FinanceContext";
import { useNavigate } from "react-router-dom";
import logoImg from "../../assets/logo.png";
import {
  Menu,
  ChevronLeft,
  User,
  LogOut,
  ShieldCheck,
  Briefcase,
  Bell,
  FileEdit
} from "lucide-react";

const Header = ({ isCollapsed, setIsCollapsed }) => {
  const { currentUser, isAdmin, logout } = useAuth();
  const { settings, changeRequests } = useFinance();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getDivisionLabel = (divCode) => {
    if (divCode === "ALL") return "All Divisions (Both 1 & 2)";
    const found = settings.divisions?.find((d) => d.id === divCode);
    return found ? found.name : divCode;
  };

  // Pending change requests count
  const pendingRequests = changeRequests.filter((cr) => cr.status === "pending");
  const pendingCount = pendingRequests.length;

  return (
    <header className="h-16 bg-white border-b border-gray-200 px-4 md:px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Left Section: Mobile Brand Header & Laptop Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex p-2 rounded-xl text-gray-700 hover:bg-gray-100 transition-all border border-gray-200"
          title="Toggle Navigation Sidebar"
        >
          {isCollapsed ? <Menu className="w-5 h-5 text-blue-600" /> : <ChevronLeft className="w-5 h-5 text-blue-600" />}
        </button>

        {/* Mobile Brand Logo */}
        <div className="flex md:hidden items-center gap-2">
          <img
            src={logoImg}
            alt="SR FINANCE Logo"
            className="w-8 h-8 rounded-lg object-cover ring-2 ring-blue-600/20"
          />
          <span className="font-extrabold text-gray-900 tracking-wide text-xs">
            {(settings.companyName || "SR FINANCE").replace(/\s*SERVICES\s*/gi, "").trim()}
          </span>
        </div>
      </div>

      {/* Right Section: Company Name, Notifications, User Profile */}
      <div className="flex items-center gap-3">
        {/* Company Title on Desktop */}
        <div className="hidden lg:flex items-center gap-2 text-xs font-extrabold text-gray-900 uppercase tracking-wider border-r border-gray-200 pr-4">
          <span>{(settings.companyName || "SR FINANCE").replace(/\s*SERVICES\s*/gi, "").trim()}</span>
        </div>

        {/* Notifications Icon with Badge */}
        <div className="relative">
          <button
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            className="p-2 rounded-xl text-gray-700 hover:bg-gray-100 transition-all border border-gray-200 relative"
            title="Notifications"
          >
            <Bell className="w-5 h-5 text-gray-700" />
            {pendingCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-600 text-white rounded-full text-[10px] font-extrabold flex items-center justify-center animate-pulse">
                {pendingCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notifDropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-200 p-3 z-50 animate-in fade-in slide-in-from-top-2"
              onMouseLeave={() => setNotifDropdownOpen(false)}
            >
              <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-2">
                <span className="text-xs font-extrabold text-gray-900 flex items-center gap-1.5">
                  <Bell className="w-4 h-4 text-blue-600" /> Notifications
                </span>
                {pendingCount > 0 && (
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded-md text-[10px] font-bold">
                    {pendingCount} Pending
                  </span>
                )}
              </div>

              {pendingCount > 0 ? (
                <div className="space-y-2">
                  <div
                    onClick={() => {
                      setNotifDropdownOpen(false);
                      navigate("/change-requests");
                    }}
                    className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 cursor-pointer transition-all flex items-center gap-2 text-xs"
                  >
                    <FileEdit className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <p className="font-extrabold text-amber-900">
                        {pendingCount} Customer Change Request{pendingCount > 1 ? "s" : ""}
                      </p>
                      <p className="text-[10px] text-amber-700 font-semibold">
                        Tap to review and approve employee updates
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-500 text-center py-3">No pending notifications</p>
              )}
            </div>
          )}
        </div>

        {/* User Badge & Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-gray-100 transition-all border border-gray-200"
          >
            <img
              src={
                currentUser?.avatar ||
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
              }
              alt={currentUser?.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-blue-600"
            />
            <div className="text-left hidden md:block">
              <div className="text-xs font-extrabold text-gray-900 leading-tight">
                {currentUser?.name || "User"}
              </div>
              <div className="text-[10px] text-gray-600 flex items-center gap-1 font-bold">
                {isAdmin ? (
                  <span className="text-blue-700 flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3 text-blue-600" /> Admin
                  </span>
                ) : (
                  <span className="text-blue-700 flex items-center gap-0.5">
                    <Briefcase className="w-3 h-3 text-blue-600" /> Employee
                  </span>
                )}
              </div>
            </div>
          </button>

          {/* Profile Dropdown */}
          {profileDropdownOpen && (
            <div
              className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-200 py-2 z-50 animate-in fade-in slide-in-from-top-2"
              onMouseLeave={() => setProfileDropdownOpen(false)}
            >
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-xs font-extrabold text-gray-900">{currentUser?.name}</p>
                <p className="text-[11px] text-gray-600 truncate">{currentUser?.email}</p>
                <div className="mt-2 inline-block px-2 py-0.5 text-[10px] font-extrabold rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                  Assigned: {getDivisionLabel(currentUser?.division)}
                </div>
              </div>

              {!isAdmin && (
                <button
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    navigate("/profile");
                  }}
                  className="w-full px-4 py-2 text-left text-xs font-bold text-gray-800 hover:bg-gray-100 flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-blue-600" />
                  <span>My Profile</span>
                </button>
              )}

              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 border-t border-gray-100 mt-1"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
