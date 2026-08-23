import React, { useState, useEffect } from "react";
import { useFinance } from "../../context/FinanceContext";
import { X, UserPlus, Save } from "lucide-react";

const CustomerFormModal = ({ isOpen, onClose, customerToEdit = null }) => {
  const { addCustomer, updateCustomer, employees, settings } = useFinance();

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    alternateMobile: "",
    occupation: "",
    aadhaar: "",
    pan: "",
    assignedDivision: "DIV1",
    assignedEmployeeId: ""
  });

  useEffect(() => {
    if (customerToEdit) {
      setFormData({
        name: customerToEdit.name || "",
        mobile: customerToEdit.mobile || "",
        alternateMobile: customerToEdit.alternateMobile || "",
        occupation: customerToEdit.occupation || "",
        aadhaar: customerToEdit.aadhaar || "",
        pan: customerToEdit.pan || "",
        assignedDivision: customerToEdit.assignedDivision || "DIV1",
        assignedEmployeeId: customerToEdit.assignedEmployeeId || ""
      });
    } else {
      setFormData({
        name: "",
        mobile: "",
        alternateMobile: "",
        occupation: "",
        aadhaar: "",
        pan: "",
        assignedDivision: "DIV1",
        assignedEmployeeId: employees.find((e) => e.division === "DIV1")?.id || ""
      });
    }
  }, [customerToEdit, isOpen, employees]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.mobile || !formData.aadhaar) {
      alert("Please fill in required fields (Name, Mobile, Aadhaar)");
      return;
    }

    if (customerToEdit) {
      updateCustomer(customerToEdit.id, formData);
    } else {
      addCustomer(formData);
    }
    onClose();
  };

  const availableEmployees = employees.filter((e) => e.division === formData.assignedDivision);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-gray-300 overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gray-100 border-b border-gray-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-gray-900 font-extrabold text-base">
            <UserPlus className="w-5 h-5 text-blue-600" />
            <span>{customerToEdit ? "Edit Customer Profile" : "Register New Customer"}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-200 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-bold text-gray-800 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Customer Name */}
            <div>
              <label className="block font-bold mb-1.5 text-gray-700">
                Customer Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="e.g. Suresh Reddy"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold"
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block font-bold mb-1.5 text-gray-700">
                Mobile Number <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                required
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold"
              />
            </div>

            {/* Alternate Mobile */}
            <div>
              <label className="block font-bold mb-1.5 text-gray-700">Alternate Mobile</label>
              <input
                type="text"
                name="alternateMobile"
                value={formData.alternateMobile}
                onChange={handleChange}
                placeholder="+91 98765 00000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold"
              />
            </div>

            {/* Occupation */}
            <div>
              <label className="block font-bold mb-1.5 text-gray-700">Occupation</label>
              <input
                type="text"
                name="occupation"
                value={formData.occupation}
                onChange={handleChange}
                placeholder="e.g. Retail Shopkeeper"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold"
              />
            </div>

            {/* Aadhaar Number */}
            <div>
              <label className="block font-bold mb-1.5 text-gray-700">
                Aadhaar Number <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                name="aadhaar"
                value={formData.aadhaar}
                onChange={handleChange}
                required
                placeholder="4532 8901 1234"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-mono font-bold"
              />
            </div>

            {/* PAN Number */}
            <div>
              <label className="block font-bold mb-1.5 text-gray-700">PAN Number</label>
              <input
                type="text"
                name="pan"
                value={formData.pan}
                onChange={handleChange}
                placeholder="ABCDE1234F"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase font-mono font-bold text-gray-900"
              />
            </div>

            {/* Assigned Division */}
            <div>
              <label className="block font-bold mb-1.5 text-gray-700">Assigned Division</label>
              <select
                name="assignedDivision"
                value={formData.assignedDivision}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {settings.divisions?.map((div) => (
                  <option key={div.id} value={div.id}>
                    {div.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Assigned Employee */}
            <div>
              <label className="block font-bold mb-1.5 text-gray-700">Assigned Employee</label>
              <select
                name="assignedEmployeeId"
                value={formData.assignedEmployeeId}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Employee</option>
                {availableEmployees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.id})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer Buttons Centered */}
          <div className="pt-4 flex justify-center gap-3 border-t border-gray-200 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition-all text-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 text-white font-extrabold shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-900 transition-all flex items-center justify-center gap-2 text-center"
            >
              <Save className="w-4 h-4" />
              <span>{customerToEdit ? "Update Customer" : "Save Customer"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerFormModal;
