import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import {
  UserPlus,
  ArrowLeft,
  Save,
  AlertTriangle,
  CheckCircle2,
  Phone,
  User,
  MapPin,
  Building,
  Briefcase,
  CreditCard,
  Calendar,
  Layers,
  Check
} from "lucide-react";

const AddCustomerPage = () => {
  const navigate = useNavigate();
  const { addCustomer, addLoan, employees, settings, customers } = useFinance();
  const { isAdmin, activeDivisionFilter, userDivision } = useAuth();

  // Initial form values
  const defaultDivision = isAdmin
    ? activeDivisionFilter !== "ALL"
      ? activeDivisionFilter
      : "DIV1"
    : userDivision || "DIV1";

  const [formData, setFormData] = useState({
    customerId: "",
    name: "",
    mobile: "",
    alternateMobile: "",
    occupation: "",
    aadhaar: "",
    address: "",
    assignedDivision: defaultDivision,
    assignedEmployeeId: ""
  });

  // Optional Initial Loan Toggle
  const [includeLoan, setIncludeLoan] = useState(false);
  const [loanData, setLoanData] = useState({
    loanType: "Daily Collection Loan",
    principalAmount: "10000",
    interestRate: String(settings.defaultInterestRate || 10),
    loanDate: new Date().toISOString().split("T")[0],
    collectionType: "Daily",
    installmentAmount: "100",
    totalDays: "100"
  });

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set default employee based on division
  useEffect(() => {
    const matchedEmp = employees.find(
      (e) =>
        (e.division === formData.assignedDivision ||
          (formData.assignedDivision === "DIV1" && e.divisionId === 1) ||
          (formData.assignedDivision === "DIV2" && e.divisionId === 2)) &&
        e.status === "Active"
    ) || employees.find(
      (e) =>
        e.division === formData.assignedDivision ||
        (formData.assignedDivision === "DIV1" && e.divisionId === 1) ||
        (formData.assignedDivision === "DIV2" && e.divisionId === 2)
    );

    if (matchedEmp) {
      setFormData((prev) => ({
        ...prev,
        assignedEmployeeId: prev.assignedEmployeeId || matchedEmp.id
      }));
    }
  }, [formData.assignedDivision, employees]);

  // Generate a recommended Customer ID preview if not entered
  const nextCustIdPreview = React.useMemo(() => {
    if (formData.customerId.trim()) return formData.customerId;
    const count = customers.length + 1;
    return `CUST-${String(count).padStart(3, "0")}`;
  }, [formData.customerId, customers.length]);

  const availableEmployees = employees.filter(
    (e) =>
      e.division === formData.assignedDivision ||
      (formData.assignedDivision === "DIV1" && e.divisionId === 1) ||
      (formData.assignedDivision === "DIV2" && e.divisionId === 2)
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg("");
    setSuccessMsg("");

    if (name === "assignedDivision") {
      const matched = employees.find(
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
        assignedEmployeeId: matched ? matched.id : ""
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleLoanChange = (e) => {
    const { name, value } = e.target;
    setLoanData((prev) => ({ ...prev, [name]: value }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    // Basic Validation
    if (!formData.name.trim()) {
      setErrorMsg("Please enter the customer name.");
      return;
    }

    if (!formData.mobile.trim()) {
      setErrorMsg("Please enter the customer's primary mobile number.");
      return;
    }

    setIsSubmitting(true);
    try {
      const finalCustId = formData.customerId.trim() || nextCustIdPreview;
      const customerPayload = {
        ...formData,
        customerId: finalCustId,
        phone: formData.mobile.trim(),
        address: formData.address.trim() || "Main Commercial Hub"
      };

      const result = await addCustomer(customerPayload);

      if (result && result.success) {
        // If initial loan was requested, create loan
        if (includeLoan && addLoan) {
          try {
            const principal = Number(loanData.principalAmount) || 10000;
            const rate = Number(loanData.interestRate) || 0;
            const totalPayable = principal + (principal * rate) / 100;
            await addLoan({
              ...loanData,
              customerId: finalCustId,
              customerName: formData.name.trim(),
              division: formData.assignedDivision,
              totalPayable,
              remainingBalance: totalPayable,
              status: "Active"
            });
          } catch (loanErr) {
            console.warn("Failed to create initial loan:", loanErr);
          }
        }

        setSuccessMsg(result.message || "Customer successfully registered!");
        // Reset form after short delay and redirect to View Customers
        setTimeout(() => {
          navigate("/customers");
        }, 1500);
      } else {
        setErrorMsg(result?.message || "Customer registration failed. Customer may already exist.");
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || "Unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-5xl mx-auto min-h-screen text-gray-900 pb-24 md:pb-12">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/customers")}
            className="p-2 rounded-xl text-gray-600 hover:text-blue-600 hover:bg-blue-50 border border-gray-200 transition-all cursor-pointer"
            title="Back to Customer Directory"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Customers /
              </span>
              <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wider">
                Add Customer
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2 mt-0.5">
              <UserPlus className="w-6 h-6 text-blue-600" />
              <span>Register New Customer</span>
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/customers")}
          className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-bold transition-all self-start sm:self-auto cursor-pointer"
        >
          View Customers List
        </button>
      </div>

      {/* Main Registration Form */}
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
            <span className="text-xs text-emerald-600 font-semibold">Redirecting to customer list...</span>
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
            {/* Customer ID */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Customer ID <span className="text-gray-400 font-normal text-[11px]">(Auto if blank)</span>
              </label>
              <input
                type="text"
                name="customerId"
                value={formData.customerId}
                onChange={handleInputChange}
                placeholder={`e.g. ${nextCustIdPreview}`}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-mono font-bold text-xs uppercase"
              />
            </div>

            {/* Customer Name */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Customer Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="e.g. Suresh Kumar"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
              />
            </div>

            {/* Primary Mobile */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Primary Mobile Number <span className="text-rose-600">*</span>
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

            {/* Alternate Mobile */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Alternate Mobile <span className="text-gray-400 font-normal text-[11px]">(Optional)</span>
              </label>
              <input
                type="tel"
                name="alternateMobile"
                value={formData.alternateMobile}
                onChange={handleInputChange}
                placeholder="9876500000"
                maxLength={15}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
              />
            </div>

            {/* Occupation / Business */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Occupation / Business Type
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleInputChange}
                  placeholder="e.g. Retail Grocery, Textiles, Tea Stall"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                />
              </div>
            </div>

            {/* Aadhaar Number */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Aadhaar Number <span className="text-gray-400 font-normal text-[11px]">(12 digits)</span>
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  name="aadhaar"
                  value={formData.aadhaar}
                  onChange={handleInputChange}
                  placeholder="4532 8901 1234"
                  maxLength={16}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-mono font-bold text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Branch & Agent Assignment */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <Building className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
              2. Branch & Collection Assignment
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
                  const isSelected = formData.assignedDivision === div.id;
                  return (
                    <button
                      key={div.id}
                      type="button"
                      onClick={() => handleInputChange({ target: { name: "assignedDivision", value: div.id } })}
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

            {/* Collection Agent / Employee */}
            <div>
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Assigned Collection Agent
              </label>
              <select
                name="assignedEmployeeId"
                value={formData.assignedEmployeeId}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
              >
                <option value="">Select Collection Agent</option>
                {availableEmployees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.employeeId || emp.id})
                  </option>
                ))}
              </select>
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                Residential / Shop Address & Landmark
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <textarea
                  name="address"
                  rows={2}
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="e.g. No. 14, South Street, Near Market Gate, Madurai"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-medium text-xs resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: Optional Initial Loan Setup */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
                3. Initial Loan / Balance (Optional)
              </h2>
            </div>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeLoan}
                onChange={(e) => setIncludeLoan(e.target.checked)}
                className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
              />
              <span className="text-xs font-extrabold text-blue-700">Add Loan Now</span>
            </label>
          </div>

          {includeLoan ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2 animate-in fade-in duration-150">
              {/* Principal Amount */}
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Loan Amount (₹) <span className="text-rose-600">*</span>
                </label>
                <input
                  type="number"
                  name="principalAmount"
                  value={loanData.principalAmount}
                  onChange={handleLoanChange}
                  placeholder="10000"
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white text-gray-900 font-bold text-xs"
                />
              </div>

              {/* Interest / Extra (%) */}
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Interest Rate (%)
                </label>
                <input
                  type="number"
                  name="interestRate"
                  value={loanData.interestRate}
                  onChange={handleLoanChange}
                  placeholder="10"
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white text-gray-900 font-bold text-xs"
                />
              </div>

              {/* Daily Installment */}
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Daily Installment (₹)
                </label>
                <input
                  type="number"
                  name="installmentAmount"
                  value={loanData.installmentAmount}
                  onChange={handleLoanChange}
                  placeholder="100"
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white text-gray-900 font-bold text-xs"
                />
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  name="loanDate"
                  value={loanData.loanDate}
                  onChange={handleLoanChange}
                  className="w-full px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white text-gray-900 font-bold text-xs"
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-gray-500 font-medium">
              Check "Add Loan Now" above if this customer has an initial loan amount to collect. You can also add or manage loans later.
            </p>
          )}
        </div>

        {/* Footer Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3">
          <button
            type="button"
            onClick={() => navigate("/customers")}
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
            <span>{isSubmitting ? "Registering Customer..." : "Save & Register Customer"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddCustomerPage;
