import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  User,
  ShieldCheck,
  Briefcase,
  Mail,
  Coins,
  Bell,
  Lock,
  Sun,
  Settings,
  LogOut,
  ChevronRight
} from "lucide-react";

const ProfilePage = () => {
  const { currentUser, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const settingsRows = [
    {
      id: "personal",
      icon: User,
      title: "Personal Information",
      subtitle: currentUser?.name || "SR Finance Admin",
      badge: currentUser?.mobile || "+91 98111 22334"
    },
    {
      id: "currency",
      icon: Coins,
      title: "Base Currency",
      subtitle: "Indian Rupee",
      badge: "₹ INR"
    },
    {
      id: "notifications",
      icon: Bell,
      title: "Notifications & Alerts",
      subtitle: "Pending change requests & alerts",
      badge: "Enabled"
    },
    {
      id: "security",
      icon: Lock,
      title: "Security & 2FA",
      subtitle: "Password management & session access",
      badge: "Protected"
    },
    {
      id: "appearance",
      icon: Sun,
      title: "Appearance & Theme",
      subtitle: "System theme preference",
      badge: "Light Theme"
    },
    {
      id: "settings",
      icon: Settings,
      title: "App Settings",
      subtitle: "SR FINANCE Management Version 2.0",
      badge: "v2.0"
    }
  ];

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 bg-slate-50/50 min-h-screen text-gray-900 pb-20 md:pb-8">
      {/* 1. Header */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight">
          Admin Profile & Settings
        </h1>
        <p className="text-xs text-gray-500 font-semibold mt-1">
          Manage system preferences and administrator session settings.
        </p>
      </div>

      {/* 2. Top Profile Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
        <img
          src={
            currentUser?.avatar ||
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
          }
          alt={currentUser?.name}
          className="w-20 h-20 rounded-2xl object-cover ring-4 ring-blue-600/20 shadow-md"
        />
        <div className="flex-1">
          <h2 className="text-xl font-extrabold text-gray-900">
            {currentUser?.name || "SR Finance Admin"}
          </h2>
          <p className="text-xs text-gray-500 font-semibold mt-0.5">
            {currentUser?.email || "admin@srfinance.com"}
          </p>
          <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-extrabold text-xs">
            <span role="img" aria-label="crown">👑</span>
            <span>ADMINISTRATOR</span>
          </div>
        </div>
      </div>

      {/* 3. Settings-Style Rows */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs divide-y divide-gray-100 overflow-hidden">
        {settingsRows.map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.id}
              className="p-4 flex items-center justify-between hover:bg-gray-50/80 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-gray-900 text-xs">{row.title}</h4>
                  <p className="text-[11px] text-gray-500 font-semibold">{row.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg text-[10px] font-extrabold border border-gray-200">
                  {row.badge}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          );
        })}

        {/* Logout Session Row */}
        <div
          onClick={handleLogout}
          className="p-4 flex items-center justify-between hover:bg-rose-50/80 transition-all cursor-pointer group"
        >
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0 group-hover:bg-rose-600 group-hover:text-white transition-all">
              <LogOut className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-rose-600 text-xs">Logout Session</h4>
              <p className="text-[11px] text-rose-500 font-semibold">End current admin session and clear credentials</p>
            </div>
          </div>

          <ChevronRight className="w-4 h-4 text-rose-400" />
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
