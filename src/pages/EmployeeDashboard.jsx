import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/formatters";
import {
  Users,
  CalendarCheck,
  FileEdit,
  Receipt,
  Plus,
  CheckCircle2,
  Phone
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const EmployeeDashboard = () => {
  const { currentUser } = useAuth();
  const { customers, collections, changeRequests, addCollection } = useFinance();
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

  // Collection Entry Form State
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [collectAmount, setCollectAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [remarks, setRemarks] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenCollect = (cust) => {
    setSelectedCustomer(cust);
    setCollectAmount("");
    setRemarks("Daily Collection");
    setIsModalOpen(true);
  };

  const handleSaveCollection = (e) => {
    e.preventDefault();
    if (!selectedCustomer || !collectAmount) return;

    addCollection({
      loanId: `LN-${selectedCustomer.id}`,
      loanNumber: `SRF-LN-${selectedCustomer.id}`,
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      division: selectedCustomer.assignedDivision,
      employeeId: currentUser?.id || "EMP1002",
      employeeName: currentUser?.name || "Employee",
      amount: Number(collectAmount),
      paymentMethod,
      remarks: remarks || "Daily Collection"
    });

    setIsModalOpen(false);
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
          onClick={() => navigate("/employee/customers")}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
        >
          <Users className="w-4 h-4" />
          <span>Find Customer</span>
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

      {/* ASSIGNED ROUTE CUSTOMERS FOR QUICK COLLECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-gray-900 text-base">Assigned Division Customers</h3>
              <p className="text-xs text-gray-600 font-semibold">Click "Collect" to record payment</p>
            </div>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-extrabold rounded-full border border-blue-200">
              {empDivision}
            </span>
          </div>

          <div className="space-y-3">
            {assignedCustomers.map((cust) => (
              <div
                key={cust.id}
                className="p-4 rounded-2xl bg-white border border-gray-200 flex items-center justify-between gap-3 shadow-xs"
              >
                <div>
                  <h4 className="font-extrabold text-gray-900 text-sm">{cust.name}</h4>
                  <p className="font-mono text-xs text-blue-700 font-bold">{cust.id}</p>
                  <p className="text-[11px] text-gray-500 font-semibold flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3 text-blue-600" /> {cust.mobile}
                  </p>
                </div>

                <button
                  onClick={() => handleOpenCollect(cust)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Collect</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* LOGGED COLLECTIONS TODAY */}
        <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-gray-900 text-base">Logged Receipts Today</h3>
              <p className="text-xs text-gray-600 font-semibold">Shift activity register</p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-blue-600" />
          </div>

          {todayCollections.length === 0 ? (
            <div className="text-center py-12 text-gray-500 font-semibold text-xs bg-white rounded-2xl border border-gray-200">
              No collections logged yet today. Select a customer to log collection!
            </div>
          ) : (
            <div className="space-y-3">
              {todayCollections.map((col) => (
                <div
                  key={col.id}
                  className="p-4 rounded-2xl bg-white border border-gray-200 flex items-center justify-between shadow-xs"
                >
                  <div>
                    <span className="font-mono text-xs font-extrabold text-blue-700">
                      {col.receiptNumber}
                    </span>
                    <h4 className="font-extrabold text-gray-900 text-xs">{col.customerName}</h4>
                    <p className="text-[11px] text-gray-500 italic mt-0.5">{col.remarks}</p>
                  </div>

                  <div className="text-right">
                    <span className="text-base font-extrabold text-gray-900 block">
                      {formatCurrency(col.amount)}
                    </span>
                    <span className="text-[10px] text-blue-700 font-extrabold uppercase">{col.paymentMethod}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QUICK COLLECTION MODAL */}
      {isModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-300 p-6 space-y-4">
            <h3 className="font-extrabold text-gray-900 text-base text-center">
              Record Collection - {selectedCustomer.name}
            </h3>
            <p className="text-xs text-gray-600 text-center font-bold">
              ID: <span className="font-mono text-blue-700">{selectedCustomer.id}</span>
            </p>

            <form onSubmit={handleSaveCollection} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1 text-gray-800 text-center">Collection Amount (₹) *</label>
                <input
                  type="number"
                  value={collectAmount}
                  onChange={(e) => setCollectAmount(e.target.value)}
                  required
                  placeholder="500"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold text-base text-blue-700 text-center focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-gray-800 text-center">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-center focus:outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI (GPay / PhonePe)">UPI (GPay / PhonePe)</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cheque">Cheque</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-gray-800 text-center">Remarks</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="e.g. Daily collection"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none text-center"
                />
              </div>

              <div className="pt-4 flex justify-center gap-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 text-white font-extrabold shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-900 text-center flex items-center justify-center gap-2"
                >
                  Save & Generate Receipt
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
