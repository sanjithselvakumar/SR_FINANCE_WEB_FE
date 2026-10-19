import React, { useState, useRef, useEffect } from "react";
import { useAuth, DEFAULT_USER_AVATAR } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { useNavigate } from "react-router-dom";
import { changePasswordApi } from "../services/api";
import {
  User,
  Mail,
  Shield,
  Building2,
  Key,
  Camera,
  LogOut,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  EyeOff,
  Edit,
  Trash2
} from "lucide-react";

const ProfilePage = () => {
  const { currentUser, logout, updateCurrentUser, isAdmin } = useAuth();
  const { settings, updateSettings } = useFinance();
  const navigate = useNavigate();

  const [notification, setNotification] = useState(null);

  // Avatar state
  const [avatarUrl, setAvatarUrl] = useState(() => {
    return (
      currentUser?.avatar ||
      localStorage.getItem("sr_finance_user_avatar") ||
      DEFAULT_USER_AVATAR
    );
  });

  // Keep avatar in sync if currentUser updates
  useEffect(() => {
    const active =
      currentUser?.avatar ||
      localStorage.getItem("sr_finance_user_avatar") ||
      DEFAULT_USER_AVATAR;
    setAvatarUrl(active);
  }, [currentUser?.avatar]);

  // Account Edit Modal State
  const [isEditAccountModalOpen, setIsEditAccountModalOpen] = useState(false);
  const [accountFormData, setAccountFormData] = useState({
    name: "",
    email: "",
    companyName: ""
  });

  const openEditAccountModal = () => {
    setAccountFormData({
      name: currentUser?.name || "SR Finance Admin",
      email: currentUser?.email || "admin@srfinance.com",
      companyName: settings?.companyName || "SR FINANCE"
    });
    setIsEditAccountModalOpen(true);
  };

  const handleAccountSubmit = (e) => {
    e.preventDefault();
    if (!accountFormData.name.trim()) {
      setNotification({ type: "error", message: "User name cannot be empty." });
      return;
    }
    if (!accountFormData.email.trim()) {
      setNotification({ type: "error", message: "Email cannot be empty." });
      return;
    }

    if (updateCurrentUser) {
      updateCurrentUser({
        name: accountFormData.name.trim(),
        email: accountFormData.email.trim()
      });
    }

    if (accountFormData.companyName.trim()) {
      updateSettings({
        companyName: accountFormData.companyName.trim()
      });
    }

    setIsEditAccountModalOpen(false);
    setNotification({
      type: "success",
      message: "Account information updated successfully!"
    });
  };

  // Password Modal State
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const openPasswordModal = () => {
    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setPasswordError("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setIsPasswordModalOpen(true);
  };

  const avatarInputRef = useRef(null);
  const logoInputRef = useRef(null);

  // Auto dismiss notification
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Handle Profile Avatar Photo Upload
  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotification({ type: "error", message: "Please upload a valid image file." });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target.result;
      setAvatarUrl(base64);
      localStorage.setItem("sr_finance_user_avatar", base64);
      if (updateCurrentUser) {
        updateCurrentUser({ avatar: base64 });
      }
      setNotification({
        type: "success",
        message: "Profile photo updated successfully!"
      });
    };
    reader.readAsDataURL(file);
  };

  // Handle Profile Avatar Removal / Reset
  const handleRemoveAvatar = () => {
    if (window.confirm("Are you sure you want to reset your profile photo to default?")) {
      setAvatarUrl(DEFAULT_USER_AVATAR);
      localStorage.removeItem("sr_finance_user_avatar");
      if (updateCurrentUser) {
        updateCurrentUser({ avatar: DEFAULT_USER_AVATAR });
      }
      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
      setNotification({
        type: "success",
        message: "Profile photo reset to default!"
      });
    }
  };

  // Handle Company Logo Upload
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setNotification({ type: "error", message: "Please upload a valid image file." });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target.result;
      updateSettings({ companyLogo: base64 });
      setNotification({
        type: "success",
        message: "Company logo uploaded successfully!"
      });
    };
    reader.readAsDataURL(file);
  };

  // Handle Company Logo Removal
  const handleRemoveLogo = () => {
    if (window.confirm("Are you sure you want to remove the company logo?")) {
      updateSettings({ companyLogo: null });
      if (logoInputRef.current) {
        logoInputRef.current.value = "";
      }
      setNotification({
        type: "success",
        message: "Company logo removed. Sidebar reset to default logo."
      });
    }
  };

  // Handle Change Password Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");

    const currentPassword = (passwordForm.currentPassword || "").trim();
    const newPassword = passwordForm.newPassword || "";
    const confirmPassword = passwordForm.confirmPassword || "";

    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation password do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError("New password cannot be the same as your current password.");
      return;
    }

    setIsChangingPassword(true);

    try {
      const res = await changePasswordApi({
        currentPassword,
        newPassword,
        confirmPassword,
        identifier: currentUser?.email || currentUser?.employeeId || "admin@gmail.com",
        userId: currentUser?.id
      });

      setIsChangingPassword(false);

      if (res && res.success) {
        setIsPasswordModalOpen(false);
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setNotification({
          type: "success",
          message: res.message || "Password changed successfully! Please use your new password on next login."
        });
      } else {
        setPasswordError(res?.message || "Failed to update password. Please check your current password.");
      }
    } catch (err) {
      setIsChangingPassword(false);
      const errMsg =
        err.response?.data?.message ||
        err.message ||
        "Failed to update password. Please check your current password.";
      setPasswordError(errMsg);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6 bg-slate-50/50 min-h-screen text-gray-900 pb-24 md:pb-12 animate-in fade-in">
      {/* Toast Alert */}
      {notification && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 shadow-md transition-all ${
            notification.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notification.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span className="text-xs font-bold">{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="p-1 rounded-lg hover:bg-black/5 transition-all text-gray-500 hover:text-gray-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. TOP HERO PROFILE BANNER CARD (EXACTLY AS IN IMAGE 1)                   */}
      {/* ========================================================================= */}
      <div className="w-full bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#6366F1] rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-600/15 border border-blue-400/20 relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-start gap-6">
        {/* Subtle decorative glowing background circle */}
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        {/* Large Avatar Box */}
        <div className="relative shrink-0 flex flex-col items-center">
          <div className="relative">
            <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-3xl border-2 border-white/25 bg-white/10 backdrop-blur-md flex items-center justify-center shadow-inner overflow-hidden">
              <img
                src={avatarUrl || DEFAULT_USER_AVATAR}
                alt={currentUser?.name || "User Avatar"}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = DEFAULT_USER_AVATAR;
                }}
              />
            </div>

            {/* Floating Camera Button (as in Image 1) */}
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-white text-blue-600 shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer border border-blue-100"
              title="Upload / Change Profile Photo"
            >
              <Camera className="w-4 h-4 text-blue-600" />
            </button>

            <input
              type="file"
              ref={avatarInputRef}
              onChange={handleAvatarUpload}
              accept="image/*"
              className="hidden"
            />
          </div>

          {/* Reset Photo Pill Link under avatar when custom photo is uploaded */}
          {avatarUrl && avatarUrl !== DEFAULT_USER_AVATAR && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-100 hover:text-white bg-rose-900/30 hover:bg-rose-900/50 px-2.5 py-1 rounded-xl border border-rose-300/30 transition-all cursor-pointer active:scale-95 shadow-xs"
            >
              <Trash2 className="w-3 h-3 text-rose-300" />
              <span>Reset to Default</span>
            </button>
          )}
        </div>

        {/* Right Info Section */}
        <div className="flex-1 text-center sm:text-left min-w-0">
          {/* PROFILE Tag */}
          <p className="text-[11px] font-black tracking-widest text-blue-200 uppercase">
            PROFILE
          </p>

          {/* User Name */}
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1 truncate">
            {currentUser?.name || "SR FINANCE Admin"}
          </h1>

          {/* Email */}
          <div className="flex items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm text-blue-100 font-medium mt-1">
            <Mail className="w-4 h-4 text-blue-200 shrink-0" />
            <span className="truncate">{currentUser?.email || "admin@srfinance.com"}</span>
          </div>

          {/* Badges Row (ADMIN, Active, SR FINANCE) */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mt-4">
            {/* Role Badge */}
            <span className="px-3.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-xs text-xs font-bold border border-white/20 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-blue-200" />
              <span>{currentUser?.role || "ADMIN"}</span>
            </span>

            {/* Active Status Badge (Only for Employee) */}
            {!isAdmin && (
              <span className="px-3.5 py-1 rounded-full bg-[#10B981]/25 text-[#6EE7B7] border border-[#10B981]/40 text-xs font-extrabold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                <span>{currentUser?.status || "Active"}</span>
              </span>
            )}

            {/* Company Badge */}
            <span className="px-3.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-xs text-xs font-bold border border-white/20 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-blue-200" />
              <span>{settings?.companyName || "SR FINANCE"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN 2-COLUMN GRID (AS IN IMAGES 2, 3, AND 4)                           */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* ======================================================================= */}
        {/* LEFT COLUMN: Account Information & Change Password                      */}
        {/* ======================================================================= */}
        <div className="space-y-6">
          {/* Card: Account Information (Image 2 Top) */}
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 space-y-5">
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2.5">
                <User className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-black text-gray-900 tracking-tight">
                  Account Information
                </h2>
              </div>

              <button
                type="button"
                onClick={openEditAccountModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-all cursor-pointer border border-blue-200/60 active:scale-95"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>

            <div className="space-y-4 text-xs font-semibold divide-y divide-gray-100">
              {/* User Name */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                  <User className="w-4 h-4 text-gray-400" />
                  <span>User Name</span>
                </div>
                <span className="font-extrabold text-gray-900 text-right">
                  {currentUser?.name || "SR FINANCE Admin"}
                </span>
              </div>

              {/* Email */}
              <div className="flex items-center justify-between pt-3.5">
                <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span>Email</span>
                </div>
                <span className="font-extrabold text-gray-900 text-right">
                  {currentUser?.email || "admin@srfinance.com"}
                </span>
              </div>

              {/* Role */}
              <div className="flex items-center justify-between pt-3.5">
                <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span>Role</span>
                </div>
                <span className="font-extrabold text-gray-900 text-right uppercase">
                  {currentUser?.role || "ADMIN"}
                </span>
              </div>

              {/* Company */}
              <div className="flex items-center justify-between pt-3.5">
                <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  <span>Company</span>
                </div>
                <span className="font-extrabold text-gray-900 text-right">
                  {settings?.companyName || "SR FINANCE"}
                </span>
              </div>

              {/* Status (Only for Employee) */}
              {!isAdmin && (
                <div className="flex items-center justify-between pt-3.5">
                  <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                    <span className="w-4" />
                    <span>Status</span>
                  </div>
                  <span className="font-black text-emerald-600 text-right">
                    {currentUser?.status || "Active"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Card: Change Password (Image 2 Bottom) */}
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Key className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-black text-gray-900 tracking-tight">
                Change Password
              </h2>
            </div>

            <button
              type="button"
              onClick={openPasswordModal}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#E8EFF8] hover:bg-[#DCE6F3] text-gray-800 font-black text-xs transition-all text-center cursor-pointer active:scale-[0.99]"
            >
              Change Password
            </button>
          </div>
        </div>

        {/* ======================================================================= */}
        {/* RIGHT COLUMN: Company Logo, Language Settings, and Logout Button        */}
        {/* ======================================================================= */}
        <div className="space-y-6">
          {/* Card: Company Logo (Image 3 Top) */}
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Building2 className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-black text-gray-900 tracking-tight">
                Company Logo
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-1">
              {/* Logo Preview Square */}
              <div className="relative group shrink-0">
                <div className="w-24 h-24 rounded-2xl border border-gray-200 bg-gray-50/60 flex items-center justify-center text-xs text-gray-400 font-semibold overflow-hidden">
                  {settings?.companyLogo ? (
                    <img
                      src={settings.companyLogo}
                      alt="Company Logo"
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <span>No logo</span>
                  )}
                </div>
                {settings?.companyLogo && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-md flex items-center justify-center transition-all cursor-pointer border border-white"
                    title="Remove Logo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Logo Description */}
              <div className="flex-1 min-w-0">
                <h3 className="font-black text-gray-900 text-sm tracking-tight">
                  {settings?.companyName || "SR FINANCE"}
                </h3>
                <p className="text-xs text-gray-500 font-medium mt-1">
                  Upload a logo to show in the menu and reports.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                {settings?.companyLogo && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    <span>Remove</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer active:scale-95"
                >
                  {settings?.companyLogo ? "Change" : "Upload"}
                </button>
                <input
                  type="file"
                  ref={logoInputRef}
                  onChange={handleLogoUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Full-Width Logout Button (Image 3 Bottom) */}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20 transition-all cursor-pointer active:scale-[0.99]"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CHANGE PASSWORD MODAL                                                     */}
      {/* ========================================================================= */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
                  <Key className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">Change Password</h3>
                  <p className="text-xs text-amber-100 font-medium">
                    Update your administrator login password
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPasswordModalOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
              {passwordError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{passwordError}</span>
                </div>
              )}

              {/* Current Password */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  Current Password <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    required
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        currentPassword: e.target.value
                      }))
                    }
                    placeholder="Enter your current password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-medium text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                    title={showCurrentPassword ? "Hide password" : "Show password"}
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  New Password (min 6 characters) <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        newPassword: e.target.value
                      }))
                    }
                    placeholder="Enter new password (at least 6 characters)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-medium text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                    title={showNewPassword ? "Hide password" : "Show password"}
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  Confirm New Password <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value
                      }))
                    }
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-medium text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  disabled={isChangingPassword}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-100 transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-black text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer flex items-center gap-2 active:scale-95"
                >
                  {isChangingPassword ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <span>Update Password</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EDIT ACCOUNT INFORMATION MODAL                                            */}
      {/* ========================================================================= */}
      {isEditAccountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">Edit Account Information</h3>
                  <p className="text-xs text-blue-100 font-medium">
                    Update username, email, and company details
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsEditAccountModalOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAccountSubmit} className="p-6 space-y-4">
              {/* User Name */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  User Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={accountFormData.name}
                  onChange={(e) =>
                    setAccountFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. SR Finance Admin"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  Email Address <span className="text-rose-600">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={accountFormData.email}
                  onChange={(e) =>
                    setAccountFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="e.g. admin@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Company Name */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  Company Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={accountFormData.companyName}
                  onChange={(e) =>
                    setAccountFormData((prev) => ({ ...prev, companyName: e.target.value }))
                  }
                  placeholder="e.g. SR FINANCE"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditAccountModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-100 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
