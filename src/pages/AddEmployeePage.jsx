import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import {
  UserCheck,
  UserPlus,
  ArrowLeft,
  Save,
  AlertTriangle,
  CheckCircle2,
  Phone,
  Mail,
  User,
  Lock,
  Building,
  ShieldCheck,
  Check
} from "lucide-react";

const AddEmployeePage = () => {
  const navigate = useNavigate();
  const { addEmployee, employees, settings } = useFinance();
  const { isAdmin, activeDivisionFilter } = useAuth();

  const defaultDivision = isAdmin
    ? activeDivisionFilter !== "ALL"
      ? activeDivisionFilter
      : "DIV1"
    : "DIV1";

  // Recommended preview for next Employee ID
  const nextEmpIdPreview = React.useMemo(() => {
    const count = employees.length + 1;
    return `EMP${String(count).padStart(3, "0")}`;
  }, [employees.length]);

  const [formData, setFormData] = useState({
    employeeId: "",
    name: "",
    mobile: "",
    email: "",
    username: "",
    password: "password123",
    role: "EMPLOYEE",
    division: defaultDivision,
    status: "Active"
  });

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg("");
    setSuccessMsg("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!formData.name.trim()) {
      setErrorMsg("Please enter the employee's full name.");
      return;
    }

    if (!formData.mobile.trim()) {
      setErrorMsg("Please enter the employee's mobile number.");
      return;
    }

    if (!formData.username.trim()) {
      setErrorMsg("Please enter a username for account access.");
      return;
    }

    if (!formData.password.trim()) {
      setErrorMsg("Please set a password for the account.");
      return;
    }

    setIsSubmitting(true);
    try {
      const finalEmpId = formData.employeeId.trim() || nextEmpIdPreview;
      const cleanUsername = formData.username.trim() || finalEmpId;
      const cleanEmail = formData.email.trim() || `${cleanUsername.toLowerCase().replace(/[^a-z0-9]/g, "")}@srfinance.com`;
      const payload = {
        ...formData,
        employeeId: finalEmpId,
        name: formData.name.trim(),
        username: cleanUsername,
        mobile: formData.mobile.trim(),
        phone: formData.mobile.trim(),
        email: cleanEmail,
        division: formData.division || defaultDivision,
        divisionId: (formData.division === "DIV2" || defaultDivision === "DIV2") ? 2 : 1
      };

      const result = await addEmployee(payload);
      if (result && result.success) {
        setSuccessMsg(result.message || "Employee created successfully!");
        setTimeout(() => {
          navigate("/employees");
        }, 1500);
      } else {
        setErrorMsg(result?.message || "Failed to create employee. Username or ID might already be in use.");
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-4xl mx-auto min-h-screen text-gray-900 pb-24 md:pb-12">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/employees")}
            className="p-2 rounded-xl text-gray-600 hover:text-blue-600 hover:bg-blue-50 border border-gray-200 transition-all cursor-pointer"
            title="Back to Employees Directory"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Employees /
              </span>
              <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wider">
                Add Employee
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2 mt-0.5">
              <UserPlus className="w-6 h-6 text-blue-600" />
              <span>Register New Employee</span>
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/employees")}
          className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-bold transition-all self-start sm:self-auto cursor-pointer"
        >
          View Employees List
        </button>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Error Alert */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-3 shadow-xs animate-in fade-in">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{errorMsg}</div>
          </div>
        )}

        {/* Success Alert */}
        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-3 shadow-xs animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="flex-1 text-sm font-extrabold">{successMsg}</div>
            <span className="text-xs text-emerald-600 font-semibold">Redirecting to employees list...</span>
          </div>
        )}

        {/* SECTION 1: Personal & Contact Information */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <User className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
              1. Personal & Contact Information
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {/* Employee ID */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Employee ID <span className="text-gray-400 font-normal text-[11px]">(Auto if blank)</span>
              </label>
              <input
                type="text"
                name="employeeId"
                value={formData.employeeId}
                onChange={handleInputChange}
                placeholder={`e.g. ${nextEmpIdPreview}`}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-mono font-bold text-xs uppercase"
              />
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Full Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="e.g. Rajesh Kumar"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Mobile Number <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  required
                  placeholder="9876543210"
                  maxLength={15}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                />
              </div>
            </div>

            {/* Email Address */}
            <div className="sm:col-span-2 md:col-span-3">
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Email Address <span className="text-gray-400 font-normal text-[11px]">(Optional)</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="e.g. employee@srfinance.com"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-medium text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Account Login & Role */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
              2. Login Credentials & Access Role
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {/* Username */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Login Username <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. emp_rajesh"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Login Password <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  placeholder="password123"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-mono font-bold text-xs"
                />
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                System Role
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-extrabold text-xs"
              >
                <option value="EMPLOYEE">Collection Agent (EMPLOYEE)</option>
                <option value="ADMIN">System Administrator (ADMIN)</option>
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 3: Division & Account Status */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Building className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
              3. Branch Division & Status
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Division Selection */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Assigned Division <span className="text-rose-600">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(settings.divisions || [
                  { id: "DIV1", name: "Division 1" },
                  { id: "DIV2", name: "Division 2" }
                ]).map((div) => {
                  const isSelected = formData.division === div.id;
                  return (
                    <button
                      key={div.id}
                      type="button"
                      onClick={() => handleInputChange({ target: { name: "division", value: div.id } })}
                      className={`p-3 rounded-xl border text-xs font-extrabold flex items-center justify-between transition-all cursor-pointer ${
                        isSelected
                          ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                          : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      <span>{div.name}</span>
                      {isSelected && <Check className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Account Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-extrabold text-xs"
              >
                <option value="Active">Active (Can Login & Collect)</option>
                <option value="Inactive">Inactive (Suspended)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3">
          <button
            type="button"
            onClick={() => navigate("/employees")}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-7 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? "Registering Employee..." : "Save & Register Employee"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddEmployeePage;
