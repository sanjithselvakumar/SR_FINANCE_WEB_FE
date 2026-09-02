import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/formatters";
import {
  Users,
  CalendarCheck,
  FileEdit,
  Receipt,
  PlusCircle,
  X,
  Save,
  Search
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const EmployeeDashboard = () => {
  const { currentUser } = useAuth();
  const { customers, loans, collections, changeRequests, addCollection } = useFinance();
  const navigate = useNavigate();

  const empDivision = currentUser?.division || "DIV1";
  const empId = currentUser?.id;
  const todayStr = new Date().toISOString().split("T")[0];

  // Scoped Division & Employee Data
  const assignedCustomers = customers.filter(
    (c) => c.assignedDivision === empDivision
  );

  const todayCollections = collections.filter(
    (c) => c.division === empDivision && c.employeeId === empId && c.collectionDate === todayStr
  );

  const pendingRequests = changeRequests.filter(
    (cr) => cr.requestedBy === empId && cr.status === "pending"
  );

  // Section 15 Required Metrics
  const todaysCollectionTotal = todayCollections.reduce((s, c) => s + Number(c.amount || 0), 0);
  const myCustomersCount = assignedCustomers.length;
  const todaysCollectionCount = todayCollections.length;
  const pendingRequestsCount = pendingRequests.length;

  // Add Collection Modal State
  const [isAddCollectionOpen, setIsAddCollectionOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [collectAmount, setCollectAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [remarks, setRemarks] = useState("Daily Collection");

  // Filter assigned customers based on search query
  const searchedCustomers = assignedCustomers.filter((cust) => {
    if (!customerSearchQuery.trim()) return true;
    const q = customerSearchQuery.toLowerCase();
    const matchName = cust.name?.toLowerCase().includes(q);
    const matchId = (cust.id || cust.customerId || "").toLowerCase().includes(q);
    const matchMobile = (cust.mobile || cust.phone || "").includes(q);
    return matchName || matchId || matchMobile;
  });

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId || c.customerId === selectedCustomerId);
  const activeLoan = selectedCustomer
    ? loans.find(
        (l) => l.customerId === selectedCustomer.id && (l.status === "Active" || l.status === "Overdue")
      )
    : null;

  const handleOpenModal = () => {
    setSelectedCustomerId("");
    setCustomerSearchQuery("");
    setCollectAmount("");
    setPaymentMethod("Cash");
    setRemarks("Daily Collection");
    setIsAddCollectionOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddCollectionOpen(false);
  };

  const handleSaveCollection = (e) => {
    e.preventDefault();
    if (!selectedCustomer || !collectAmount || Number(collectAmount) <= 0) {
      alert("Please select a customer and enter a valid collection amount.");
      return;
    }

    addCollection({
      loanId: activeLoan ? activeLoan.id : `LN-${selectedCustomer.id}`,
      loanNumber: activeLoan ? activeLoan.loanNumber : `SRF-LN-${selectedCustomer.id}`,
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      division: selectedCustomer.assignedDivision,
      employeeId: currentUser?.id || "EMP1002",
      employeeName: currentUser?.name || "Employee",
      amount: Number(collectAmount),
      paymentMethod,
      remarks: remarks || "Daily Collection",
      showReceipt: false
    });

    setIsAddCollectionOpen(false);
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Employee Workstation
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Welcome back, <span className="font-extrabold text-blue-700">{currentUser?.name}</span> &bull; Division:{" "}
            <span className="font-extrabold text-gray-900">{empDivision}</span>
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Collection</span>
        </button>
      </div>

      {/* 4 EMPLOYEE WORKSTATION CARDS (SECTION 15) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Today's Collection */}
        <div
          onClick={() => navigate("/employee/collections")}
          className="bg-gray-100 p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-blue-400 transition-all"
        >
          <div>
            <p className="text-xs font-extrabold text-gray-600">Today's Collection</p>
            <h3 className="text-2xl font-extrabold text-blue-800 mt-1">
              {formatCurrency(todaysCollectionTotal)}
            </h3>
            <span className="text-[11px] text-blue-700 font-bold mt-1 block">Live Shift Revenue</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-800 flex items-center justify-center">
            <CalendarCheck className="w-6 h-6" />
          </div>
        </div>

        {/* 2. My Customers */}
        <div
          onClick={() => navigate("/employee/customers")}
          className="bg-gray-100 p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-blue-400 transition-all"
        >
          <div>
            <p className="text-xs font-extrabold text-gray-600">My Customers</p>
            <h3 className="text-2xl font-extrabold text-gray-900 mt-1">{myCustomersCount}</h3>
            <span className="text-[11px] text-gray-500 font-semibold mt-1 block">{empDivision} Portfolio</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-700 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* 3. Today's Collection Count */}
        <div
          onClick={() => navigate("/employee/collections")}
          className="bg-gray-100 p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-indigo-400 transition-all"
        >
          <div>
            <p className="text-xs font-extrabold text-gray-600">Today's Collection Count</p>
            <h3 className="text-2xl font-extrabold text-indigo-700 mt-1">{todaysCollectionCount}</h3>
            <span className="text-[11px] text-gray-500 font-semibold mt-1 block">Receipts logged</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 text-indigo-700 flex items-center justify-center">
            <Receipt className="w-6 h-6" />
          </div>
        </div>

        {/* 4. Pending Change Requests */}
        <div
          onClick={() => navigate("/employee/change-requests")}
          className="bg-gray-100 p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-amber-400 transition-all"
        >
          <div>
            <p className="text-xs font-extrabold text-gray-600">Pending Change Requests</p>
            <h3 className="text-2xl font-extrabold text-amber-600 mt-1">{pendingRequestsCount}</h3>
            <span className="text-[11px] text-amber-700 font-bold mt-1 block">Awaiting Admin Review</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-600/10 text-amber-700 flex items-center justify-center">
            <FileEdit className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* ADD COLLECTION MODAL */}
      {isAddCollectionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-300 overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-6 py-4 bg-gray-100 border-b border-gray-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-gray-900 font-extrabold text-base">
                <PlusCircle className="w-5 h-5 text-blue-600" />
                <span>Record New Collection</span>
              </div>
              <button
                onClick={handleCloseModal}
                className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-200 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveCollection} className="p-6 space-y-4 text-xs font-bold text-gray-800 overflow-y-auto flex-1 min-w-0">
              {/* Customer Selection: Search Bar & Dropdown Select */}
              <div className="space-y-2 min-w-0">
                <label className="block font-extrabold text-gray-700">
                  Select Customer <span className="text-rose-600">*</span>
                </label>
                
                {/* 1. Search Bar */}
                <div className="relative">
                  <input
                    type="text"
                    value={customerSearchQuery}
                    onChange={(e) => setCustomerSearchQuery(e.target.value)}
                    placeholder="Search by name, ID, or phone..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-300 text-xs font-semibold focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500"
                  />
                  <Search className="w-4 h-4 text-blue-600 absolute left-3 top-2.5" />
                </div>

                {/* 2. Dropdown Select Menu */}
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  required
                  className="w-full max-w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer text-xs truncate"
                >
                  <option value="">
                    {searchedCustomers.length === 0
                      ? "-- No customers match search --"
                      : "-- Or Select Customer from Dropdown --"}
                  </option>
                  {searchedCustomers.map((cust) => (
                    <option key={cust.id || cust.customerId} value={cust.id || cust.customerId}>
                      {cust.name} ({cust.customerId || cust.id}) &bull; {cust.mobile || cust.phone}
                    </option>
                  ))}
                </select>
              </div>

              {/* Selected Customer & Active Loan Summary Card */}
              {selectedCustomer && (
                <div className="p-4 bg-gradient-to-br from-blue-50/80 to-indigo-50/60 border border-blue-200 rounded-2xl space-y-3 text-xs">
                  {/* Customer Top Header */}
                  <div className="flex items-center justify-between border-b border-blue-200/60 pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-xs shadow-xs shrink-0">
                        {selectedCustomer.name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-gray-900 text-xs">{selectedCustomer.name}</h4>
                        <p className="font-mono text-[11px] text-blue-700 font-bold mt-0.5">
                          ID: {selectedCustomer.id} &bull; Div: {selectedCustomer.assignedDivision}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomerId("");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-700 font-extrabold text-[11px] hover:bg-blue-200 transition-all cursor-pointer"
                    >
                      Change
                    </button>
                  </div>

                  {/* Customer Contact & Occupation Info */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-gray-700">
                    <div>
                      <span className="text-gray-500 font-semibold block">Mobile:</span>
                      <span className="text-gray-900">{selectedCustomer.mobile}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 font-semibold block">Occupation:</span>
                      <span className="text-gray-900">{selectedCustomer.occupation || "N/A"}</span>
                    </div>
                  </div>

                  {/* Active Loan Details */}
                  {activeLoan ? (
                    <div className="bg-white p-3 rounded-xl border border-blue-200 space-y-2 mt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-gray-700">Active Loan:</span>
                        <span className="font-mono font-extrabold text-blue-800">{activeLoan.loanNumber}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-[11px] font-extrabold pt-2 border-t border-gray-100">
                        <div>
                          <span className="text-gray-500 text-[10px] block font-semibold">Total Loan</span>
                          <span className="text-gray-900">{formatCurrency(activeLoan.totalPayable)}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 text-[10px] block font-semibold">Paid Amount</span>
                          <span className="text-emerald-700">{formatCurrency(activeLoan.paidAmount)}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-gray-500 text-[10px] block font-semibold">Remaining</span>
                          <span className="text-rose-700">{formatCurrency(activeLoan.remainingBalance)}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[11px] text-gray-500 italic bg-white p-2.5 rounded-xl border border-gray-200">
                      No active loan linked. Collection will record under customer profile.
                    </p>
                  )}
                </div>
              )}

              {/* Collection Amount (₹) */}
              <div className="space-y-1.5">
                <label className="block font-extrabold text-gray-700">
                  Collection Amount (₹) <span className="text-rose-600">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={collectAmount}
                  onChange={(e) => setCollectAmount(e.target.value)}
                  placeholder="Enter amount (e.g. 500)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold text-sm text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-1.5">
                <label className="block font-extrabold text-gray-700">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer text-xs"
                >
                  <option value="Cash">Cash</option>
                  <option value="GPay">GPay</option>
                </select>
              </div>

              {/* Remarks */}
              <div className="space-y-1.5">
                <label className="block font-extrabold text-gray-700">Remarks</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Daily Collection"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 flex justify-end gap-3 border-t border-gray-200 shrink-0">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition-all text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
