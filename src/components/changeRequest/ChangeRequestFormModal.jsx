import React, { useState } from "react";
import { X, Send, AlertCircle } from "lucide-react";
import { useFinance } from "../../context/FinanceContext";
import { useAuth } from "../../context/AuthContext";

const ChangeRequestFormModal = ({ isOpen, onClose, customer }) => {
  const { addChangeRequest } = useFinance();
  const { currentUser } = useAuth();

  const [fieldToChange, setFieldToChange] = useState("mobile");
  const [newValue, setNewValue] = useState("");
  const [reason, setReason] = useState("");

  if (!isOpen || !customer) return null;

  const getOldValue = (field) => {
    return customer[field] || "N/A";
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newValue || !reason) {
      alert("Please provide the new value and reason for change request.");
      return;
    }

    const oldValue = String(getOldValue(fieldToChange));
    const changesObj = {
      [fieldToChange]: newValue
    };

    addChangeRequest({
      customerId: customer.id,
      customerName: customer.name,
      requestedBy: currentUser?.id || "EMP000",
      requestedByName: currentUser?.name || "Employee",
      fieldToChange,
      oldValue,
      newValue,
      changes: changesObj,
      reason,
      status: "pending"
    });

    alert("Customer detail change request submitted successfully. Waiting for Admin approval.");
    setNewValue("");
    setReason("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-300 overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-gray-900">
              Request Customer Detail Change
            </h3>
            <p className="text-xs text-gray-600 font-semibold mt-0.5">
              Target: <span className="font-extrabold text-blue-700">{customer.name} ({customer.id})</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-500 hover:bg-gray-200 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-bold">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl flex items-start gap-2.5 text-blue-800 text-[11px]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Employees cannot directly edit customer information. Submitted requests will be reviewed and approved by Admin.
            </span>
          </div>

          <div>
            <label className="block text-gray-800 mb-1">Select Field to Change *</label>
            <select
              value={fieldToChange}
              onChange={(e) => {
                setFieldToChange(e.target.value);
                setNewValue("");
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="mobile">Mobile Number</option>
              <option value="alternateMobile">Alternate Mobile</option>
              <option value="address">Address</option>
              <option value="occupation">Occupation</option>
              <option value="monthlyIncome">Monthly Income</option>
              <option value="guarantor">Guarantor Name</option>
              <option value="guarantorMobile">Guarantor Mobile</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-600 mb-1">Current Value:</label>
            <div className="p-3 rounded-xl bg-gray-100 border border-gray-200 font-semibold text-gray-800">
              {getOldValue(fieldToChange)}
            </div>
          </div>

          <div>
            <label className="block text-gray-800 mb-1">Proposed New Value *</label>
            <input
              type="text"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              required
              placeholder="Enter updated information..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-gray-800 mb-1">Reason for Request *</label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              placeholder="e.g. Customer changed phone number during collection visit..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Modal Footer Buttons */}
          <div className="pt-4 flex justify-end gap-2 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 text-white font-extrabold shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-900 flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Change Request</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangeRequestFormModal;
