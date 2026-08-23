import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDate } from "../utils/formatters";
import {
  Receipt,
  Search,
  Calendar,
  SlidersHorizontal,
  User,
  Building,
  Printer,
  Trash2,
  PlusCircle
} from "lucide-react";

const CollectionsPage = () => {
  const { collections, deleteCollection, settings, setCurrentReceipt, setIsReceiptOpen } = useFinance();
  const { isAdmin, activeDivisionFilter, setActiveDivisionFilter, userDivision } = useAuth();

  // Date Filter: 'today', 'yesterday', or custom date string 'YYYY-MM-DD'
  const todayStr = new Date().toISOString().split("T")[0];
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toISOString().split("T")[0];

  const [dateFilterMode, setDateFilterMode] = useState("today"); // 'today', 'yesterday', 'custom'
  const [customDate, setCustomDate] = useState(todayStr);

  // Search Filter (customer name, customer ID, employee name, employee ID)
  const [searchQuery, setSearchQuery] = useState("");

  const activeDateStr =
    dateFilterMode === "today"
      ? todayStr
      : dateFilterMode === "yesterday"
      ? yesterdayStr
      : customDate;

  // Filter collections by date, division, and search query
  const targetDivision = isAdmin ? activeDivisionFilter : userDivision;

  const filteredCollections = collections.filter((col) => {
    // 1. Division filter
    if (targetDivision !== "ALL" && col.division !== targetDivision) {
      return false;
    }

    // 2. Date filter
    if (col.collectionDate !== activeDateStr) {
      return false;
    }

    // 3. Search query (Customer Name, Customer ID, Employee Name, Employee ID)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchCustName = col.customerName?.toLowerCase().includes(q);
      const matchCustId = col.customerId?.toLowerCase().includes(q);
      const matchEmpName = col.employeeName?.toLowerCase().includes(q);
      const matchEmpId = col.employeeId?.toLowerCase().includes(q);
      return matchCustName || matchCustId || matchEmpName || matchEmpId;
    }

    return true;
  });

  // Calculate totals for active filtered set
  const totalAmount = filteredCollections.reduce((sum, col) => sum + Number(col.amount || 0), 0);
  const collectionCount = filteredCollections.length;

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-slate-50/50 min-h-screen text-gray-900 pb-20 md:pb-8">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight">
            Collections
          </h1>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            View and monitor customer collections.
          </p>
        </div>
      </div>

      {/* 2. DATE FILTER CONTROL */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-extrabold text-gray-700 uppercase tracking-wider">
            Viewing collections for:
          </span>
          <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
            {formatDate(activeDateStr)}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setDateFilterMode("today")}
            className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
              dateFilterMode === "today"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Today
          </button>

          <button
            onClick={() => setDateFilterMode("yesterday")}
            className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
              dateFilterMode === "yesterday"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Yesterday
          </button>

          <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-1 rounded-xl">
            <span className="text-[11px] font-bold text-gray-600">Select Date:</span>
            <input
              type="date"
              value={customDate}
              onChange={(e) => {
                setCustomDate(e.target.value);
                setDateFilterMode("custom");
              }}
              className="bg-transparent text-xs font-extrabold text-gray-800 focus:outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* 3. COLLECTION SUMMARY CARD */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-6 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold tracking-widest text-blue-200 uppercase">
            {dateFilterMode === "today"
              ? "TODAY'S COLLECTION"
              : dateFilterMode === "yesterday"
              ? "YESTERDAY'S COLLECTION"
              : "SELECTED DATE COLLECTION"}
          </span>
          <h2 className="text-3xl font-extrabold text-emerald-400 mt-1">
            {formatCurrency(totalAmount)}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/20">
            <span className="text-[11px] text-blue-200 font-bold block">Collections Count</span>
            <span className="text-lg font-extrabold text-white">{collectionCount}</span>
          </div>
        </div>
      </div>

      {/* 4. SEARCH & DIVISION FILTER BAR */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer or employee (name, ID)..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500"
          />
          <Search className="w-4 h-4 text-blue-600 absolute left-3 top-2.5" />
        </div>

        {/* Division Filter */}
        {isAdmin && (
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-gray-700">Division:</span>
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setActiveDivisionFilter("ALL")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all ${
                  activeDivisionFilter === "ALL"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveDivisionFilter("DIV1")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all ${
                  activeDivisionFilter === "DIV1"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Division 1
              </button>
              <button
                onClick={() => setActiveDivisionFilter("DIV2")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all ${
                  activeDivisionFilter === "DIV2"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Division 2
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. COLLECTION RECORDS (Desktop Table + Mobile Cards) */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {/* Desktop Table View (hidden on mobile) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-800">
            <thead className="bg-gray-50 uppercase text-[10px] font-extrabold text-gray-600 border-b border-gray-200">
              <tr>
                <th className="p-3.5 text-left">Customer Name</th>
                <th className="p-3.5 text-center">Customer ID</th>
                <th className="p-3.5 text-center">Division</th>
                <th className="p-3.5 text-right">Amount</th>
                <th className="p-3.5 text-center">Payment Mode</th>
                <th className="p-3.5 text-left">Collected By</th>
                <th className="p-3.5 text-center">Receipt & Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-semibold">
              {filteredCollections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-10 text-center text-gray-500 font-medium">
                    No collection records found for {formatDate(activeDateStr)}.
                  </td>
                </tr>
              ) : (
                filteredCollections.map((col) => (
                  <tr key={col.id} className="hover:bg-gray-50 transition-all">
                    <td className="p-3.5 text-left font-extrabold text-gray-900">
                      {col.customerName}
                    </td>
                    <td className="p-3.5 text-center font-mono font-bold text-blue-600">
                      {col.customerId || "CUS001"}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-extrabold border border-blue-200">
                        {col.division}
                      </span>
                    </td>
                    <td className="p-3.5 text-right text-emerald-600 font-extrabold text-sm">
                      {formatCurrency(col.amount)}
                    </td>
                    <td className="p-3.5 text-center text-gray-700 font-bold">
                      <span className="px-2.5 py-1 rounded-lg bg-gray-100 border border-gray-200">
                        {col.paymentMethod}
                      </span>
                    </td>
                    <td className="p-3.5 text-left text-gray-700">
                      <div className="font-bold text-gray-900">{col.employeeName}</div>
                      <div className="text-[10px] font-mono text-gray-500">
                        {col.employeeId || "EMP001"}
                      </div>
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setCurrentReceipt({ ...col, companyDetails: settings });
                            setIsReceiptOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-extrabold hover:bg-blue-700 transition-all flex items-center justify-center gap-1 text-center"
                          title="Print Receipt"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print</span>
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() => {
                              if (confirm("Delete this collection record?")) deleteCollection(col.id);
                            }}
                            className="p-1 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 transition-all"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Card View (block on mobile, hidden on desktop) */}
        <div className="block md:hidden p-4 space-y-3">
          {filteredCollections.length === 0 ? (
            <div className="p-8 text-center text-gray-500 font-medium">
              No collection records found for {formatDate(activeDateStr)}.
            </div>
          ) : (
            filteredCollections.map((col) => (
              <div
                key={col.id}
                className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-extrabold text-gray-900 text-sm">{col.customerName}</h4>
                    <span className="font-mono text-[11px] text-blue-600 font-bold">
                      {col.customerId || "CUS001"} &bull; {col.division}
                    </span>
                  </div>
                  <span className="text-lg font-extrabold text-emerald-600">
                    {formatCurrency(col.amount)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-100 text-gray-600">
                  <div>
                    <span className="font-bold text-gray-800">{col.paymentMethod}</span>
                    <span className="block text-[10px] text-gray-500">
                      Collected by {col.employeeName} ({col.employeeId || "EMP001"})
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentReceipt({ ...col, companyDetails: settings });
                      setIsReceiptOpen(true);
                    }}
                    className="px-2.5 py-1 bg-blue-600 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Receipt</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CollectionsPage;
