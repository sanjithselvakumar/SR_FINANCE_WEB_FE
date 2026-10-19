import React, { useState, useRef, useEffect } from "react";
import { useAuth, DEFAULT_USER_AVATAR } from "../context/AuthContext";
import { useFinance } from "../context/FinanceContext";
import { useNavigate } from "react-router-dom";
import { changePasswordApi, updateProfileApi } from "../services/api";
import { formatCurrency } from "../utils/formatters";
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
  Trash2,
  Phone,
  Briefcase,
  UserCheck,
  MapPin,
  TrendingUp,
  PlusCircle,
  Receipt,
  Users,
  FileEdit,
  ChevronRight
} from "lucide-react";

const ProfilePage = () => {
  const { currentUser, logout, updateCurrentUser, isAdmin } = useAuth();
  const { settings, updateSettings, customers, collections, changeRequests } = useFinance();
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

  // Scoped Division & Performance calculations for employee
  const empDivisionName =
    currentUser?.divisionName ||
    (currentUser?.divisionId ? `Division ${currentUser.divisionId}` : null) ||
    currentUser?.division ||
    "Division 1 - Urban Branch";

  const empDivisionCode =
    currentUser?.division ||
    (currentUser?.divisionId ? `DIV${currentUser.divisionId}` : "DIV1");

  const todayStr = new Date().toISOString().split("T")[0];

  const empCollections = (collections || []).filter(
    (c) =>
      c.employeeId === currentUser?.id ||
      c.employeeCode === currentUser?.employeeId ||
      String(c.employeeId) === String(currentUser?.id)
  );

  const todayCollections = empCollections.filter(
    (c) => c.collectionDate === todayStr
  );

  const todaysCollectionTotal = todayCollections.reduce(
    (sum, c) => sum + Number(c.amount || 0),
    0
  );

  const assignedCustomers = (customers || []).filter(
    (c) =>
      c.assignedDivision === empDivisionCode ||
      c.assignedDivision === empDivisionName ||
      c.assignedEmployeeId === currentUser?.id
  );

  const myPendingRequests = (changeRequests || []).filter(
    (cr) =>
      (cr.requestedBy === currentUser?.id || cr.requestedBy === currentUser?.employeeId) &&
      cr.status === "pending"
  );

  // Account Edit Modal State
  const [isEditAccountModalOpen, setIsEditAccountModalOpen] = useState(false);
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [accountFormData, setAccountFormData] = useState({
    name: "",
    email: "",
    phone: "",
    companyName: ""
  });

  const openEditAccountModal = () => {
    setAccountFormData({
      name: currentUser?.name || (isAdmin ? "SR Finance Admin" : "Employee"),
      email: currentUser?.email || (isAdmin ? "admin@srfinance.com" : ""),
      phone: currentUser?.phone || currentUser?.mobile || "",
      companyName: settings?.companyName || "SR FINANCE"
    });
    setIsEditAccountModalOpen(true);
  };

  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    if (!accountFormData.name.trim()) {
      setNotification({ type: "error", message: "User name cannot be empty." });
      return;
    }
    if (!accountFormData.email.trim()) {
      setNotification({ type: "error", message: "Email cannot be empty." });
      return;
    }

    setIsSubmittingProfile(true);

    try {
      const res = await updateProfileApi({
        name: accountFormData.name.trim(),
        email: accountFormData.email.trim(),
        phone: accountFormData.phone ? accountFormData.phone.trim() : ""
      });

      if (res && res.success) {
        if (updateCurrentUser) {
          updateCurrentUser({
            name: accountFormData.name.trim(),
            email: accountFormData.email.trim(),
            phone: accountFormData.phone ? accountFormData.phone.trim() : "",
            mobile: accountFormData.phone ? accountFormData.phone.trim() : ""
          });
        }

        if (isAdmin && accountFormData.companyName?.trim()) {
          updateSettings({
            companyName: accountFormData.companyName.trim()
          });
        }

        setIsEditAccountModalOpen(false);
        setNotification({
          type: "success",
          message: "Profile updated successfully!"
        });
      } else {
        setNotification({
          type: "error",
          message: res?.message || "Failed to update profile."
        });
      }
    } catch (err) {
      // Local fallback in case network issues or demo mode
      if (updateCurrentUser) {
        updateCurrentUser({
          name: accountFormData.name.trim(),
          email: accountFormData.email.trim(),
          phone: accountFormData.phone ? accountFormData.phone.trim() : "",
          mobile: accountFormData.phone ? accountFormData.phone.trim() : ""
        });
      }

      if (isAdmin && accountFormData.companyName?.trim()) {
        updateSettings({
          companyName: accountFormData.companyName.trim()
        });
      }

      setIsEditAccountModalOpen(false);
      setNotification({
        type: "success",
        message: "Profile information updated successfully!"
      });
    } finally {
      setIsSubmittingProfile(false);
    }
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

  // Handle Company Logo Upload (Admin Only)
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

  // Handle Company Logo Removal (Admin Only)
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
      {/* 1. TOP HERO PROFILE BANNER CARD                                           */}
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

            {/* Floating Camera Button */}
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
              <span>Reset Photo</span>
            </button>
          )}
        </div>

        {/* Right Info Section */}
        <div className="flex-1 text-center sm:text-left min-w-0">
          {/* PROFILE Tag */}
          <p className="text-[11px] font-black tracking-widest text-blue-200 uppercase">
            {isAdmin ? "ADMINISTRATOR PROFILE" : "EMPLOYEE PROFILE"}
          </p>

          {/* User Name */}
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1 truncate">
            {currentUser?.name || (isAdmin ? "SR FINANCE Admin" : "Employee")}
          </h1>

          {/* Email */}
          <div className="flex items-center justify-center sm:justify-start gap-2 text-xs sm:text-sm text-blue-100 font-medium mt-1">
            <Mail className="w-4 h-4 text-blue-200 shrink-0" />
            <span className="truncate">{currentUser?.email || (isAdmin ? "admin@srfinance.com" : "No email set")}</span>
          </div>

          {/* Badges Row */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mt-4">
            {/* Role Badge */}
            <span className="px-3.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-xs text-xs font-bold border border-white/20 flex items-center gap-1.5">
              {isAdmin ? (
                <>
                  <Shield className="w-3.5 h-3.5 text-blue-200" />
                  <span>ADMINISTRATOR</span>
                </>
              ) : (
                <>
                  <Briefcase className="w-3.5 h-3.5 text-blue-200" />
                  <span>FIELD COLLECTION AGENT</span>
                </>
              )}
            </span>

            {/* Active Status Badge */}
            <span className="px-3.5 py-1 rounded-full bg-[#10B981]/25 text-[#6EE7B7] border border-[#10B981]/40 text-xs font-extrabold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
              <span>{currentUser?.status || "Active"}</span>
            </span>

            {/* Employee ID Badge (for Employee) */}
            {!isAdmin && (
              <span className="px-3.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-xs text-xs font-bold border border-white/20 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-blue-200" />
                <span>ID: {currentUser?.employeeId || "EMP1"}</span>
              </span>
            )}

            {/* Division Badge (for Employee) or Company Badge (for Admin) */}
            {!isAdmin ? (
              <span className="px-3.5 py-1 rounded-full bg-indigo-500/30 text-indigo-100 backdrop-blur-xs text-xs font-bold border border-indigo-300/30 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-200" />
                <span>{empDivisionName}</span>
              </span>
            ) : (
              <span className="px-3.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-xs text-xs font-bold border border-white/20 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-blue-200" />
                <span>{settings?.companyName || "SR FINANCE"}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. MAIN 2-COLUMN GRID                                                     */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* ======================================================================= */}
        {/* LEFT COLUMN: Account Information & Change Password                      */}
        {/* ======================================================================= */}
        <div className="space-y-6">
          {/* Card: Account Information */}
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
                <span>Edit Profile</span>
              </button>
            </div>

            <div className="space-y-4 text-xs font-semibold divide-y divide-gray-100">
              {/* Full Name */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                  <User className="w-4 h-4 text-gray-400" />
                  <span>Full Name</span>
                </div>
                <span className="font-extrabold text-gray-900 text-right">
                  {currentUser?.name || (isAdmin ? "SR FINANCE Admin" : "Employee")}
                </span>
              </div>

              {/* Employee ID (for Employee) */}
              {!isAdmin && (
                <div className="flex items-center justify-between pt-3.5">
                  <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                    <UserCheck className="w-4 h-4 text-gray-400" />
                    <span>Employee ID / Code</span>
                  </div>
                  <span className="font-mono font-black text-blue-700 text-right bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-100">
                    {currentUser?.employeeId || "EMP1"}
                  </span>
                </div>
              )}

              {/* Email */}
              <div className="flex items-center justify-between pt-3.5">
                <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span>Email Address</span>
                </div>
                <span className="font-extrabold text-gray-900 text-right">
                  {currentUser?.email || (isAdmin ? "admin@srfinance.com" : "Not specified")}
                </span>
              </div>

              {/* Phone / Mobile (for Employee) */}
              {!isAdmin && (
                <div className="flex items-center justify-between pt-3.5">
                  <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>Mobile Number</span>
                  </div>
                  <span className="font-extrabold text-gray-900 text-right">
                    {currentUser?.phone || currentUser?.mobile || "Not specified"}
                  </span>
                </div>
              )}

              {/* Role */}
              <div className="flex items-center justify-between pt-3.5">
                <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span>Role & Designation</span>
                </div>
                <span className="font-extrabold text-gray-900 text-right uppercase">
                  {isAdmin ? "Administrator" : "Collection Agent / Employee"}
                </span>
              </div>

              {/* Division (for Employee) or Company (for Admin) */}
              <div className="flex items-center justify-between pt-3.5">
                <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                  {isAdmin ? (
                    <Building2 className="w-4 h-4 text-gray-400" />
                  ) : (
                    <MapPin className="w-4 h-4 text-gray-400" />
                  )}
                  <span>{isAdmin ? "Company Name" : "Assigned Division"}</span>
                </div>
                <span className="font-extrabold text-gray-900 text-right">
                  {isAdmin ? (settings?.companyName || "SR FINANCE") : empDivisionName}
                </span>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between pt-3.5">
                <div className="flex items-center gap-2.5 text-gray-500 font-medium">
                  <span className="w-4 h-4 flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  </span>
                  <span>Account Status</span>
                </div>
                <span className="font-black text-emerald-600 text-right flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{currentUser?.status || "Active"}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Card: Change Password */}
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Key className="w-5 h-5 text-amber-500" />
              <div>
                <h2 className="text-base font-black text-gray-900 tracking-tight">
                  Change Password
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  Update your login credentials securely
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openPasswordModal}
              className="w-full py-3.5 px-4 rounded-2xl bg-[#E8EFF8] hover:bg-[#DCE6F3] text-blue-900 font-black text-xs transition-all text-center cursor-pointer active:scale-[0.99] border border-blue-200/50 shadow-xs"
            >
              Change Password
            </button>
          </div>
        </div>

        {/* ======================================================================= */}
        {/* RIGHT COLUMN:                                                           */}
        {/* - FOR ADMIN: Company Logo & Full-Width Logout                           */}
        {/* - FOR EMPLOYEE: Division & Work Overview, Activity Stats & Logout       */}
        {/* ======================================================================= */}
        <div className="space-y-6">
          {isAdmin ? (
            /* --- ADMIN RIGHT COLUMN: Company Logo Card --- */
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
          ) : (
            /* --- EMPLOYEE RIGHT COLUMN: Assigned Division & Activity Overview --- */
            <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between pb-1 border-b border-gray-100">
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <div>
                    <h2 className="text-base font-black text-gray-900 tracking-tight">
                      Branch & Operations Scope
                    </h2>
                    <p className="text-xs text-gray-500 font-medium">
                      Operational division and daily performance
                    </p>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/60 font-mono font-black text-xs">
                  {empDivisionCode}
                </span>
              </div>

              {/* Branch Banner Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/40 border border-blue-100/80 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-gray-900">
                      {empDivisionName}
                    </h3>
                    <p className="text-[11px] text-gray-500 font-medium">
                      Authorized Collection & Field Verification Duty
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              </div>

              {/* 3 Metric Summary Boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Today's Collections */}
                <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 space-y-1">
                  <div className="flex items-center justify-between text-emerald-700">
                    <span className="text-[10px] font-black uppercase tracking-wider">Today's Collections</span>
                    <TrendingUp className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-base font-black text-emerald-900">
                    {formatCurrency(todaysCollectionTotal)}
                  </div>
                  <div className="text-[10px] text-emerald-700 font-medium">
                    {todayCollections.length} entries today
                  </div>
                </div>

                {/* 2. Assigned Customers */}
                <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-1">
                  <div className="flex items-center justify-between text-blue-700">
                    <span className="text-[10px] font-black uppercase tracking-wider">Customers</span>
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-base font-black text-blue-900">
                    {assignedCustomers.length}
                  </div>
                  <div className="text-[10px] text-blue-700 font-medium">
                    in {empDivisionCode}
                  </div>
                </div>

                {/* 3. Pending Requests */}
                <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-100 space-y-1">
                  <div className="flex items-center justify-between text-amber-700">
                    <span className="text-[10px] font-black uppercase tracking-wider">Requests</span>
                    <FileEdit className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-base font-black text-amber-900">
                    {myPendingRequests.length}
                  </div>
                  <div className="text-[10px] text-amber-700 font-medium">
                    Pending review
                  </div>
                </div>
              </div>

              {/* Quick Navigation Shortcuts */}
              <div className="pt-2 space-y-2">
                <p className="text-[11px] font-black text-gray-500 uppercase tracking-wider">
                  Quick Actions
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => navigate("/employee/collection")}
                    className="p-3 rounded-2xl bg-gray-50 hover:bg-emerald-50 text-gray-800 hover:text-emerald-900 border border-gray-200/80 hover:border-emerald-200 font-bold text-xs flex items-center justify-between transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <PlusCircle className="w-4 h-4 text-emerald-600" />
                      <span>Add Collection</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/employee/collections")}
                    className="p-3 rounded-2xl bg-gray-50 hover:bg-blue-50 text-gray-800 hover:text-blue-900 border border-gray-200/80 hover:border-blue-200 font-bold text-xs flex items-center justify-between transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <Receipt className="w-4 h-4 text-blue-600" />
                      <span>My Collections</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/employee/customers")}
                    className="p-3 rounded-2xl bg-gray-50 hover:bg-indigo-50 text-gray-800 hover:text-indigo-900 border border-gray-200/80 hover:border-indigo-200 font-bold text-xs flex items-center justify-between transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-indigo-600" />
                      <span>Find Customer</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/employee/change-requests")}
                    className="p-3 rounded-2xl bg-gray-50 hover:bg-amber-50 text-gray-800 hover:text-amber-900 border border-gray-200/80 hover:border-amber-200 font-bold text-xs flex items-center justify-between transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-2">
                      <FileEdit className="w-4 h-4 text-amber-600" />
                      <span>Change Requests</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Full-Width Logout Button */}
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
                    {isAdmin
                      ? "Update your administrator login password"
                      : "Update your employee account password"}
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
                  <h3 className="text-base font-black tracking-tight">
                    {isAdmin ? "Edit Account Information" : "Edit Profile Details"}
                  </h3>
                  <p className="text-xs text-blue-100 font-medium">
                    {isAdmin
                      ? "Update username, email, and company details"
                      : "Update your personal name and contact details"}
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
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={accountFormData.name}
                  onChange={(e) =>
                    setAccountFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder={isAdmin ? "e.g. SR Finance Admin" : "e.g. Sanjith S"}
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
                  placeholder="e.g. employee@srfinance.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Phone / Mobile (For Employee) */}
              {!isAdmin && (
                <div>
                  <label className="block text-xs font-black text-gray-700 mb-1.5">
                    Mobile / Contact Number
                  </label>
                  <input
                    type="tel"
                    value={accountFormData.phone}
                    onChange={(e) =>
                      setAccountFormData((prev) => ({ ...prev, phone: e.target.value }))
                    }
                    placeholder="e.g. 9876543210"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-[11px] text-gray-500 mt-1">
                    Used for team communication and verification notices.
                  </p>
                </div>
              )}

              {/* Company Name (Admin Only) */}
              {isAdmin && (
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
              )}

              {/* Non-editable assignment notice for employee */}
              {!isAdmin && (
                <div className="p-3 rounded-xl bg-slate-50 border border-gray-200/80 text-[11px] text-gray-600 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    Assigned to <strong>{empDivisionName}</strong>. Division changes must be requested through your administrator.
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditAccountModalOpen(false)}
                  disabled={isSubmittingProfile}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-100 transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingProfile}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer flex items-center gap-2 active:scale-95 disabled:opacity-60"
                >
                  {isSubmittingProfile ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <span>Save Changes</span>
                  )}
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
