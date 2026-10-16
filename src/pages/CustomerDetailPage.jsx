import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDate, getStatusBadgeClass } from "../utils/formatters";
import {
  ArrowLeft,
  User,
  Phone,
  Briefcase,
  Receipt,
  Edit,
  FileEdit,
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  Layers
} from "lucide-react";
import CustomerFormModal from "../components/forms/CustomerFormModal";
import ChangeRequestFormModal from "../components/changeRequest/ChangeRequestFormModal";

const CustomerDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, collections, loans } = useFinance();
  const { isAdmin } = useAuth();

  const customer = customers.find(
    (c) =>
      String(c.id) === String(id) ||
      String(c.customerId) === String(id) ||
      String(c.rawId) === String(id)
  );
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isChangeRequestOpen, setIsChangeRequestOpen] = useState(false);

  if (!customer) {
    return (
      <div className="p-8 text-center space-y-4 bg-white min-h-screen">
        <h2 className="text-xl font-extrabold text-gray-900">Customer Not Found</h2>
        <button
          onClick={() => navigate(isAdmin ? "/customers" : "/employee/customers")}
          className="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs"
        >
          Back to Customers
        </button>
      </div>
    );
  }

  const customerCollections = collections.filter((col) => {
    if (!col || !customer) return false;

    const colCustId = String(col.customerId ?? col.customer_id ?? "");
    const colCustCode = String(col.customerCode ?? col.customer_code ?? "");
    const colCustName = String(col.customerName ?? col.customer_name ?? "").trim().toLowerCase();

    const targetId = String(customer.id ?? "");
    const targetRawId = String(customer.rawId ?? "");
    const targetCode = String(customer.customerId ?? customer.customer_id ?? "");
    const targetName = String(customer.name ?? "").trim().toLowerCase();

    if (colCustId && (colCustId === targetId || colCustId === targetRawId || colCustId === targetCode)) {
      return true;
    }

    if (colCustCode && (colCustCode === targetId || colCustCode === targetCode || colCustCode === targetRawId)) {
      return true;
    }

    if (colCustName && targetName && colCustName === targetName) {
      return true;
    }

    return false;
  });

  const customerLoans = (loans || []).filter((l) => {
    if (!l || !customer) return false;
    const lCustId = String(l.customerId ?? "");
    const lCustCode = String(l.customerCode ?? "");
    const targetId = String(customer.id ?? "");
    const targetRawId = String(customer.rawId ?? "");
    const targetCode = String(customer.customerId ?? "");

    return (
      lCustId === targetId ||
      lCustId === targetRawId ||
      lCustId === targetCode ||
      lCustCode === targetId ||
      lCustCode === targetCode ||
      lCustCode === targetRawId
    );
  });

  // Active or primary loans
  const activeLoans = customerLoans.filter(
    (l) => (l.status === "Active" || l.status === "Overdue") && Number(l.remainingBalance || 0) > 0
  );
  const effectiveLoans = activeLoans.length > 0 ? activeLoans : customerLoans.filter((l) => l.status === "Active" || l.status === "Overdue");
  const activeLoan = effectiveLoans[0] || customerLoans[0] || null;

  const totalCombinedPrincipal = effectiveLoans.reduce((s, l) => s + Number(l.disbursedAmount || l.principalAmount || 0), 0);
  const totalCombinedPayable = effectiveLoans.reduce((s, l) => s + Number(l.totalPayable || l.loanAmount || 0), 0);
  const totalCombinedPaid = effectiveLoans.reduce((s, l) => s + Number(l.paidAmount || 0), 0);
  const totalCombinedBalance = effectiveLoans.reduce((s, l) => s + Number(l.remainingBalance || 0), 0);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Top Nav Back */}
      <button
        onClick={() => navigate(isAdmin ? "/customers" : "/employee/customers")}
        className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-blue-700 transition-all cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 text-blue-600" />
        <span>Back to Customers</span>
      </button>

      {/* CUSTOMER HEADER CARD */}
      <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              {customer.name}
            </h1>
            <span
              className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusBadgeClass(
                customer.status
              )}`}
            >
              {customer.status}
            </span>
          </div>
          <p className="font-mono text-xs font-extrabold text-blue-700 mt-1">
            Customer ID: {customer.id || customer.customerId} &bull; Division: {customer.assignedDivision || customer.division || "DIV1"}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-700 font-bold mt-2">
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-blue-600" /> {customer.mobile || customer.phone || "—"}
            </span>
            <span className="flex items-center gap-1">
              <Briefcase className="w-3.5 h-3.5 text-blue-600" /> {customer.occupation || "N/A"}
            </span>
          </div>
        </div>

        {/* Action Button: Edit for Admin vs Request Change for Employee */}
        <div>
          {isAdmin ? (
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white font-extrabold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center cursor-pointer"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Customer Details</span>
            </button>
          ) : (
            <button
              onClick={() => setIsChangeRequestOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 text-center cursor-pointer"
            >
              <FileEdit className="w-4 h-4" />
              <span>Request Detail Change</span>
            </button>
          )}
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-gray-200 text-xs font-bold overflow-x-auto pb-1">
        {[
          { id: "overview", label: "Customer Information", icon: User },
          { id: "loans", label: `Loan History (${customerLoans.length})`, icon: Banknote },
          { id: "collections", label: `Collection History (${customerCollections.length})`, icon: Receipt }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white font-extrabold shadow-md shadow-blue-500/20"
                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 font-bold"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PERSONAL DETAILS & LOAN OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Active Loan Quick Summary Card or Multi-Loan Portfolio */}
          {activeLoans.length > 1 ? (
            <div className="space-y-4">
              {/* Combined Portfolio Summary */}
              <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-blue-800 text-white p-6 rounded-3xl shadow-md space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-700/60 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-white/10 text-blue-200 flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5 text-blue-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-base text-white">Multi-Loan Portfolio</h3>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500 text-white shadow-2xs">
                          {activeLoans.length} Active Loans
                        </span>
                      </div>
                      <p className="text-xs text-blue-200 font-medium mt-0.5">
                        Customer holds multiple independent loans with active balances
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3-metric statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                  <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10">
                    <span className="text-[10px] font-extrabold text-blue-200 uppercase tracking-wider block">Combined Total Sanctioned</span>
                    <span className="text-xl font-black text-white mt-1 block">
                      {formatCurrency(totalCombinedPayable)}
                    </span>
                    <span className="text-[10px] text-blue-200/80 font-medium block mt-0.5">
                      Cash Disbursed (In Hand): {formatCurrency(totalCombinedPrincipal)}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/30">
                    <span className="text-[10px] font-extrabold text-emerald-300 uppercase tracking-wider block">Total Repaid Amount</span>
                    <span className="text-xl font-black text-emerald-300 mt-1 block">
                      {formatCurrency(totalCombinedPaid)}
                    </span>
                    <span className="text-[10px] text-emerald-200/80 font-medium block mt-0.5">
                      {totalCombinedPayable > 0 ? `${Math.min(100, Math.round((totalCombinedPaid / totalCombinedPayable) * 100))}% overall repaid` : "0% repaid"}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-rose-500/20 border border-rose-400/30">
                    <span className="text-[10px] font-extrabold text-rose-300 uppercase tracking-wider block">Total Outstanding Balance</span>
                    <span className="text-xl font-black text-rose-300 mt-1 block">
                      {formatCurrency(totalCombinedBalance)}
                    </span>
                    <span className="text-[10px] text-rose-200/80 font-medium block mt-0.5">
                      Pending collection across {activeLoans.length} loans
                    </span>
                  </div>
                </div>
              </div>

              {/* Individual Active Loan Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeLoans.map((l, lIdx) => (
                  <div key={l.id || l.loanNumber || lIdx} className="bg-gradient-to-br from-blue-50/70 via-indigo-50/40 to-white p-5 rounded-2xl border border-blue-200 shadow-2xs space-y-3">
                    <div className="flex items-center justify-between border-b border-blue-100 pb-2.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold text-sm text-blue-800">
                            Loan #{l.loanNumber || `LN-${l.id}`}
                          </span>
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${getStatusBadgeClass(l.status)}`}>
                            {l.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-600 font-semibold flex items-center gap-1.5 mt-0.5">
                          <Calendar className="w-3 h-3 text-blue-600" />
                          <span>Started: {formatDate(l.loanDate || l.createdAt)}</span>
                          {l.endDate && <span>&bull; End: {formatDate(l.endDate)}</span>}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 font-bold block">Installment</span>
                        <span className="text-xs font-black text-blue-700">
                          {formatCurrency(l.installmentAmount)}/{l.collectionType || "Daily"}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      <div className="p-2 rounded-xl bg-white border border-gray-100">
                        <span className="text-[9px] text-gray-500 font-bold uppercase block">Loan Amount</span>
                        <span className="font-extrabold text-gray-900">{formatCurrency(l.totalPayable || l.loanAmount)}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-amber-50/60 border border-amber-200">
                        <span className="text-[9px] text-amber-800 font-bold uppercase block">Given Cash</span>
                        <span className="font-extrabold text-amber-700">{formatCurrency(l.disbursedAmount || l.principalAmount)}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-gray-100">
                        <span className="text-[9px] text-emerald-700 font-bold uppercase block">Paid</span>
                        <span className="font-extrabold text-emerald-700">{formatCurrency(l.paidAmount)}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-gray-100">
                        <span className="text-[9px] text-rose-700 font-bold uppercase block">Balance</span>
                        <span className="font-extrabold text-rose-700">{formatCurrency(l.remainingBalance)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeLoan ? (
            <div className="bg-gradient-to-br from-blue-50 via-indigo-50/50 to-white p-6 rounded-3xl border border-blue-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Banknote className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-gray-900">{activeLoan.loanNumber || "Active Loan"}</span>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadgeClass(activeLoan.status)}`}>
                        {activeLoan.status}
                      </span>
                    </div>
                    <p className="text-xs text-blue-700 font-bold flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-600" />
                      <span>Loan Start Date: <strong className="text-gray-900">{formatDate(activeLoan.loanDate || activeLoan.createdAt)}</strong></span>
                      {activeLoan.endDate && (
                        <span> &bull; End Date: <strong className="text-gray-900">{formatDate(activeLoan.endDate)}</strong></span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-gray-500 font-bold uppercase block">Installment</span>
                  <span className="font-extrabold text-sm text-blue-700">
                    {formatCurrency(activeLoan.installmentAmount)} / {activeLoan.collectionType || "Daily"}
                  </span>
                </div>
              </div>

              {/* 3-metric statistics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="p-3.5 rounded-2xl bg-white border border-gray-200/80 shadow-2xs">
                  <span className="text-[11px] font-bold text-gray-500 uppercase block">Total Loan Amount</span>
                  <span className="text-lg font-black text-gray-900 mt-1 block">
                    {formatCurrency(activeLoan.totalPayable || activeLoan.loanAmount)}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">
                    Given Cash: {formatCurrency(activeLoan.disbursedAmount || activeLoan.principalAmount)} <span className="text-gray-400 font-normal">(-{activeLoan.interestRate}% Int)</span>
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-emerald-200/80 shadow-2xs">
                  <span className="text-[11px] font-bold text-emerald-700 uppercase block">Total Paid Amount</span>
                  <span className="text-lg font-black text-emerald-700 mt-1 block">
                    {formatCurrency(activeLoan.paidAmount)}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">
                    {activeLoan.totalPayable > 0
                      ? `${Math.min(100, Math.round((activeLoan.paidAmount / activeLoan.totalPayable) * 100))}% repaid`
                      : "0% repaid"}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-white border border-rose-200/80 shadow-2xs">
                  <span className="text-[11px] font-bold text-rose-700 uppercase block">Remaining Balance</span>
                  <span className={`text-lg font-black mt-1 block ${Number(activeLoan.remainingBalance) === 0 ? "text-emerald-600" : "text-rose-600"}`}>
                    {formatCurrency(activeLoan.remainingBalance)}
                  </span>
                  <span className="text-[10px] font-semibold block mt-0.5 text-gray-500">
                    {Number(activeLoan.remainingBalance) === 0 ? "Loan Completed" : "Pending collection"}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs font-semibold text-gray-500 italic">
              No active loan record linked to this customer.
            </div>
          )}

          {/* Contact & Identity + Address Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contact & Identity Card */}
            <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
              <h3 className="font-extrabold text-gray-900 text-base">Personal & Identity Details</h3>
              <div className="space-y-3 text-xs font-bold text-gray-800">
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Customer ID:</span>
                  <span className="font-mono text-blue-700 font-extrabold">{customer.id || customer.customerId}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Customer Name:</span>
                  <span className="font-extrabold text-gray-900">{customer.name}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Mobile Number:</span>
                  <span className="font-extrabold text-gray-900">{customer.mobile || customer.phone || "—"}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Alternate Mobile:</span>
                  <span className="font-bold text-gray-800">{customer.alternateMobile || customer.altMobile || "N/A"}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Aadhaar Card:</span>
                  <span className="font-mono font-extrabold text-gray-900">{customer.aadhaar || "N/A"}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Assigned Division:</span>
                  <span className="font-extrabold text-blue-700">{customer.assignedDivision || customer.division || "DIV1"}</span>
                </div>
              </div>
            </div>

            {/* Address & Registration Card */}
            <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
              <h3 className="font-extrabold text-gray-900 text-base">Address & Registration Details</h3>
              <div className="space-y-3 text-xs font-bold text-gray-800">
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Registration Date:</span>
                  <span className="font-bold text-gray-800">{formatDate(customer.createdAt)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-200">
                  <span className="text-gray-600">Assigned Agent:</span>
                  <span className="font-bold text-gray-900">{customer.assignedEmployeeName || "—"}</span>
                </div>
                <div className="py-2">
                  <span className="text-gray-600 block mb-1">Residential Address:</span>
                  <p className="font-bold text-gray-900 bg-white p-3 rounded-xl border border-gray-200">
                    {customer.address || "No address provided"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LOAN HISTORY */}
      {activeTab === "loans" && (
        <div className="bg-gray-100 rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
              <Banknote className="w-5 h-5 text-blue-600" />
              <span>Loan History & Start Dates</span>
            </h3>
            <span className="text-xs font-bold text-gray-500">
              Total Loans: {customerLoans.length}
            </span>
          </div>

          <div className="overflow-x-auto bg-white rounded-2xl border border-gray-200 p-2">
            <table className="w-full text-left text-xs text-gray-800">
              <thead className="bg-gray-100 uppercase text-[10px] font-extrabold text-gray-700 border-b border-gray-200">
                <tr>
                  <th className="p-3 text-center">Loan No</th>
                  <th className="p-3 text-center">Loan Start Date</th>
                  <th className="p-3 text-center">Given Cash (In Hand)</th>
                  <th className="p-3 text-center">Loan Amount (Total Due)</th>
                  <th className="p-3 text-center">Paid Amount</th>
                  <th className="p-3 text-center">Remaining Balance</th>
                  <th className="p-3 text-center">Type</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 font-bold">
                {customerLoans.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-500 font-semibold">
                      No loan records found for this customer.
                    </td>
                  </tr>
                ) : (
                  customerLoans.map((loan, idx) => (
                    <tr key={loan.id || loan.loanNumber || idx} className="hover:bg-blue-50/50 transition-colors">
                      <td className="p-3 text-center font-mono text-blue-700 font-extrabold">
                        {loan.loanNumber || `LN-${loan.id}`}
                      </td>
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5 font-bold text-gray-900">
                          <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span>{formatDate(loan.loanDate || loan.createdAt)}</span>
                        </div>
                        {loan.endDate && (
                          <span className="text-[10px] text-gray-500 block">End: {formatDate(loan.endDate)}</span>
                        )}
                      </td>
                      <td className="p-3 text-center font-extrabold text-emerald-700">
                        {formatCurrency(loan.disbursedAmount || loan.principalAmount)}
                        <span className="text-[10px] text-amber-700 font-normal block">-{loan.interestRate}% Int</span>
                      </td>
                      <td className="p-3 text-center font-extrabold text-gray-900">
                        {formatCurrency(loan.loanAmount || loan.totalPayable)}
                      </td>
                      <td className="p-3 text-center font-extrabold text-emerald-700">
                        {formatCurrency(loan.paidAmount)}
                      </td>
                      <td className="p-3 text-center font-extrabold">
                        <span className={Number(loan.remainingBalance) === 0 ? "text-emerald-600 font-black" : "text-rose-600 font-black"}>
                          {formatCurrency(loan.remainingBalance)}
                        </span>
                      </td>
                      <td className="p-3 text-center text-gray-600">
                        <span className="px-2 py-0.5 rounded-md bg-gray-100 text-[10px] font-extrabold">
                          {loan.collectionType || "Daily"}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${getStatusBadgeClass(loan.status)}`}>
                          {loan.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: COLLECTION HISTORY */}
      {activeTab === "collections" && (
        <div className="bg-gray-100 rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
              <Receipt className="w-5 h-5 text-blue-600" />
              <span>Collection History</span>
            </h3>
            <span className="text-xs font-bold text-gray-500">
              Total Entries: {customerCollections.length}
            </span>
          </div>

          <div className="overflow-x-auto bg-white rounded-2xl border border-gray-200 p-2">
            <table className="w-full text-left text-xs text-gray-800">
              <thead className="bg-gray-100 uppercase text-[10px] font-extrabold text-gray-700 border-b border-gray-200">
                <tr>
                  <th className="p-3 text-center">Receipt No</th>
                  <th className="p-3 text-center">Date</th>
                  <th className="p-3 text-center">Loan No</th>
                  <th className="p-3 text-center">Amount Paid</th>
                  <th className="p-3 text-center">Payment Method</th>
                  <th className="p-3 text-center">Collector</th>
                  <th className="p-3 text-center">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 font-bold">
                {customerCollections.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500 font-semibold">
                      No collections recorded for this customer yet.
                    </td>
                  </tr>
                ) : (
                  customerCollections.map((col, idx) => (
                    <tr key={col.id || col.collectionId || col.receiptNumber || idx} className="hover:bg-blue-50/50 transition-colors">
                      <td className="p-3 text-center font-mono text-blue-700 font-extrabold">
                        {col.receiptNumber || col.receipt_number || col.collectionId || "—"}
                      </td>
                      <td className="p-3 text-center">
                        {formatDate(col.collectionDate || col.collection_date)}
                      </td>
                      <td className="p-3 text-center font-mono text-gray-700 font-bold">
                        {col.loanNumber || (col.loanId ? `LN-${col.loanId}` : "—")}
                      </td>
                      <td className="p-3 text-center font-extrabold text-emerald-700">
                        {formatCurrency(col.amount)}
                      </td>
                      <td className="p-3 text-center">
                        {col.paymentMethod || col.payment_method || "Cash"}
                      </td>
                      <td className="p-3 text-center text-gray-600">
                        {col.employeeName || col.employee_name || "—"}
                      </td>
                      <td className="p-3 text-center italic text-gray-500">
                        {col.remarks || col.notes || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Admin Edit Modal */}
      <CustomerFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        customerToEdit={customer}
      />

      {/* Employee Change Request Modal */}
      <ChangeRequestFormModal
        isOpen={isChangeRequestOpen}
        onClose={() => setIsChangeRequestOpen(false)}
        customer={customer}
      />
    </div>
  );
};

export default CustomerDetailPage;
