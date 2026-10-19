import React, { useState, useEffect } from "react";
import { useFinance } from "../../context/FinanceContext";
import { X, Landmark, Save, Calculator } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";

const LoanFormModal = ({ isOpen, onClose, customerIdDefault = "" }) => {
  const { addLoan, customers, settings, loans } = useFinance();

  const [formData, setFormData] = useState({
    customerId: "",
    loanType: "Business Expansion Loan",
    principalAmount: "100000",
    interestRate: settings.defaultInterestRate || "12",
    loanDate: new Date().toISOString().split("T")[0],
    endDate: "",
    collectionType: "Daily",
    installmentAmount: "500"
  });

  useEffect(() => {
    if (customerIdDefault) {
      setFormData((prev) => ({ ...prev, customerId: customerIdDefault }));
    } else if (customers.length > 0 && !formData.customerId) {
      setFormData((prev) => ({ ...prev, customerId: customers[0].id }));
    }
  }, [customerIdDefault, customers, isOpen]);

  const selectedCust = customers.find(
    (c) => String(c.id) === String(formData.customerId) || String(c.rawId) === String(formData.customerId)
  );

  const previewLoanNumber = React.useMemo(() => {
    if (!selectedCust) return "";
    const custCode = String(selectedCust.customerId || selectedCust.id || "").replace(/\D/g, "");
    if (!custCode) return "";

    const custLoans = (loans || []).filter(
      (l) =>
        String(l.customerId) === String(selectedCust.rawId || selectedCust.id) ||
        String(l.customerCode) === custCode ||
        String(l.customerId) === custCode
    );

    const getSuffix = (index) => {
      let suffix = "";
      while (index >= 0) {
        suffix = String.fromCharCode(65 + (index % 26)) + suffix;
        index = Math.floor(index / 26) - 1;
      }
      return suffix;
    };

    const usedSuffixes = new Set();
    const pattern = new RegExp(`^${custCode}-([A-Z]+)$`, "i");
    custLoans.forEach((l) => {
      const num = l.loanNumber || l.id || "";
      const m = String(num).match(pattern);
      if (m) usedSuffixes.add(m[1].toUpperCase());
    });

    let idx = 0;
    while (true) {
      const suffix = getSuffix(idx);
      if (!usedSuffixes.has(suffix)) {
        return `${custCode}-${suffix}`;
      }
      idx++;
    }
  }, [selectedCust, loans]);

  const loanAmount = Number(formData.principalAmount) || 0;
  const rate = Number(formData.interestRate) || 0;
  const interestAmount = (loanAmount * rate) / 100;
  const disbursedAmount = Math.max(0, loanAmount - interestAmount);
  const totalPayable = loanAmount;

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedCust) {
      alert("Please select a valid customer.");
      return;
    }

    addLoan({
      ...formData,
      loanAmount,
      disbursedAmount,
      principalAmount: disbursedAmount,
      interestRate: rate,
      totalPayable,
      remainingBalance: totalPayable,
      customerName: selectedCust.name,
      division: selectedCust.assignedDivision
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-gray-300 overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 bg-gray-100 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-900 font-extrabold text-base">
            <Landmark className="w-5 h-5 text-blue-600" />
            <span>Create New Loan Sanction</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-200 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-bold text-gray-800">
          {/* Customer Selector */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-bold text-gray-700">Select Customer *</label>
              {previewLoanNumber && (
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-blue-700">
                  <span>Assigned Loan ID:</span>
                  <span className="font-mono px-2 py-0.5 rounded-md bg-blue-100 border border-blue-300 text-blue-900 font-black">
                    {previewLoanNumber}
                  </span>
                </div>
              )}
            </div>
            <select
              name="customerId"
              value={formData.customerId}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold text-gray-900 focus:outline-none"
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((cust) => (
                <option key={cust.id} value={cust.id}>
                  {cust.name} (ID: {cust.customerId || cust.id}) - {cust.assignedDivision}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Loan Type */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">Loan Type</label>
              <select
                name="loanType"
                value={formData.loanType}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none"
              >
                <option value="Business Expansion Loan">Business Expansion Loan</option>
                <option value="Working Capital Loan">Working Capital Loan</option>
                <option value="Micro Finance Loan">Micro Finance Loan</option>
                <option value="Vehicle Loan">Vehicle Loan</option>
                <option value="Personal Finance Loan">Personal Finance Loan</option>
              </select>
            </div>

            {/* Collection Frequency */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">Collection Type</label>
              <select
                name="collectionType"
                value={formData.collectionType}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold text-blue-700 focus:outline-none"
              >
                <option value="Daily">Daily Collection</option>
                <option value="Weekly">Weekly Collection</option>
                <option value="Monthly">Monthly Collection</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Principal Amount */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">Principal Amount (₹) *</label>
              <input
                type="number"
                name="principalAmount"
                value={formData.principalAmount}
                onChange={handleChange}
                required
                placeholder="100000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold text-gray-900 focus:outline-none"
              />
            </div>

            {/* Interest Rate */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">Interest Rate (%)</label>
              <input
                type="number"
                name="interestRate"
                value={formData.interestRate}
                onChange={handleChange}
                placeholder="12"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Start Date */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">Loan Sanction Date</label>
              <input
                type="date"
                name="loanDate"
                value={formData.loanDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none text-center"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">Target End Date</label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none text-center"
              />
            </div>
          </div>

          {/* Installment Amount */}
          <div>
            <label className="block font-bold mb-1 text-gray-700">
              {formData.collectionType} Installment Amount (₹) *
            </label>
            <input
              type="number"
              name="installmentAmount"
              value={formData.installmentAmount}
              onChange={handleChange}
              required
              placeholder="500"
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold text-blue-700 text-center focus:outline-none"
            />
          </div>

          {/* Live Calculation Box */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-gray-900 font-extrabold">
                <Calculator className="w-4 h-4 text-blue-600" />
                <span>Daily Collection Calculation (Upfront Interest Deduction)</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Customer Repays Loan Amount Only
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
              <div className="p-2 rounded-xl bg-white border border-gray-200">
                <span className="text-[10px] font-bold text-gray-500 uppercase block">Loan Amount</span>
                <span className="text-xs font-black text-gray-900 font-mono">
                  {formatCurrency(loanAmount)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-amber-50 border border-amber-200">
                <span className="text-[10px] font-bold text-amber-800 uppercase block">
                  Less Interest ({rate}%)
                </span>
                <span className="text-xs font-black text-amber-700 font-mono">
                  - {formatCurrency(interestAmount)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">
                  Cash Disbursed (In Hand)
                </span>
                <span className="text-xs font-black text-emerald-700 font-mono">
                  {formatCurrency(disbursedAmount)}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-blue-50 border border-blue-200">
                <span className="text-[10px] font-bold text-blue-800 uppercase block">
                  Customer Repays
                </span>
                <span className="text-xs font-black text-blue-700 font-mono">
                  {formatCurrency(totalPayable)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-center gap-3 border-t border-gray-200">
            <button
              type="button"
              onClick={() => onClose()}
              className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 text-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 text-white font-extrabold shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-900 transition-all flex items-center justify-center gap-2 text-center"
            >
              <Save className="w-4 h-4" />
              <span>Sanction Loan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoanFormModal;
