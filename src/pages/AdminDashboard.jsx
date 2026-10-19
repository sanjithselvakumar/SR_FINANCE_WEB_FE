import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/formatters";
import {
  Users,
  UserCheck,
  CalendarCheck,
  FileEdit,
  UserPlus,
  Building,
  ArrowRight,
  LogOut,
  SlidersHorizontal
} from "lucide-react";
import CustomerFormModal from "../components/forms/CustomerFormModal";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const { customers, collections, employees, changeRequests } = useFinance();
  const { activeDivisionFilter, setActiveDivisionFilter, logout } = useAuth();
  const navigate = useNavigate();

  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Filter datasets by active division
  const filteredCustomers = customers.filter(
    (c) => activeDivisionFilter === "ALL" || c.assignedDivision === activeDivisionFilter
  );

  const filteredCollections = collections.filter(
    (col) => activeDivisionFilter === "ALL" || col.division === activeDivisionFilter
  );

  const filteredEmployees = employees.filter(
    (emp) => activeDivisionFilter === "ALL" || emp.division === "ALL" || emp.division === activeDivisionFilter
  );

  const filteredChangeRequests = changeRequests.filter(
    (cr) =>
      cr.status === "pending" &&
      (activeDivisionFilter === "ALL" || cr.division === activeDivisionFilter)
  );

  // Computed summary metrics
  const totalCustomersCount = filteredCustomers.length;
  const activeEmployeesCount = filteredEmployees.filter((e) => e.status === "Active").length;

  const today = new Date();
  const localTodayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const isoTodayStr = today.toISOString().split("T")[0];

  const isTodayCollection = (col) => {
    if (!col) return false;
    const dateStr = String(col.collectionDate || '').trim();
    if (
      dateStr === localTodayStr ||
      dateStr.startsWith(localTodayStr) ||
      dateStr === isoTodayStr ||
      dateStr.startsWith(isoTodayStr)
    ) {
      return true;
    }
    if (!dateStr || dateStr === '0000-00-00' || dateStr.includes('NaN')) {
      if (col.createdAt) {
        const cStr = String(col.createdAt).trim();
        return cStr.startsWith(localTodayStr) || cStr.startsWith(isoTodayStr);
      }
    }
    return false;
  };

  const todayCollections = filteredCollections.filter(isTodayCollection);
  const todaysCollectionCount = todayCollections.length;
  const todaysCollectionTotal = todayCollections.reduce((sum, col) => sum + Number(col.amount || 0), 0);
  const allTimeCollectionTotal = filteredCollections.reduce((sum, col) => sum + Number(col.amount || 0), 0);

  const currentHour = today.getHours();
  const timeGreeting =
    currentHour < 12
      ? "GOOD MORNING"
      : currentHour < 17
      ? "GOOD AFTERNOON"
      : "GOOD EVENING";

  const pendingRequestsCount = filteredChangeRequests.length;

  // Division today's collection breakdown
  const div1TodayCollectionTotal = collections
    .filter((col) => col.division === "DIV1" && isTodayCollection(col))
    .reduce((sum, col) => sum + Number(col.amount || 0), 0);

  const div2TodayCollectionTotal = collections
    .filter((col) => col.division === "DIV2" && isTodayCollection(col))
    .reduce((sum, col) => sum + Number(col.amount || 0), 0);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-slate-50/50 min-h-screen text-gray-900 pb-20 md:pb-8">
      {/* Top Header Greeting Banner - Exactly matching Image 2 */}
      <div className="relative overflow-hidden p-6 md:p-7 rounded-2xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] text-white shadow-md shadow-blue-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold text-blue-200 tracking-widest uppercase block">
            {timeGreeting}
          </span>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight mt-0.5">
            SR FINANCE Admin
          </h1>
          <p className="text-xs md:text-sm text-blue-100 font-medium mt-1.5">
            You have <strong className="font-black text-white">{todaysCollectionCount}</strong> collections scheduled today
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          <button
            onClick={() => navigate("/customers/add")}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-blue-50 text-blue-700 text-xs font-extrabold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Add Customer</span>
          </button>

          <button
            onClick={handleLogout}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer"
            title="Logout Admin Session"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Division Filter Tabs */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-extrabold text-gray-800 uppercase tracking-wider">
            Division Filter:
          </span>
        </div>

        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveDivisionFilter("ALL")}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
              activeDivisionFilter === "ALL"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveDivisionFilter("DIV1")}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
              activeDivisionFilter === "DIV1"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
            }`}
          >
            Division 1
          </button>
          <button
            onClick={() => setActiveDivisionFilter("DIV2")}
            className={`px-4 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
              activeDivisionFilter === "DIV2"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-200"
            }`}
          >
            Division 2
          </button>
        </div>
      </div>

      {/* 4 SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Today's Collection */}
        <div
          onClick={() => navigate("/collections")}
          className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-blue-400 transition-all group"
        >
          <div>
            <p className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Today's Collection</p>
            <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
              {formatCurrency(todaysCollectionTotal)}
            </h3>
            <span className="text-[11px] text-gray-500 font-bold mt-1 block">
              Live Daily Total ({todaysCollectionCount} {todaysCollectionCount === 1 ? 'receipt' : 'receipts'}) • All-Time: {formatCurrency(allTimeCollectionTotal)}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-all">
            <CalendarCheck className="w-6 h-6" />
          </div>
        </div>

        {/* 2. Employees */}
        <div
          onClick={() => navigate("/employees")}
          className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-blue-400 transition-all group"
        >
          <div>
            <p className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Employees</p>
            <h3 className="text-2xl font-extrabold text-gray-900 mt-1">{activeEmployeesCount}</h3>
            <span className="text-[11px] text-gray-500 font-semibold mt-1 block">Staff assigned</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        {/* 3. Customers */}
        <div
          onClick={() => navigate("/customers")}
          className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-blue-400 transition-all group"
        >
          <div>
            <p className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Customers</p>
            <h3 className="text-2xl font-extrabold text-gray-900 mt-1">{totalCustomersCount}</h3>
            <span className="text-[11px] text-blue-600 font-bold mt-1 block">Active Portfolio</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* 4. Pending Requests */}
        <div
          onClick={() => navigate("/change-requests")}
          className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-amber-400 transition-all group"
        >
          <div>
            <p className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">Pending Requests</p>
            <h3 className="text-2xl font-extrabold text-amber-600 mt-1">{pendingRequestsCount}</h3>
            <span className="text-[11px] text-amber-700 font-bold mt-1 block">Requires Review</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-all">
            <FileEdit className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* PENDING CUSTOMER REQUEST ALERT CARD */}
      {pendingRequestsCount > 0 && (
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white p-5 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-3 bg-white/20 rounded-xl shrink-0">
              <FileEdit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-wide">
                {pendingRequestsCount} Pending Customer Change Request{pendingRequestsCount > 1 ? "s" : ""}{" "}
                ({activeDivisionFilter === "ALL" ? "All" : activeDivisionFilter})
              </h3>
              <p className="text-xs text-amber-100 font-medium mt-0.5">
                Tap to review, approve, or reject employee requests
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/change-requests")}
            className="px-4 py-2.5 bg-white text-amber-800 hover:bg-amber-50 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 shadow-xs shrink-0"
          >
            <span>Review</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* DIVISION TODAY'S COLLECTION BREAKDOWN */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-200 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-gray-500 block uppercase">Division 1 Today's Collection</span>
              <span className="text-lg font-extrabold text-gray-900">{formatCurrency(div1TodayCollectionTotal)}</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-[10px] font-extrabold border border-blue-200">
            Division 1
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-200 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-extrabold text-gray-500 block uppercase">Division 2 Today's Collection</span>
              <span className="text-lg font-extrabold text-gray-900">{formatCurrency(div2TodayCollectionTotal)}</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-extrabold border border-indigo-200">
            Division 2
          </span>
        </div>
      </div>

      {/* Customer Form Modal */}
      <CustomerFormModal isOpen={isCustomerModalOpen} onClose={() => setIsCustomerModalOpen(false)} />
    </div>
  );
};

export default AdminDashboard;
