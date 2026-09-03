import React, { useState } from "react";
import { Search, CheckCircle2, Receipt } from "lucide-react";
import { useFinance } from "../../context/FinanceContext";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/formatters";

const CollectionForm = ({ onCollectionSaved, preselectedCustomer = null }) => {
  const { customers, loans, addCollection } = useFinance();
  const { currentUser, isAdmin, activeDivisionFilter } = useAuth();

  const [customerSearchQuery, setCustomerSearchQuery] = useState(
    preselectedCustomer ? `${preselectedCustomer.name} (${preselectedCustomer.id})` : ""
  );
  const [selectedLoan, setSelectedLoan] = useState(() => {
    if (preselectedCustomer) {
      return (
        loans.find(
          (l) => (l.customerId === preselectedCustomer.rawId || l.customerCode === preselectedCustomer.id || l.customerCode === preselectedCustomer.customerId) && 
                 (l.status === "Active" || l.status === "Overdue")
        ) || null
      );
    }
    return null;
  });

  const [amount, setAmount] = useState(selectedLoan?.installmentAmount || "");
  const [collectionDate, setCollectionDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [remarks, setRemarks] = useState("");
  const [proofUrl, setProofUrl] = useState("");

  const userDiv = currentUser?.division || "DIV1";
  const targetDivision = isAdmin ? activeDivisionFilter : userDiv;

  const filteredCustomers = customers.filter(
    (c) => targetDivision === "ALL" || c.assignedDivision === targetDivision
  );

  const searchedCustomers = customerSearchQuery && !selectedLoan
    ? filteredCustomers.filter(
        (c) =>
          c.name.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
          c.id.toLowerCase().includes(customerSearchQuery.toLowerCase()) ||
          c.mobile.includes(customerSearchQuery)
      )
    : [];

  const handleSelectCustomer = (cust) => {
    const foundLoan = loans.find(
      (l) => (l.customerId === cust.rawId || l.customerCode === cust.id || l.customerCode === cust.customerId) && 
             (l.status === "Active" || l.status === "Overdue")
    );
    if (foundLoan) {
      setSelectedLoan(foundLoan);
      setAmount(foundLoan.installmentAmount);
      setCustomerSearchQuery(`${cust.name} (${cust.id})`);
    } else {
      alert(`No active or overdue loan found for ${cust.name}`);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedLoan || !amount) {
      alert("Please select a customer with an active loan and enter a valid collection amount.");
      return;
    }

    const newCollection = addCollection({
      loanId: selectedLoan.id,
      loanNumber: selectedLoan.loanNumber,
      customerId: selectedLoan.customerId,
      customerName: selectedLoan.customerName,
      division: selectedLoan.division,
      employeeId: currentUser?.id || "EMP1002",
      employeeName: currentUser?.name || "Collector",
      amount: Number(amount),
      collectionDate,
      paymentMethod,
      remarks: remarks || "Daily Collection",
      proofUrl: proofUrl || null
    });

    if (!preselectedCustomer) {
      setSelectedLoan(null);
      setCustomerSearchQuery("");
      setAmount("");
      setRemarks("");
      setProofUrl("");
    }

    if (onCollectionSaved) onCollectionSaved(newCollection);
  };

  return (
    <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-6">
      <div className="flex items-center gap-2 border-b border-gray-200 pb-4">
        <Receipt className="w-5 h-5 text-blue-600" />
        <h2 className="font-extrabold text-gray-900 text-base">
          Log New Installment Collection
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold">
        {/* Customer Search & Dropdown Select */}
        <div className="space-y-2">
          <label className="block mb-1 text-gray-800 font-extrabold">
            Select Customer (Search or Pick from Dropdown) *
          </label>

          {/* 1. Search Bar */}
          <div className="relative">
            <input
              type="text"
              value={customerSearchQuery}
              onChange={(e) => {
                setCustomerSearchQuery(e.target.value);
                setSelectedLoan(null);
              }}
              placeholder="Type customer name, ID, or phone..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-gray-300 text-xs font-extrabold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Search className="w-4 h-4 text-blue-600 absolute left-3 top-3" />
          </div>

          {/* 2. Dropdown Select Menu */}
          <select
            value={selectedLoan ? (selectedLoan.customerCode || selectedLoan.customerId) : ""}
            onChange={(e) => {
              const cust = filteredCustomers.find((c) => c.id === e.target.value || c.customerId === e.target.value);
              if (cust) handleSelectCustomer(cust);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer text-xs"
          >
            <option value="">-- Or Pick Customer from Dropdown List --</option>
            {filteredCustomers.map((cust) => (
              <option key={cust.id || cust.customerId} value={cust.id || cust.customerId}>
                {cust.name} ({cust.customerId || cust.id}) &bull; {cust.mobile || cust.phone}
              </option>
            ))}
          </select>

          {/* Search Dropdown matching suggestions */}
          {searchedCustomers.length > 0 && !selectedLoan && (
            <div className="bg-white rounded-2xl shadow-xl border border-gray-300 max-h-48 overflow-y-auto p-2 space-y-1 mt-1">
              {searchedCustomers.map((cust) => (
                <div
                  key={cust.id}
                  onClick={() => handleSelectCustomer(cust)}
                  className="p-2.5 rounded-xl hover:bg-blue-50 cursor-pointer flex items-center justify-between transition-all"
                >
                  <div>
                    <span className="font-extrabold text-gray-900 text-xs">{cust.name}</span>
                    <span className="font-mono text-[10px] text-blue-700 ml-2 font-bold">{cust.id}</span>
                  </div>
                  <span className="text-[11px] text-gray-600 font-bold">{cust.mobile}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Loan Banner */}
        {selectedLoan && (
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in">
            <div>
              <span className="font-mono font-extrabold text-blue-800 text-sm">
                Loan #{selectedLoan.loanNumber}
              </span>
              <p className="font-extrabold text-gray-900 text-xs mt-0.5">
                Customer: {selectedLoan.customerName} ({selectedLoan.customerCode || selectedLoan.customerId})
              </p>
              <p className="text-[11px] text-gray-600 font-bold">
                {selectedLoan.loanType} &bull; Division: {selectedLoan.division}
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs text-gray-600 font-bold block">Remaining Loan Balance:</span>
              <span className="text-lg font-extrabold text-rose-700">
                {formatCurrency(selectedLoan.remainingBalance)}
              </span>
            </div>
          </div>
        )}

        {/* Input Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block mb-1 text-gray-800">Collection Amount (₹) *</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              placeholder="500"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-extrabold text-base text-blue-800 focus:outline-none"
            />
          </div>

          <div>
            <label className="block mb-1 text-gray-800">Collection Date</label>
            <input
              type="date"
              value={collectionDate}
              onChange={(e) => setCollectionDate(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-bold focus:outline-none"
            />
          </div>

          <div>
            <label className="block mb-1 text-gray-800">Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-bold focus:outline-none"
            >
              <option value="Cash">Cash</option>
              <option value="GPay">GPay</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block mb-1 text-gray-800">Remarks / Notes</label>
          <input
            type="text"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="e.g. Daily installment collected on field route"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 focus:outline-none"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white font-extrabold text-xs shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Submit Collection & Print Receipt</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default CollectionForm;
