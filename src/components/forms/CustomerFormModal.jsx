import React, { useState, useEffect } from "react";
import { useFinance } from "../../context/FinanceContext";
import { X, UserPlus, Save, AlertTriangle, CheckCircle2 } from "lucide-react";

const CustomerFormModal = ({ isOpen, onClose, customerToEdit = null }) => {
  const { addCustomer, updateCustomer, employees, settings, customers } = useFinance();

  const [formData, setFormData] = useState({
    customerId: "",
    name: "",
    mobile: "",
    alternateMobile: "",
    occupation: "",
    aadhaar: "",
    assignedDivision: "DIV1",
    assignedEmployeeId: ""
  });

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Compute next available numeric ID preview
  const nextCustIdPreview = React.useMemo(() => {
    let maxId = 0;
    (customers || []).forEach((c) => {
      const raw = String(c.customerId ?? c.id ?? "").replace(/\D/g, "");
      const num = parseInt(raw, 10);
      if (!isNaN(num) && num > maxId) {
        maxId = num;
      }
    });
    return String(maxId > 0 ? maxId + 1 : (customers?.length ? customers.length + 1 : 1));
  }, [customers]);

  useEffect(() => {
    setErrorMsg("");
    setSuccessMsg("");
    if (customerToEdit) {
      setFormData({
        customerId: customerToEdit.customerId || customerToEdit.id || "",
        name: customerToEdit.name || "",
        mobile: customerToEdit.mobile || customerToEdit.phone || "",
        alternateMobile: customerToEdit.alternateMobile || "",
        occupation: customerToEdit.occupation || "",
        aadhaar: customerToEdit.aadhaar || "",
        assignedDivision: customerToEdit.assignedDivision || "DIV1",
        assignedEmployeeId: customerToEdit.assignedEmployeeId || ""
      });
    } else {
      const defaultDiv = "DIV1";
      const defaultEmp = employees.find(
        (e) =>
          (e.division === defaultDiv || (defaultDiv === "DIV1" && e.divisionId === 1) || (defaultDiv === "DIV2" && e.divisionId === 2)) &&
          e.status === "Active"
      ) || employees.find(
        (e) => e.division === defaultDiv || (defaultDiv === "DIV1" && e.divisionId === 1) || (defaultDiv === "DIV2" && e.divisionId === 2)
      );

      setFormData({
        customerId: "",
        name: "",
        mobile: "",
        alternateMobile: "",
        occupation: "",
        aadhaar: "",
        assignedDivision: defaultDiv,
        assignedEmployeeId: defaultEmp ? defaultEmp.id : ""
      });
    }
  }, [customerToEdit, isOpen, employees]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg("");

    if (name === "customerId") {
      const numOnly = value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, customerId: numOnly }));
      return;
    }

    if (name === "assignedDivision") {
      const matchedEmp = employees.find(
        (emp) =>
          (emp.division === value ||
           (value === "DIV1" && emp.divisionId === 1) ||
           (value === "DIV2" && emp.divisionId === 2)) &&
          emp.status === "Active"
      ) || employees.find(
        (emp) =>
          emp.division === value ||
          (value === "DIV1" && emp.divisionId === 1) ||
          (value === "DIV2" && emp.divisionId === 2)
      );

      setFormData((prev) => ({
        ...prev,
        assignedDivision: value,
        assignedEmployeeId: matchedEmp ? matchedEmp.id : ""
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!formData.name || !formData.mobile) {
      setErrorMsg("Please fill in all required fields (Customer Name and Mobile Number).");
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanCustId = formData.customerId.trim().replace(/\D/g, "");
      const submitPayload = {
        ...formData,
        customerId: cleanCustId || (!customerToEdit ? nextCustIdPreview : "")
      };

      let result;
      if (customerToEdit) {
        result = await updateCustomer(customerToEdit.id, submitPayload);
      } else {
        result = await addCustomer(submitPayload);
      }

      if (result && result.success) {
        setSuccessMsg(result.message || "Customer successfully added!");
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setErrorMsg(result?.message || "Customer already exists in the database!");
      }
    } catch (err) {
      setErrorMsg("An unexpected error occurred while saving the customer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableEmployees = employees.filter(
    (e) =>
      e.division === formData.assignedDivision ||
      (formData.assignedDivision === "DIV1" && e.divisionId === 1) ||
      (formData.assignedDivision === "DIV2" && e.divisionId === 2)
  );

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
          
          {/* Alert Message Banners */}
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-start gap-2.5 shadow-xs">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 leading-snug">{errorMsg}</div>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2.5 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>{successMsg}</div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Customer ID (Optional/Auto-generated) */}
            <div>
              <label className="block font-bold mb-1.5 text-gray-700">
                Customer ID <span className="text-gray-400 font-normal text-[11px]">(Numbers only &bull; Auto if empty)</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                name="customerId"
                value={formData.customerId}
                onChange={handleChange}
                placeholder={`e.g. ${nextCustIdPreview}`}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-mono font-bold"
              />
            </div>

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
                placeholder="9876543210"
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
                placeholder="9876500000"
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
                Aadhaar Number
              </label>
              <input
                type="text"
                name="aadhaar"
                value={formData.aadhaar}
                onChange={handleChange}
                placeholder="4532 8901 1234"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-mono font-bold"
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
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition-all text-center disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 text-white font-extrabold shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-900 transition-all flex items-center justify-center gap-2 text-center disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? "Saving..." : customerToEdit ? "Update Customer" : "Save Customer"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerFormModal;

