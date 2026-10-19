import React, { useState, useEffect } from "react";
import { useFinance } from "../../context/FinanceContext";
import { X, UserCheck, Save } from "lucide-react";

const EmployeeFormModal = ({ isOpen, onClose, employeeToEdit = null }) => {
  const { addEmployee, updateEmployee, settings } = useFinance();

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    username: "",
    password: "",
    role: "EMPLOYEE",
    division: "DIV1",
    status: "Active"
  });

  useEffect(() => {
    if (employeeToEdit) {
      setFormData({
        name: employeeToEdit.name || "",
        mobile: employeeToEdit.mobile || employeeToEdit.phone || "",
        email: employeeToEdit.email || "",
        username: employeeToEdit.username || employeeToEdit.employeeId || employeeToEdit.id || "",
        password: employeeToEdit.password || "password123",
        role: (employeeToEdit.role || "EMPLOYEE").toUpperCase(),
        division: employeeToEdit.division || (employeeToEdit.divisionId === 2 ? "DIV2" : "DIV1"),
        status: employeeToEdit.status || "Active"
      });
    } else {
      setFormData({
        name: "",
        mobile: "",
        email: "",
        username: "",
        password: "password123",
        role: "EMPLOYEE",
        division: "DIV1",
        status: "Active"
      });
    }
  }, [employeeToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert("Please fill in Employee Name");
      return;
    }

    if (employeeToEdit) {
      await updateEmployee(employeeToEdit.id || employeeToEdit.rawId, {
        ...formData,
        employeeId: formData.username || employeeToEdit.employeeId || employeeToEdit.id
      });
    } else {
      await addEmployee({
        ...formData,
        employeeId: formData.username
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-300 overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 bg-gray-100 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-900 font-extrabold text-base">
            <UserCheck className="w-5 h-5 text-blue-600" />
            <span>{employeeToEdit ? `Edit Employee (${employeeToEdit.id})` : "Add New Employee"}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-200 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs font-bold text-gray-800">
          <div>
            <label className="block font-bold mb-1 text-gray-700">Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="e.g. Rajesh Kumar"
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1 text-gray-700">Mobile Number *</label>
              <input
                type="text"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                required
                placeholder="+91 98222 33445"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-700">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="employee@srfinance.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1 text-gray-700">Username *</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="emp_div1"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-gray-700">Password</label>
              <input
                type="text"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="password123"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold mb-1 text-gray-700">Role</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold"
              >
                <option value="EMPLOYEE">EMPLOYEE</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">Assigned Division</label>
              <select
                name="division"
                value={formData.division}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold"
              >
                {settings.divisions?.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-center gap-3 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 text-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 text-white font-extrabold shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-900 transition-all flex items-center justify-center gap-2 text-center"
            >
              <Save className="w-4 h-4" />
              <span>{employeeToEdit ? "Update Employee" : "Save Employee"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeFormModal;
