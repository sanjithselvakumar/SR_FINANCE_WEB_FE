import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDate, getStatusBadgeClass } from "../utils/formatters";
import { Plus, Search } from "lucide-react";
import LoanFormModal from "../components/forms/LoanFormModal";

const LoansPage = () => {
  const { loans, updateLoan } = useFinance();
  const { isAdmin, activeDivisionFilter, userDivision } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [isAddLoanModalOpen, setIsAddLoanModalOpen] = useState(false);

  // Division & Search Scoping
  const visibleLoans = loans.filter((loan) => {
    if (!isAdmin) {
      if (loan.division !== userDivision) return false;
    } else if (activeDivisionFilter !== "ALL" && loan.division !== activeDivisionFilter) {
      return false;
    }

    if (statusFilter !== "ALL" && loan.status !== statusFilter) return false;
    if (typeFilter !== "ALL" && loan.loanType !== typeFilter) return false;

    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        String(loan.loanNumber || "").toLowerCase().includes(q) ||
        String(loan.customerName || "").toLowerCase().includes(q) ||
        String(loan.customerCode || loan.customerId || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleStatusChange = (id, newStatus) => {
    updateLoan(id, { status: newStatus });
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Loan Portfolio Management
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Track sanctioned principal amounts, interest rates, installment cycles, and balances
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setIsAddLoanModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
          >
            <Plus className="w-4 h-4" />
            <span>Sanction New Loan</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar in Grey Card */}
      <div className="bg-gray-100 p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Loan No or Customer Name..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-gray-300 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-2.5" />
        </div>

        {/* Dropdown filters */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
          <div>
            <span className="text-gray-600 mr-2">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs font-extrabold text-gray-900 focus:outline-none"
            >
              <option value="ALL">All Status</option>
              <option value="Active">Active</option>
              <option value="Closed">Closed</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          <div>
            <span className="text-gray-600 mr-2">Frequency:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs font-extrabold text-gray-900 focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="Business Expansion Loan">Business Expansion</option>
              <option value="Working Capital Loan">Working Capital</option>
              <option value="Micro Finance Loan">Micro Finance</option>
              <option value="Vehicle Loan">Vehicle Loan</option>
            </select>
          </div>
        </div>
      </div>

      {/* LOANS TABLE IN GREY CARD CONTAINER */}
      <div className="bg-gray-100 rounded-3xl border border-gray-200 shadow-xs overflow-hidden p-2">
        <div className="overflow-x-auto bg-white rounded-2xl border border-gray-200">
          <table className="w-full text-left text-xs text-gray-800">
            <thead className="bg-gray-100 uppercase text-[10px] font-extrabold text-gray-700 border-b border-gray-200">
              <tr>
                <th className="p-4 text-center">Loan Details</th>
                <th className="p-4 text-center">Customer Name</th>
                <th className="p-4 text-center">Division</th>
                <th className="p-4 text-center">Given Cash (In Hand)</th>
                <th className="p-4 text-center">Loan Amount & Balance</th>
                <th className="p-4 text-center">Installment</th>
                <th className="p-4 text-center">Status</th>
                {isAdmin && <th className="p-4 text-center">Update Status</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 font-bold">
              {visibleLoans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-gray-500 font-semibold">
                    No loan records found.
                  </td>
                </tr>
              ) : (
                visibleLoans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-gray-50 transition-all">
                    {/* Loan Number & Type */}
                    <td className="p-4 text-center">
                      <div className="font-mono font-extrabold text-blue-700 text-xs">
                        {loan.loanNumber}
                      </div>
                      <div className="text-[11px] text-gray-900 font-extrabold mt-0.5">
                        {loan.loanType}
                      </div>
                      <div className="text-[10px] text-gray-500 mt-0.5 font-semibold">
                        Sanctioned: {formatDate(loan.loanDate)}
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="p-4 text-center">
                      <div className="font-extrabold text-gray-900">{loan.customerName}</div>
                      <div className="font-mono text-[10px] text-gray-500">ID: {loan.customerCode || loan.customerId}</div>
                    </td>

                    {/* Division */}
                    <td className="p-4 text-center">
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-extrabold text-[10px] border border-blue-200">
                        {loan.division}
                      </span>
                    </td>

                    {/* Given Cash & Rate */}
                    <td className="p-4 text-center">
                      <div className="font-extrabold text-emerald-700">
                        {formatCurrency(loan.disbursedAmount || loan.principalAmount)}
                      </div>
                      <div className="text-[10px] text-amber-700 font-extrabold">In-Hand (-{loan.interestRate}%)</div>
                    </td>

                    {/* Total & Remaining Balance */}
                    <td className="p-4 text-center">
                      <div className="text-gray-900 font-bold">
                        Loan Amt: <span>{formatCurrency(loan.loanAmount || loan.totalPayable)}</span>
                      </div>
                      <div className="text-rose-600 font-extrabold text-[11px]">
                        Remaining: {formatCurrency(loan.remainingBalance)}
                      </div>
                    </td>

                    {/* Collection Type & Installment */}
                    <td className="p-4 text-center">
                      <div className="font-extrabold text-blue-700 text-xs">
                        {formatCurrency(loan.installmentAmount)}
                      </div>
                      <div className="text-[10px] text-gray-600 font-extrabold uppercase">{loan.collectionType}</div>
                    </td>

                    {/* Status */}
                    <td className="p-4 text-center">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-lg border ${getStatusBadgeClass(
                          loan.status
                        )}`}
                      >
                        {loan.status}
                      </span>
                    </td>

                    {/* Admin Status Switcher */}
                    {isAdmin && (
                      <td className="p-4 text-center">
                        <select
                          value={loan.status}
                          onChange={(e) => handleStatusChange(loan.id, e.target.value)}
                          className="px-2 py-1 rounded-lg bg-gray-100 border border-gray-300 text-[11px] font-extrabold focus:outline-none"
                        >
                          <option value="Active">Active</option>
                          <option value="Closed">Closed</option>
                          <option value="Overdue">Overdue</option>
                        </select>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <LoanFormModal isOpen={isAddLoanModalOpen} onClose={() => setIsAddLoanModalOpen(false)} />
    </div>
  );
};

export default LoansPage;
