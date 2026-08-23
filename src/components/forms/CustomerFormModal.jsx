import React, { useState, useEffect } from "react";
import { useFinance } from "../../context/FinanceContext";
import { X, UserPlus, Save, Image as ImageIcon } from "lucide-react";

const CustomerFormModal = ({ isOpen, onClose, customerToEdit = null }) => {
  const { addCustomer, updateCustomer, employees, settings } = useFinance();

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    alternateMobile: "",
    address: "",
    aadhaar: "",
    pan: "",
    occupation: "",
    monthlyIncome: "",
    guarantor: "",
    guarantorMobile: "",
    assignedDivision: "DIV1",
    assignedEmployeeId: "",
    photo: ""
  });

  useEffect(() => {
    if (customerToEdit) {
      setFormData({
        name: customerToEdit.name || "",
        mobile: customerToEdit.mobile || "",
        alternateMobile: customerToEdit.alternateMobile || "",
        address: customerToEdit.address || "",
        aadhaar: customerToEdit.aadhaar || "",
        pan: customerToEdit.pan || "",
        occupation: customerToEdit.occupation || "",
        monthlyIncome: customerToEdit.monthlyIncome || "",
        guarantor: customerToEdit.guarantor || "",
        guarantorMobile: customerToEdit.guarantorMobile || "",
        assignedDivision: customerToEdit.assignedDivision || "DIV1",
        assignedEmployeeId: customerToEdit.assignedEmployeeId || "",
        photo: customerToEdit.photo || ""
      });
    } else {
      setFormData({
        name: "",
        mobile: "",
        alternateMobile: "",
        address: "",
        aadhaar: "",
        pan: "",
        occupation: "",
        monthlyIncome: "",
        guarantor: "",
        guarantorMobile: "",
        assignedDivision: "DIV1",
        assignedEmployeeId: employees.find((e) => e.division === "DIV1")?.id || "",
        photo: ""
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
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-gray-300 overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-gray-100 border-b border-gray-200 flex items-center justify-between">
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-bold text-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">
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

            {/* Mobile */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">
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
              <label className="block font-bold mb-1 text-gray-700">Alternate Mobile</label>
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
              <label className="block font-bold mb-1 text-gray-700">Occupation</label>
              <input
                type="text"
                name="occupation"
                value={formData.occupation}
                onChange={handleChange}
                placeholder="e.g. Retail Shopkeeper"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold"
              />
            </div>

            {/* Aadhaar */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">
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

            {/* PAN */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">PAN Number</label>
              <input
                type="text"
                name="pan"
                value={formData.pan}
                onChange={handleChange}
                placeholder="ABCDE1234F"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase font-mono font-bold text-gray-900"
              />
            </div>

            {/* Monthly Income */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">Monthly Income (₹)</label>
              <input
                type="number"
                name="monthlyIncome"
                value={formData.monthlyIncome}
                onChange={handleChange}
                placeholder="45000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold"
              />
            </div>

            {/* Photo URL */}
            <div>
              <label className="block font-bold mb-1 text-gray-700">Photo URL (Optional)</label>
              <div className="relative">
                <input
                  type="url"
                  name="photo"
                  value={formData.photo}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 pl-9 text-gray-900 font-bold"
                />
                <ImageIcon className="w-4 h-4 text-blue-600 absolute left-3 top-3" />
              </div>
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block font-bold mb-1 text-gray-700">Residential Address</label>
            <textarea
              name="address"
              rows={2}
              value={formData.address}
              onChange={handleChange}
              placeholder="Full address details..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold"
            />
          </div>

          {/* Guarantor Details */}
          <div className="p-4 bg-gray-100 rounded-2xl border border-gray-200 space-y-3">
            <h4 className="font-extrabold text-gray-900">Guarantor Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1 text-gray-600">Guarantor Name</label>
                <input
                  type="text"
                  name="guarantor"
                  value={formData.guarantor}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Reddy"
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-gray-300 focus:outline-none text-gray-900 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold mb-1 text-gray-600">Guarantor Mobile</label>
                <input
                  type="text"
                  name="guarantorMobile"
                  value={formData.guarantorMobile}
                  onChange={handleChange}
                  placeholder="+91 98765 99999"
                  className="w-full px-3.5 py-2 rounded-xl bg-white border border-gray-300 focus:outline-none text-gray-900 font-bold"
                />
              </div>
            </div>
          </div>

          {/* Assignment: Division & Employee */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold mb-1 text-gray-700">Assigned Division</label>
              <select
                name="assignedDivision"
                value={formData.assignedDivision}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none"
              >
                {settings.divisions?.map((div) => (
                  <option key={div.id} value={div.id}>
                    {div.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">Assigned Employee</label>
              <select
                name="assignedEmployeeId"
                value={formData.assignedEmployeeId}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none"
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
          <div className="pt-4 flex justify-center gap-3 border-t border-gray-200">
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
