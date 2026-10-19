import React, { useState, useEffect } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  Edit,
  Trash2,
  Eye,
  SlidersHorizontal,
  FileSpreadsheet,
  Upload,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import CustomerFormModal from "../components/forms/CustomerFormModal";
import ImportCustomerModal from "../components/forms/ImportCustomerModal";
import { exportCustomersToExcel } from "../utils/excelUtils";
import { formatCurrency } from "../utils/formatters";

const CustomersPage = () => {
  const { customers, deleteCustomer, employees, loans } = useFinance();
  const { isAdmin, activeDivisionFilter, setActiveDivisionFilter, userDivision } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedIds, setSelectedIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState(null);

  // Sorting state: default by customer ID in ascending order
  const [sortField, setSortField] = useState("id");
  const [sortOrder, setSortOrder] = useState("asc");

  const getAgentName = (cust) => {
    if (cust.assignedEmployeeName) return cust.assignedEmployeeName;
    const empId = cust.assignedEmployeeId;
    if (empId) {
      const emp = employees.find(
        (e) => e.id === empId || e.rawId === Number(empId) || e.employeeId === empId || e.id === `EMP${empId}`
      );
      if (emp) return emp.name;
    }
    const div = cust.assignedDivision || cust.division || (cust.divisionId ? `DIV${cust.divisionId}` : "");
    if (div === "DIV1" || cust.divisionId === 1) return "Kavi";
    if (div === "DIV2" || cust.divisionId === 2) return "Subramani";
    return "Unassigned";
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Scoped customer dataset based on division filter and search query
  const targetDivision = isAdmin ? activeDivisionFilter : userDivision;

  const visibleCustomers = customers.filter((cust) => {
    // Hide inactive / deleted customers
    if (cust.status && cust.status.toLowerCase() === "inactive") {
      return false;
    }

    if (targetDivision !== "ALL" && cust.assignedDivision !== targetDivision) {
      return false;
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = cust.name?.toLowerCase().includes(q);
      const matchId = cust.id?.toLowerCase().includes(q);
      const matchMobile = cust.mobile?.includes(q);
      const matchAadhaar = cust.aadhaar?.includes(q);
      return matchName || matchId || matchMobile || matchAadhaar;
    }

    return true;
  });

  const sortedCustomers = [...visibleCustomers].sort((a, b) => {
    let result = 0;
    if (sortField === "id" || sortField === "customerId") {
      const numA = parseInt(a.customerId || a.id, 10);
      const numB = parseInt(b.customerId || b.id, 10);
      if (!isNaN(numA) && !isNaN(numB)) {
        result = numA - numB;
      } else {
        result = String(a.customerId || a.id || "").localeCompare(String(b.customerId || b.id || ""), undefined, { numeric: true });
      }
    } else if (sortField === "name") {
      result = (a.name || "").localeCompare(b.name || "");
    } else if (sortField === "phone") {
      result = (a.phone || a.mobile || "").localeCompare(b.phone || b.mobile || "");
    } else if (sortField === "division") {
      result = (a.assignedDivision || "").localeCompare(b.assignedDivision || "");
    } else if (sortField === "agent") {
      result = getAgentName(a).localeCompare(getAgentName(b));
    }
    return sortOrder === "asc" ? result : -result;
  });

  const getCustKey = (cust) => String(cust.id || cust.customerId || cust.rawId);

  const isAllSelected =
    sortedCustomers.length > 0 &&
    sortedCustomers.every((cust) => selectedIds.includes(getCustKey(cust)));

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allKeys = sortedCustomers.map((c) => getCustKey(c));
      setSelectedIds(allKeys);
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (cust, e) => {
    e.stopPropagation();
    const key = getCustKey(cust);
    setSelectedIds((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectedCustomers = sortedCustomers.filter((c) =>
    selectedIds.includes(getCustKey(c))
  );

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      confirm(
        `Are you sure you want to deactivate/delete ${selectedIds.length} selected customer(s)?`
      )
    ) {
      for (const cust of selectedCustomers) {
        await deleteCustomer(cust.rawId || cust.customerId || cust.id);
      }
      setSelectedIds([]);
    }
  };

  const handleOpenAddModal = () => {
    navigate("/customers/add");
  };

  const handleOpenEditModal = (customer, e) => {
    e.stopPropagation();
    setCustomerToEdit(customer);
    setIsFormModalOpen(true);
  };

  const handleDelete = async (cust, e) => {
    e.stopPropagation();
    const custId = cust.customerId || cust.id;
    const custName = cust.name;
    if (confirm(`Are you sure you want to deactivate customer ${custName} (${custId})?`)) {
      await deleteCustomer(cust.rawId || custId);
      setSelectedIds((prev) => prev.filter((k) => k !== getCustKey(cust)));
    }
  };


  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-slate-50/50 min-h-screen text-gray-900 pb-20 md:pb-8">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight">
            Customer Directory (View Customers)
          </h1>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            View customer profiles, active loans, contact info, and division assignments.
          </p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => exportCustomersToExcel(visibleCustomers, employees)}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              title="Export visible customer list to Excel sheet"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>EXPORT EXCEL</span>
            </button>

            <button
              onClick={() => setIsImportModalOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              title="Import customers from Excel or CSV file"
            >
              <Upload className="w-4 h-4" />
              <span>IMPORT CUSTOMERS</span>
            </button>
          </div>
        )}
      </div>

      {/* BULK SELECTION ACTION TOOLBAR FOR ADMIN */}
      {isAdmin && selectedIds.length > 0 && (
        <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-4 rounded-2xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <span className="bg-blue-500 text-white text-xs font-extrabold px-3 py-1 rounded-lg">
              {selectedIds.length} Selected
            </span>
            <span className="text-xs text-blue-100 font-semibold">
              Select customer action:
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => exportCustomersToExcel(selectedCustomers, employees)}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 rounded-xl text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Selected ({selectedIds.length})</span>
            </button>

            <button
              onClick={handleBulkDelete}
              className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 rounded-xl text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>

            <button
              onClick={() => setSelectedIds([])}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-white text-xs font-bold transition-all cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* 2. SEARCH & DIVISION FILTER BAR */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search customer name or ID (e.g. 1, 2, 3...)..."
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

        {/* Sort Order Quick Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition-all cursor-pointer border border-gray-200"
            title="Toggle Ascending / Descending order"
          >
            {sortOrder === "asc" ? (
              <ArrowUp className="w-3.5 h-3.5 text-blue-600" />
            ) : (
              <ArrowDown className="w-3.5 h-3.5 text-blue-600" />
            )}
            <span>Order: {sortOrder === "asc" ? "Ascending (1 → 9)" : "Descending (9 → 1)"}</span>
          </button>
        </div>
      </div>

      {/* 3. CUSTOMER RECORDS (Desktop Table + Mobile Cards) */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-800">
            <thead className="bg-gray-50 uppercase text-[10px] font-extrabold text-gray-600 border-b border-gray-200">
              <tr>
                {isAdmin && (
                  <th className="p-3.5 text-center w-10">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={handleSelectAll}
                      className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                      title="Select / Deselect All Visible Customers"
                    />
                  </th>
                )}
                <th
                  className="p-3.5 text-left cursor-pointer hover:text-blue-600 transition-colors select-none"
                  onClick={() => handleSort("name")}
                  title="Click to sort by Name"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Customer Name</span>
                    {sortField === "name" ? (
                      sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-blue-600" /> : <ArrowDown className="w-3 h-3 text-blue-600" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    )}
                  </div>
                </th>
                <th
                  className="p-3.5 text-center cursor-pointer hover:text-blue-600 transition-colors select-none"
                  onClick={() => handleSort("id")}
                  title="Click to sort by Customer ID"
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Customer ID</span>
                    {sortField === "id" ? (
                      sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-blue-600" /> : <ArrowDown className="w-3 h-3 text-blue-600" />
                    ) : (
                      <ArrowUpDown className="w-3 h-3 text-gray-400" />
                    )}
                  </div>
                </th>
                <th className="p-3.5 text-center">Phone</th>
                <th className="p-3.5 text-center">Division</th>
                <th className="p-3.5 text-right">Loan Amount</th>
                <th className="p-3.5 text-left">Agent</th>
                <th className="p-3.5 text-left">Address / Area</th>
                <th className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-semibold">
              {sortedCustomers.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 8 : 7} className="p-10 text-center text-gray-500 font-medium">
                    No customers found.
                  </td>
                </tr>
              ) : (
                sortedCustomers.map((cust) => {
                  const key = getCustKey(cust);
                  const isSelected = selectedIds.includes(key);
                  const custLoans = loans?.filter(
                    (l) => (String(l.customerId) === String(cust.rawId || cust.id) ||
                            String(l.customerCode) === String(cust.id || cust.customerId))
                  ) || [];

                  const activeLoans = custLoans.filter(
                    (l) => (l.status === "Active" || l.status === "Overdue") && Number(l.remainingBalance || 0) > 0
                  );
                  const effectiveLoans = activeLoans.length > 0 ? activeLoans : (custLoans.filter(l => l.status === "Active" || l.status === "Overdue").length > 0 ? custLoans.filter(l => l.status === "Active" || l.status === "Overdue") : custLoans);
                  const hasLoans = effectiveLoans.length > 0;
                  const combinedTotalPayable = effectiveLoans.reduce((sum, l) => sum + Number(l.totalPayable || 0), 0);
                  const combinedRemainingBalance = effectiveLoans.reduce((sum, l) => sum + Number(l.remainingBalance || 0), 0);
                  const isMultiLoan = activeLoans.length > 1;

                  return (
                    <tr
                      key={cust.id || cust.customerId}
                      onClick={() => navigate(`/customers/${cust.id || cust.customerId}`)}
                      className={`transition-all cursor-pointer ${
                        isSelected ? "bg-blue-50/70 hover:bg-blue-50" : "hover:bg-gray-50"
                      }`}
                    >
                      {isAdmin && (
                        <td
                          className="p-3.5 text-center"
                          onClick={(e) => handleToggleSelect(cust, e)}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => handleToggleSelect(cust, e)}
                            className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                          />
                        </td>
                      )}

                      <td className="p-3.5 text-left font-extrabold text-gray-900">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={cust.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"}
                            alt={cust.name}
                            className="w-8 h-8 rounded-full object-cover ring-2 ring-blue-600"
                          />
                          <div>
                            <div className="font-extrabold text-gray-900">{cust.name}</div>
                            {cust.occupation && (
                              <div className="text-[10px] text-gray-500 font-normal">{cust.occupation}</div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5 text-center font-mono font-bold text-blue-600">
                        {cust.customerId || cust.id}
                      </td>

                      <td className="p-3.5 text-center text-gray-800 font-bold">
                        {cust.phone || cust.mobile || "—"}
                      </td>

                      <td className="p-3.5 text-center">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-extrabold border border-blue-200">
                          {cust.assignedDivision || cust.division || (cust.divisionId ? `DIV${cust.divisionId}` : "DIV1")}
                        </span>
                      </td>

                      <td className="p-3.5 text-right">
                        {hasLoans ? (
                          <div className="flex flex-col items-end">
                            <div className="flex items-center gap-1.5">
                              <span className="font-extrabold text-emerald-700">
                                {formatCurrency(combinedTotalPayable)}
                              </span>
                              {isMultiLoan && (
                                <span className="px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[9px] font-black border border-blue-200">
                                  {activeLoans.length} Loans
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-gray-500 font-semibold">
                              Bal: <span className={Number(combinedRemainingBalance) === 0 ? "text-emerald-600 font-extrabold" : "text-rose-600 font-extrabold"}>
                                {formatCurrency(combinedRemainingBalance)}
                              </span>
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-gray-400 font-medium italic">No active loan</span>
                        )}
                      </td>

                      <td className="p-3.5 text-left text-gray-700 font-semibold">
                        {getAgentName(cust)}
                      </td>

                      <td className="p-3.5 text-left text-gray-600 truncate max-w-xs">
                        {cust.address}
                      </td>

                      <td className="p-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => navigate(`/customers/${cust.id || cust.customerId}`)}
                            className="p-1.5 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100 transition-all"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                onClick={(e) => handleOpenEditModal(cust, e)}
                                className="p-1.5 rounded-lg text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all"
                                title="Edit Customer"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={(e) => handleDelete(cust, e)}
                                className="p-1.5 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 transition-all"
                                title="Remove/Deactivate Customer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards View */}
        <div className="block md:hidden p-4 space-y-3">
          {sortedCustomers.length === 0 ? (
            <div className="p-8 text-center text-gray-500 font-medium">
              No customers found.
            </div>
          ) : (
            sortedCustomers.map((cust) => {
              const custLoans = loans?.filter(
                (l) => (String(l.customerId) === String(cust.rawId || cust.id) ||
                        String(l.customerCode) === String(cust.id || cust.customerId))
              ) || [];
              const activeLoans = custLoans.filter(
                (l) => (l.status === "Active" || l.status === "Overdue") && Number(l.remainingBalance || 0) > 0
              );
              const effectiveLoans = activeLoans.length > 0 ? activeLoans : (custLoans.filter(l => l.status === "Active" || l.status === "Overdue").length > 0 ? custLoans.filter(l => l.status === "Active" || l.status === "Overdue") : custLoans);
              const hasLoans = effectiveLoans.length > 0;
              const combinedTotalPayable = effectiveLoans.reduce((sum, l) => sum + Number(l.totalPayable || 0), 0);
              const combinedRemainingBalance = effectiveLoans.reduce((sum, l) => sum + Number(l.remainingBalance || 0), 0);
              const isMultiLoan = activeLoans.length > 1;
              
              return (
              <div
                key={cust.id || cust.customerId}
                onClick={() => navigate(`/customers/${cust.id || cust.customerId}`)}
                className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-2.5 cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={cust.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"}
                      alt={cust.name}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-600"
                    />
                    <div>
                      <h4 className="font-extrabold text-gray-900 text-sm">{cust.name}</h4>
                      <span className="font-mono text-[11px] text-blue-600 font-bold">
                        {cust.customerId || cust.id} &bull; {cust.assignedDivision || cust.division || "DIV1"}
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-gray-600">
                    📞 {cust.phone || cust.mobile || "—"}
                  </span>
                </div>

                <div className="text-xs text-gray-600 space-y-1 pt-1 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Agent:</span>
                    <span className="font-bold text-gray-900">{getAgentName(cust)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Loan Info:</span>
                    {hasLoans ? (
                      <div className="text-right flex items-center gap-1.5">
                        <span className="font-extrabold text-emerald-700">{formatCurrency(combinedTotalPayable)}</span>
                        {isMultiLoan && (
                          <span className="px-1 py-0.5 rounded bg-blue-100 text-blue-800 text-[8px] font-black border border-blue-200">
                            {activeLoans.length} Loans
                          </span>
                        )}
                        <span className="text-[10px] text-gray-500">
                          (Bal: <span className={Number(combinedRemainingBalance) === 0 ? "text-emerald-600 font-extrabold" : "text-rose-600 font-bold"}>{formatCurrency(combinedRemainingBalance)}</span>)
                        </span>
                      </div>
                    ) : (
                      <span className="text-gray-400 italic">No active loan</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Address:</span>
                    <span className="font-semibold text-gray-800 truncate max-w-[200px]">{cust.address}</span>
                  </div>
                </div>

                <div
                  className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => navigate(`/customers/${cust.id || cust.customerId}`)}
                    className="px-2.5 py-1 text-xs font-bold text-blue-600 bg-blue-50 rounded-lg flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Details</span>
                  </button>

                  {isAdmin && (
                    <>
                      <button
                        onClick={(e) => handleOpenEditModal(cust, e)}
                        className="px-2.5 py-1 text-xs font-bold text-indigo-600 bg-indigo-50 rounded-lg flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={(e) => handleDelete(cust, e)}
                        className="px-2.5 py-1 text-xs font-bold text-rose-600 bg-rose-50 rounded-lg flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
              );
            })
          )}
        </div>
      </div>


      {/* Customer Form Modal */}
      <CustomerFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setCustomerToEdit(null);
        }}
        customerToEdit={customerToEdit}
      />

      {/* Import Customer Modal */}
      <ImportCustomerModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />
    </div>
  );
};

export default CustomersPage;
