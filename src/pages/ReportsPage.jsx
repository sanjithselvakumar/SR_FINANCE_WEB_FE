import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDate } from "../utils/formatters";
import {
  BarChart3,
  Calendar,
  Building,
  UserCheck,
  Receipt,
  Download,
  Filter,
  TrendingUp,
  FileSpreadsheet
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

const ReportsPage = () => {
  const { collections, loans, customers, employees, settings } = useFinance();
  const { activeDivisionFilter } = useAuth();

  const [reportType, setReportType] = useState("daily");
  const [selectedDivision, setSelectedDivision] = useState("ALL");
  const [startDate, setStartDate] = useState("2026-07-01");
  const [endDate, setEndDate] = useState("2026-08-01");

  // Scoped collections
  const filteredCollections = collections.filter((c) => {
    if (activeDivisionFilter !== "ALL" && c.division !== activeDivisionFilter) return false;
    if (selectedDivision !== "ALL" && c.division !== selectedDivision) return false;
    return true;
  });

  const totalCollected = filteredCollections.reduce((s, c) => s + c.amount, 0);

  // Grouping for reports
  const divisionSummary = settings.divisions.map((div) => {
    const divCols = collections.filter((c) => c.division === div.id);
    const amount = divCols.reduce((s, c) => s + c.amount, 0);
    return { name: div.name, id: div.id, amount, count: divCols.length };
  });

  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,Receipt,Customer,Division,Amount,Date,Method,Employee\n";
    filteredCollections.forEach((c) => {
      csvContent += `${c.receiptNumber},"${c.customerName}",${c.division},${c.amount},${c.collectionDate},${c.paymentMethod},"${c.employeeName}"\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SR_Finance_Report_${reportType}_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Financial Analytics & Reports
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Generate division-wise, employee-wise, daily, and custom audit reports
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Export Report (CSV)</span>
        </button>
      </div>

      {/* Report Controls & Filters in Grey Card */}
      <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
        <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
          <Filter className="w-4 h-4 text-blue-600" />
          <h3 className="font-extrabold text-gray-900 text-xs uppercase tracking-wider">
            Report Parameters
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-bold text-gray-800">
          {/* Report Category */}
          <div>
            <label className="block text-gray-600 mb-1 text-center md:text-left">Select Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 font-extrabold text-gray-900 focus:outline-none"
            >
              <option value="daily">Daily Collection Report</option>
              <option value="weekly">Weekly Summary Report</option>
              <option value="monthly">Monthly Audit Report</option>
              <option value="yearly">Yearly Revenue Report</option>
              <option value="division">Division-wise Performance</option>
              <option value="employee">Employee-wise Field Report</option>
              <option value="customer">Customer Loan Ledger</option>
              <option value="collection">Complete Receipts Log</option>
            </select>
          </div>

          {/* Division Selector */}
          <div>
            <label className="block text-gray-600 mb-1 text-center md:text-left">Division Filter</label>
            <select
              value={selectedDivision}
              onChange={(e) => setSelectedDivision(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 font-extrabold text-gray-900 focus:outline-none"
            >
              <option value="ALL">All Divisions</option>
              {settings.divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-gray-600 mb-1 text-center md:text-left">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 font-bold text-gray-900 focus:outline-none text-center"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-gray-600 mb-1 text-center md:text-left">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 font-bold text-gray-900 focus:outline-none text-center"
            />
          </div>
        </div>
      </div>

      {/* SUMMARY STATS & CHARTS IN GREY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-2 text-center md:text-left">
          <span className="text-xs text-gray-600 font-extrabold block">Total Revenue Filtered</span>
          <h2 className="text-3xl font-extrabold text-blue-800">
            {formatCurrency(totalCollected)}
          </h2>
          <span className="text-[11px] text-gray-500 font-bold block">From {filteredCollections.length} total payments</span>
        </div>

        <div className="md:col-span-2 bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-3">
          <h3 className="font-extrabold text-gray-900 text-sm text-center md:text-left">
            Division Performance Comparison
          </h3>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={divisionSummary}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" />
                <XAxis dataKey="name" tick={{ fill: "#374151", fontSize: 11, fontWeight: 700 }} />
                <YAxis tick={{ fill: "#374151", fontSize: 11, fontWeight: 700 }} />
                <Tooltip formatter={(val) => [formatCurrency(val), "Collection"]} />
                <Bar dataKey="amount" fill="#2563eb" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* DETAILED DATA TABLE IN GREY CARD */}
      <div className="bg-gray-100 rounded-3xl border border-gray-200 shadow-xs overflow-hidden p-2">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-extrabold text-gray-900 text-base uppercase tracking-wider">
            {reportType} Detailed Breakdown
          </h3>
          <span className="text-xs text-gray-600 font-extrabold">{filteredCollections.length} Records</span>
        </div>

        <div className="overflow-x-auto bg-white rounded-2xl border border-gray-200">
          <table className="w-full text-left text-xs text-gray-800">
            <thead className="bg-gray-100 uppercase text-[10px] font-extrabold text-gray-700">
              <tr>
                <th className="p-3 text-center">Receipt No</th>
                <th className="p-3 text-center">Customer</th>
                <th className="p-3 text-center">Loan No</th>
                <th className="p-3 text-center">Division</th>
                <th className="p-3 text-center">Collection Date</th>
                <th className="p-3 text-center">Payment Method</th>
                <th className="p-3 text-center">Collector</th>
                <th className="p-3 text-center">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 font-bold">
              {filteredCollections.map((col) => (
                <tr key={col.id} className="hover:bg-gray-50">
                  <td className="p-3 text-center font-mono font-extrabold text-blue-700">
                    {col.receiptNumber}
                  </td>
                  <td className="p-3 text-center font-extrabold text-gray-900">{col.customerName}</td>
                  <td className="p-3 text-center font-mono text-gray-600">{col.loanNumber}</td>
                  <td className="p-3 text-center">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 text-[10px] font-extrabold border border-blue-200">
                      {col.division}
                    </span>
                  </td>
                  <td className="p-3 text-center">{formatDate(col.collectionDate)}</td>
                  <td className="p-3 text-center">{col.paymentMethod}</td>
                  <td className="p-3 text-center text-gray-600">{col.employeeName}</td>
                  <td className="p-3 text-center font-extrabold text-gray-900">
                    {formatCurrency(col.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
