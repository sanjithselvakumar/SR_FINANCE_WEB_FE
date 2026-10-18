import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/formatters";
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
  Check,
  Search,
  X,
  Banknote,
  RotateCcw,
  Sparkles,
  Info
} from "lucide-react";

const AddCustomerPage = () => {
  const navigate = useNavigate();
  const { addCustomer, addLoan, employees, settings, customers, loans } = useFinance();
  const { isAdmin, activeDivisionFilter, userDivision } = useAuth();

  // Tab State: "new" or "existing"
  const [customerType, setCustomerType] = useState("new");

  // Initial form values for New Customer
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

  // Optional Initial Loan Toggle for New Customer
  const [includeLoan, setIncludeLoan] = useState(false);
  const [loanData, setLoanData] = useState({
    loanType: "Daily Collection Loan",
    principalAmount: "10000",
    interestRate: String(settings?.defaultInterestRate || 10),
    loanDate: new Date().toISOString().split("T")[0],
    collectionType: "Daily",
    installmentAmount: "100",
    totalDays: "100"
  });

  // State for Existing Customer flow
  const [existingSearchQuery, setExistingSearchQuery] = useState("");
  const [selectedExistingCustomer, setSelectedExistingCustomer] = useState(null);
  const [existingLoanData, setExistingLoanData] = useState({
    loanType: "Daily Collection Loan",
    principalAmount: "10000",
    interestRate: String(settings?.defaultInterestRate || 10),
    collectionType: "Daily",
    installmentAmount: "100",
    totalDays: "100",
    loanDate: new Date().toISOString().split("T")[0],
    endDate: "",
    remarks: ""
  });

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set default employee based on division for New Customer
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

  // Generate a recommended Customer ID preview for New Customer
  const nextCustIdPreview = useMemo(() => {
    if (formData.customerId.trim()) return formData.customerId.replace(/\D/g, "");
    let maxId = 0;
    (customers || []).forEach((c) => {
      const raw = String(c.customerId ?? c.id ?? "").replace(/\D/g, "");
      const num = parseInt(raw, 10);
      if (!isNaN(num) && num > maxId) {
        maxId = num;
      }
    });
    return String(maxId > 0 ? maxId + 1 : (customers?.length ? customers.length + 1 : 1));
  }, [formData.customerId, customers]);

  const availableEmployees = employees.filter(
    (e) =>
      e.division === formData.assignedDivision ||
      (formData.assignedDivision === "DIV1" && e.divisionId === 1) ||
      (formData.assignedDivision === "DIV2" && e.divisionId === 2)
  );

  // Filter existing customers based on search query
  const filteredExistingCustomers = useMemo(() => {
    if (!existingSearchQuery.trim()) return [];
    const q = existingSearchQuery.trim().toLowerCase();
    return (customers || [])
      .filter((c) => {
        const matchName = String(c.name || "").toLowerCase().includes(q);
        const matchId = String(c.customerId || c.id || "").toLowerCase().includes(q);
        const matchPhone = String(c.phone || c.mobile || "").includes(q);
        return matchName || matchId || matchPhone;
      })
      .slice(0, 10);
  }, [existingSearchQuery, customers]);

  // Check all and active loans for selected existing customer
  const allLoansForSelectedCustomer = useMemo(() => {
    if (!selectedExistingCustomer) return [];
    const custId = String(selectedExistingCustomer.id);
    const custRawId = String(selectedExistingCustomer.rawId || "");
    const custCode = String(selectedExistingCustomer.customerId || "");

    return (loans || []).filter(
      (l) =>
        String(l.customerId) === custId ||
        String(l.customerId) === custRawId ||
        String(l.customerId) === custCode ||
        String(l.customerCode) === custId ||
        String(l.customerCode) === custRawId ||
        String(l.customerCode) === custCode
    );
  }, [selectedExistingCustomer, loans]);

  const activeLoansForSelectedCustomer = useMemo(() => {
    return allLoansForSelectedCustomer.filter(
      (l) => l.status === "Active" || l.status === "Overdue"
    );
  }, [allLoansForSelectedCustomer]);

  const unpaidLoansForSelectedCustomer = useMemo(() => {
    return activeLoansForSelectedCustomer.filter(
      (l) => Number(l.remainingBalance || 0) > 0
    );
  }, [activeLoansForSelectedCustomer]);

  const totalOutstandingBalance = useMemo(() => {
    return unpaidLoansForSelectedCustomer.reduce(
      (sum, l) => sum + Number(l.remainingBalance || 0),
      0
    );
  }, [unpaidLoansForSelectedCustomer]);

  // Auto calculate total payable and installment for Existing Customer Loan
  // Auto calculate upfront interest deduction and installments for Existing Customer Loan
  // Upfront Interest Deduction Logic: Customer receives (Loan Amount - Upfront Interest)
  // Customer only repays the Loan Amount!
  const calculatedExistingLoan = useMemo(() => {
    const loanAmount = Number(existingLoanData.principalAmount) || 0;
    const rate = Number(existingLoanData.interestRate) || 0;
    const days = Number(existingLoanData.totalDays) || 100;
    const interestAmount = (loanAmount * rate) / 100;
    const disbursedAmount = Math.max(0, loanAmount - interestAmount);
    const totalPayable = loanAmount;
    const autoInstallment = days > 0 ? Math.ceil(totalPayable / days) : 0;

    // Calculate End Date
    let endDateStr = "";
    if (existingLoanData.loanDate) {
      try {
        const start = new Date(existingLoanData.loanDate);
        if (!isNaN(start.getTime())) {
          start.setDate(start.getDate() + days);
          endDateStr = start.toISOString().split("T")[0];
        }
      } catch (err) {
        endDateStr = "";
      }
    }

    return {
      loanAmount,
      interestAmount,
      disbursedAmount,
      totalPayable,
      autoInstallment,
      endDateStr
    };
  }, [existingLoanData.principalAmount, existingLoanData.interestRate, existingLoanData.totalDays, existingLoanData.loanDate]);

  // Auto calculate upfront interest deduction and installments for New Customer Loan
  const calculatedNewLoan = useMemo(() => {
    const loanAmount = Number(loanData.principalAmount) || 0;
    const rate = Number(loanData.interestRate) || 0;
    const days = Number(loanData.totalDays) || 100;
    const interestAmount = (loanAmount * rate) / 100;
    const disbursedAmount = Math.max(0, loanAmount - interestAmount);
    const totalPayable = loanAmount;
    const autoInstallment = days > 0 ? Math.ceil(totalPayable / days) : 0;

    return {
      loanAmount,
      interestAmount,
      disbursedAmount,
      totalPayable,
      autoInstallment
    };
  }, [loanData.principalAmount, loanData.interestRate, loanData.totalDays]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setErrorMsg("");
    setSuccessMsg("");

    if (name === "customerId") {
      const numOnly = value.replace(/\D/g, "");
      setFormData((prev) => ({ ...prev, customerId: numOnly }));
      return;
    }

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

  const handleExistingLoanChange = (e) => {
    const { name, value } = e.target;
    setExistingLoanData((prev) => ({ ...prev, [name]: value }));
  };

  // Submit Handler for New Customer
  const handleSubmitNewCustomer = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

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
      const cleanCustId = formData.customerId.trim().replace(/\D/g, "");
      const finalCustId = cleanCustId || nextCustIdPreview;
      const customerPayload = {
        ...formData,
        customerId: finalCustId,
        phone: formData.mobile.trim(),
        address: formData.address.trim() || "Main Commercial Hub"
      };

      const result = await addCustomer(customerPayload);

      if (result && result.success) {
        if (includeLoan && addLoan) {
          try {
            const loanAmount = Number(loanData.principalAmount) || 10000;
            const rate = Number(loanData.interestRate) || 0;
            const interestAmount = (loanAmount * rate) / 100;
            const disbursedAmount = Math.max(0, loanAmount - interestAmount);
            const totalPayable = loanAmount;
            await addLoan({
              ...loanData,
              loanAmount,
              disbursedAmount,
              principalAmount: disbursedAmount,
              customerId: finalCustId,
              customerName: formData.name.trim(),
              division: formData.assignedDivision,
              totalPayable,
              remainingBalance: totalPayable,
              installmentAmount: Number(loanData.installmentAmount) || (loanData.totalDays ? Math.ceil(totalPayable / Number(loanData.totalDays)) : 100),
              status: "Active"
            });
          } catch (loanErr) {
            console.warn("Failed to create initial loan:", loanErr);
          }
        }

        setSuccessMsg(result.message || "Customer successfully registered!");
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

  // Submit Handler for Existing Customer Loan
  const handleSubmitExistingLoan = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!selectedExistingCustomer) {
      setErrorMsg("Please select an existing customer.");
      return;
    }

    const loanAmount = Number(existingLoanData.principalAmount);
    if (!loanAmount || loanAmount <= 0) {
      setErrorMsg("Please enter a valid loan amount.");
      return;
    }

    setIsSubmitting(true);
    try {
      const rate = Number(existingLoanData.interestRate) || 0;
      const interestAmount = (loanAmount * rate) / 100;
      const disbursedAmount = Math.max(0, loanAmount - interestAmount);
      const totalPayable = loanAmount;
      const custIdentifier = selectedExistingCustomer.customerId || selectedExistingCustomer.id;

      const payload = {
        customerId: custIdentifier,
        customerName: selectedExistingCustomer.name,
        division: selectedExistingCustomer.assignedDivision || selectedExistingCustomer.division || "DIV1",
        loanAmount: loanAmount,
        disbursedAmount: disbursedAmount,
        principalAmount: disbursedAmount,
        interestRate: rate,
        totalPayable: totalPayable,
        remainingBalance: totalPayable,
        loanType: existingLoanData.loanType || "Daily Collection Loan",
        collectionType: existingLoanData.collectionType || "Daily",
        installmentAmount: Number(existingLoanData.installmentAmount) || calculatedExistingLoan.autoInstallment,
        loanDate: existingLoanData.loanDate || new Date().toISOString().split("T")[0],
        endDate: existingLoanData.endDate || calculatedExistingLoan.endDateStr || null,
        status: "Active"
      };

      const res = await addLoan(payload);
      if (res && res.success) {
        const nextLoanNum = allLoansForSelectedCustomer.length + 1;
        setSuccessMsg(
          `New Loan #${nextLoanNum} sanctioned: Loan Amount ${formatCurrency(loanAmount)}, Cash Disbursed ${formatCurrency(disbursedAmount)} (Upfront Interest -${formatCurrency(interestAmount)}), Repayable ${formatCurrency(totalPayable)} to ${selectedExistingCustomer.name}!`
        );
        // Reset form inputs
        setExistingLoanData({
          loanType: "Daily Collection Loan",
          principalAmount: "10000",
          interestRate: String(settings?.defaultInterestRate || 10),
          collectionType: "Daily",
          installmentAmount: "100",
          totalDays: "100",
          loanDate: new Date().toISOString().split("T")[0],
          endDate: "",
          remarks: ""
        });
        setTimeout(() => {
          navigate(`/customers/${selectedExistingCustomer.id}`);
        }, 1600);
      } else {
        setErrorMsg(res?.message || "Loan issuance failed.");
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || "Failed to create loan.");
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
                {customerType === "new" ? "New Registration" : "Issue Loan"}
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2 mt-0.5">
              <UserPlus className="w-6 h-6 text-blue-600" />
              <span>{customerType === "new" ? "Register New Customer" : "Add Loan to Existing Customer"}</span>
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

      {/* SEGMENTED SWITCH: [ New customer ]   [ Existing customer ] (Matches User's Image) */}
      <div className="flex justify-center">
        <div className="bg-gray-100/90 p-1.5 rounded-2xl flex max-w-md w-full border border-gray-200/90 shadow-2xs">
          <button
            type="button"
            onClick={() => {
              setCustomerType("new");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-extrabold transition-all duration-200 cursor-pointer ${
              customerType === "new"
                ? "bg-[#4338CA] text-white shadow-xs"
                : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
            }`}
          >
            New customer
          </button>
          <button
            type="button"
            onClick={() => {
              setCustomerType("existing");
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs md:text-sm font-extrabold transition-all duration-200 cursor-pointer ${
              customerType === "existing"
                ? "bg-[#4338CA] text-white shadow-xs"
                : "text-gray-600 hover:text-gray-900 hover:bg-white/50"
            }`}
          >
            Existing customer
          </button>
        </div>
      </div>

      {/* Alert Banners */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-3 shadow-xs animate-in fade-in">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">{errorMsg}</div>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-start gap-3 shadow-xs animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1">{successMsg}</div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* OPTION 1: NEW CUSTOMER REGISTRATION FORM                                  */}
      {/* ========================================================================= */}
      {customerType === "new" ? (
        <form onSubmit={handleSubmitNewCustomer} className="space-y-6">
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
                  Customer ID <span className="text-gray-400 font-normal text-[11px]">(Numbers only &bull; Auto if blank)</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  name="customerId"
                  value={formData.customerId}
                  onChange={handleInputChange}
                  placeholder={`e.g. ${nextCustIdPreview}`}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-mono font-bold text-xs"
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
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. 9876543210"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                />
              </div>

              {/* Alternate Mobile */}
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Secondary / Alternate Mobile
                </label>
                <input
                  type="tel"
                  name="alternateMobile"
                  value={formData.alternateMobile}
                  onChange={handleInputChange}
                  placeholder="e.g. 9876543211 (Optional)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                />
              </div>

              {/* Occupation */}
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Occupation / Business Type
                </label>
                <input
                  type="text"
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleInputChange}
                  placeholder="e.g. Retail Store Owner, Tailor"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-medium text-xs"
                />
              </div>

              {/* Aadhaar Number */}
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Aadhaar Number (12 Digits)
                </label>
                <input
                  type="text"
                  name="aadhaar"
                  value={formData.aadhaar}
                  onChange={handleInputChange}
                  maxLength={12}
                  placeholder="e.g. 123456789012"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-mono font-medium text-xs"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: Division & Employee Assignment */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <Building className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
                2. Division & Staff Assignment
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Assigned Division */}
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Assigned Branch / Division <span className="text-rose-600">*</span>
                </label>
                <select
                  name="assignedDivision"
                  value={formData.assignedDivision}
                  onChange={handleInputChange}
                  disabled={!isAdmin && userDivision}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                >
                  {(settings.divisions || [
                    { id: "DIV1", name: "Division 1" },
                    { id: "DIV2", name: "Division 2" }
                  ]).map((div) => (
                    <option key={div.id} value={div.id}>
                      {div.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Assigned Employee */}
              <div>
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Assigned Staff / Agent
                </label>
                <select
                  name="assignedEmployeeId"
                  value={formData.assignedEmployeeId}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                >
                  <option value="">-- Auto-select or Select Staff --</option>
                  {availableEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employeeId || `EMP${emp.id}`}) &bull; {emp.division}
                    </option>
                  ))}
                </select>
              </div>

              {/* Residential Address */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                  Full Address / Shop Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <textarea
                    rows={2}
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Enter door number, street, area, landmark..."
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

                {/* Interest Rate (%) */}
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

                {/* Upfront Interest Calculation Summary Box */}
                <div className="col-span-1 sm:col-span-2 md:col-span-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2 flex flex-wrap items-center justify-between gap-1">
                    <span>Daily Collection Calculation (Upfront Interest Deduction)</span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Customer Repays Loan Amount Only
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-2.5 rounded-lg bg-white border border-gray-200 shadow-2xs">
                      <span className="text-[10px] font-bold text-gray-500 uppercase block">Loan Amount</span>
                      <span className="text-sm font-black text-gray-900 font-mono">
                        {formatCurrency(calculatedNewLoan.loanAmount)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 shadow-2xs">
                      <span className="text-[10px] font-bold text-amber-800 uppercase block">
                        Less Interest ({loanData.interestRate || 0}%)
                      </span>
                      <span className="text-sm font-black text-amber-700 font-mono">
                        - {formatCurrency(calculatedNewLoan.interestAmount)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 shadow-2xs">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase block">
                        Cash Given to Customer
                      </span>
                      <span className="text-sm font-black text-emerald-700 font-mono">
                        {formatCurrency(calculatedNewLoan.disbursedAmount)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 shadow-2xs">
                      <span className="text-[10px] font-bold text-blue-800 uppercase block">
                        Customer Repays (Total Due)
                      </span>
                      <span className="text-sm font-black text-blue-700 font-mono">
                        {formatCurrency(calculatedNewLoan.totalPayable)}
                      </span>
                    </div>
                  </div>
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
      ) : (
        /* ========================================================================= */
        /* OPTION 2: EXISTING CUSTOMER - SEARCH AND ISSUE LOAN AMOUNT               */
        /* ========================================================================= */
        <div className="space-y-6">
          {/* STEP 1: Search Existing Customer */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5 text-blue-600" />
                <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
                  1. Search Customer by Name or ID
                </h2>
              </div>
              {selectedExistingCustomer && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedExistingCustomer(null);
                    setExistingSearchQuery("");
                  }}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Search Different Customer</span>
                </button>
              )}
            </div>

            {!selectedExistingCustomer ? (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="w-5 h-5 text-blue-600 absolute left-4 top-3.5" />
                  <input
                    type="text"
                    value={existingSearchQuery}
                    onChange={(e) => setExistingSearchQuery(e.target.value)}
                    placeholder="Search by customer name or numeric Customer ID (e.g. 1, 2, Suresh)..."
                    className="w-full pl-12 pr-10 py-3 rounded-2xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-semibold text-xs md:text-sm"
                  />
                  {existingSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setExistingSearchQuery("")}
                      className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Search Results Dropdown List */}
                {existingSearchQuery.trim() && (
                  <div className="border border-gray-200 rounded-2xl divide-y divide-gray-100 max-h-72 overflow-y-auto bg-white shadow-md">
                    {filteredExistingCustomers.length === 0 ? (
                      <div className="p-6 text-center text-gray-500 text-xs font-medium">
                        No customer found matching "{existingSearchQuery}". Please check the ID or name.
                      </div>
                    ) : (
                      filteredExistingCustomers.map((cust) => (
                        <div
                          key={cust.id}
                          onClick={() => {
                            setSelectedExistingCustomer(cust);
                            setExistingSearchQuery("");
                          }}
                          className="p-3.5 hover:bg-blue-50/70 transition-all cursor-pointer flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 font-extrabold flex items-center justify-center text-xs shrink-0 font-mono">
                              {cust.customerId || cust.id}
                            </div>
                            <div>
                              <div className="text-xs font-extrabold text-gray-900">{cust.name}</div>
                              <div className="text-[11px] text-gray-500 font-medium">
                                {cust.phone || cust.mobile || "No phone"} &bull; {cust.occupation || "Customer"}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-extrabold border border-blue-200">
                              {cust.assignedDivision || cust.division || "DIV1"}
                            </span>
                            <button
                              type="button"
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-extrabold shadow-2xs"
                            >
                              Select
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Helpful quick pick list if no search query */}
                {!existingSearchQuery.trim() && (customers || []).length > 0 && (
                  <div>
                    <span className="text-[11px] font-extrabold text-gray-500 uppercase tracking-wider block mb-2">
                      Recent Customers:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {(customers || []).slice(0, 6).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedExistingCustomer(c)}
                          className="p-3 rounded-xl border border-gray-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all text-left flex items-center justify-between cursor-pointer group bg-gray-50/50"
                        >
                          <div className="truncate mr-2">
                            <div className="text-xs font-extrabold text-gray-900 group-hover:text-blue-700 truncate">
                              {c.name}
                            </div>
                            <div className="text-[10px] font-mono text-gray-500">
                              ID: {c.customerId || c.id} &bull; {c.phone || c.mobile || "—"}
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200 text-[10px] font-bold text-gray-600 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all">
                            Choose
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Selected Customer Card Preview with Multi-Loan Awareness */
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50/50 border border-blue-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-mono font-extrabold flex items-center justify-center text-sm shadow-sm shrink-0">
                      {selectedExistingCustomer.customerId || selectedExistingCustomer.id}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm md:text-base font-extrabold text-gray-900">
                          {selectedExistingCustomer.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[10px] font-extrabold">
                          {selectedExistingCustomer.assignedDivision || selectedExistingCustomer.division || "DIV1"}
                        </span>
                        {unpaidLoansForSelectedCustomer.length > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-extrabold">
                            Multi-Loan Customer
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 font-semibold mt-0.5">
                        Phone: <span className="font-extrabold text-gray-900">{selectedExistingCustomer.phone || selectedExistingCustomer.mobile || "—"}</span>
                        {selectedExistingCustomer.occupation && ` • ${selectedExistingCustomer.occupation}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {unpaidLoansForSelectedCustomer.length > 0 ? (
                      <div className="text-right">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-extrabold text-[10px] inline-flex items-center gap-1 border border-amber-300">
                          <AlertTriangle className="w-3 h-3 text-amber-700" />
                          {unpaidLoansForSelectedCustomer.length} Active Loan(s)
                        </span>
                        <div className="text-[10px] text-gray-600 font-bold mt-0.5">
                          Pending Balance: <strong className="text-rose-600">{formatCurrency(totalOutstandingBalance)}</strong>
                        </div>
                      </div>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold text-[10px] inline-flex items-center gap-1 border border-emerald-300">
                        <Check className="w-3 h-3 text-emerald-700" />
                        No Active Loans / Zero Balance
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedExistingCustomer(null)}
                      className="p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-white border border-gray-200 transition-all cursor-pointer ml-2"
                      title="Deselect"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* MULTI-LOAN NOTICE & ACTIVE LOANS BREAKDOWN */}
                {unpaidLoansForSelectedCustomer.length > 0 && (
                  <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs space-y-3 animate-in fade-in">
                    <div className="flex items-start gap-2.5">
                      <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-extrabold text-amber-950 block">
                          Existing Loan Balance Notice (Multi-Loan Enabled)
                        </span>
                        <p className="text-amber-900 font-medium text-[11px] mt-0.5">
                          This customer currently has an active balance of <strong className="font-black text-rose-700">{formatCurrency(totalOutstandingBalance)}</strong> across {unpaidLoansForSelectedCustomer.length} existing loan(s).
                          Issuing this loan will create a distinct <strong>New Loan (Loan #{allLoansForSelectedCustomer.length + 1})</strong> with its own independent loan number and balance without overwriting previous loan records.
                        </p>
                      </div>
                    </div>

                    {/* Breakdown table of active loans */}
                    <div className="overflow-x-auto rounded-xl border border-amber-200/90 bg-white">
                      <table className="w-full text-left text-[11px]">
                        <thead className="bg-amber-100/70 text-amber-950 font-extrabold uppercase text-[9px] border-b border-amber-200">
                          <tr>
                            <th className="p-2 text-center">Loan No</th>
                            <th className="p-2 text-center">Start Date</th>
                            <th className="p-2 text-right">Total Payable</th>
                            <th className="p-2 text-right">Paid</th>
                            <th className="p-2 text-right">Remaining Balance</th>
                            <th className="p-2 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-amber-100 font-bold text-gray-800">
                          {unpaidLoansForSelectedCustomer.map((l) => (
                            <tr key={l.id || l.loanNumber}>
                              <td className="p-2 text-center font-mono text-blue-700">{l.loanNumber || `LN-${l.id}`}</td>
                              <td className="p-2 text-center text-gray-600">{l.loanDate || l.createdAt ? new Date(l.loanDate || l.createdAt).toLocaleDateString("en-IN") : "—"}</td>
                              <td className="p-2 text-right">{formatCurrency(l.totalPayable)}</td>
                              <td className="p-2 text-right text-emerald-700">{formatCurrency(l.paidAmount)}</td>
                              <td className="p-2 text-right text-rose-700 font-black">{formatCurrency(l.remainingBalance)}</td>
                              <td className="p-2 text-center">
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                                  {l.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* STEP 2: Issue Loan Details Form (Visible when customer selected) */}
          {selectedExistingCustomer && (
            <form onSubmit={handleSubmitExistingLoan} className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Banknote className="w-5 h-5 text-blue-600" />
                    <h2 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">
                      2. Issue New Loan #{allLoansForSelectedCustomer.length + 1} for {selectedExistingCustomer.name}
                    </h2>
                  </div>
                  <span className="text-xs font-mono font-extrabold text-blue-700">
                    Customer ID: {selectedExistingCustomer.customerId || selectedExistingCustomer.id}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                  {/* Principal Loan Amount */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                      Loan Principal Amount (₹) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="number"
                      name="principalAmount"
                      value={existingLoanData.principalAmount}
                      onChange={handleExistingLoanChange}
                      required
                      min="500"
                      step="500"
                      placeholder="10000"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-extrabold text-sm"
                    />
                  </div>

                  {/* Interest Rate (%) */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                      Interest Rate (%)
                    </label>
                    <input
                      type="number"
                      name="interestRate"
                      value={existingLoanData.interestRate}
                      onChange={handleExistingLoanChange}
                      min="0"
                      step="0.5"
                      placeholder="10"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-extrabold text-sm"
                    />
                  </div>

                  {/* Cash Given to Customer (In Hand) */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                      In-Hand Cash Given to Customer (₹)
                    </label>
                    <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-extrabold text-sm font-mono flex items-center justify-between">
                      <span>{formatCurrency(calculatedExistingLoan.disbursedAmount)}</span>
                      <span className="text-[10px] text-emerald-700 uppercase font-sans font-bold">Disbursed</span>
                    </div>
                  </div>

                  {/* Collection Frequency */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                      Collection Frequency
                    </label>
                    <select
                      name="collectionType"
                      value={existingLoanData.collectionType}
                      onChange={handleExistingLoanChange}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                    >
                      <option value="Daily">Daily Collection</option>
                      <option value="Weekly">Weekly Collection</option>
                      <option value="Monthly">Monthly Collection</option>
                    </select>
                  </div>

                  {/* Duration / Total Days */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                      Tenure (Total Days / Installments)
                    </label>
                    <input
                      type="number"
                      name="totalDays"
                      value={existingLoanData.totalDays}
                      onChange={handleExistingLoanChange}
                      min="1"
                      placeholder="100"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                    />
                  </div>

                  {/* Installment Amount */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                      {existingLoanData.collectionType} Installment (₹)
                    </label>
                    <input
                      type="number"
                      name="installmentAmount"
                      value={existingLoanData.installmentAmount}
                      onChange={handleExistingLoanChange}
                      placeholder={String(calculatedExistingLoan.autoInstallment)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-extrabold text-xs"
                    />
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                      Loan Issue Date
                    </label>
                    <input
                      type="date"
                      name="loanDate"
                      value={existingLoanData.loanDate}
                      onChange={handleExistingLoanChange}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                    />
                  </div>

                  {/* Estimated End Date */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                      Estimated End Date
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      value={existingLoanData.endDate || calculatedExistingLoan.endDateStr}
                      onChange={handleExistingLoanChange}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                    />
                  </div>

                  {/* Loan Type Category */}
                  <div>
                    <label className="block text-xs font-extrabold text-gray-700 mb-1.5">
                      Loan Scheme / Category
                    </label>
                    <select
                      name="loanType"
                      value={existingLoanData.loanType}
                      onChange={handleExistingLoanChange}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 font-bold text-xs"
                    >
                      <option value="Daily Collection Loan">Daily Collection Loan</option>
                      <option value="Personal Finance Loan">Personal Finance Loan</option>
                      <option value="Business Expansion Loan">Business Expansion Loan</option>
                      <option value="Emergency Micro Loan">Emergency Micro Loan</option>
                    </select>
                  </div>
                </div>

                {/* Calculation Summary Highlights Box */}
                <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-2.5 flex flex-wrap items-center justify-between gap-1">
                    <span>Daily Collection Calculation (Upfront Interest Deduction)</span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Customer Repays Loan Amount Only
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-2.5 rounded-lg bg-white border border-gray-200 shadow-2xs">
                      <span className="text-[10px] font-bold text-gray-500 uppercase block">Loan Amount</span>
                      <span className="text-sm font-black text-gray-900 font-mono">
                        {formatCurrency(calculatedExistingLoan.loanAmount)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 shadow-2xs">
                      <span className="text-[10px] font-bold text-amber-800 uppercase block">
                        Less Interest ({existingLoanData.interestRate}%)
                      </span>
                      <span className="text-sm font-black text-amber-700 font-mono">
                        - {formatCurrency(calculatedExistingLoan.interestAmount)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 shadow-2xs">
                      <span className="text-[10px] font-bold text-emerald-800 uppercase block">
                        Cash Given to Customer
                      </span>
                      <span className="text-sm font-black text-emerald-700 font-mono">
                        {formatCurrency(calculatedExistingLoan.disbursedAmount)}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 shadow-2xs">
                      <span className="text-[10px] font-bold text-blue-800 uppercase block">
                        Customer Repays (Total Due)
                      </span>
                      <span className="text-sm font-black text-blue-700 font-mono">
                        {formatCurrency(calculatedExistingLoan.totalPayable)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 text-[11px] text-gray-600 bg-white p-2 rounded-lg border border-gray-200 flex flex-wrap items-center justify-center gap-2">
                    <span className="font-bold text-gray-700">Daily Installment:</span>
                    <span className="font-black text-indigo-700 font-mono">
                      {formatCurrency(Number(existingLoanData.installmentAmount) || calculatedExistingLoan.autoInstallment)} / day
                    </span>
                    <span className="text-gray-300">•</span>
                    <span className="text-gray-500">
                      Customer receives <span className="font-bold text-emerald-700">{formatCurrency(calculatedExistingLoan.disbursedAmount)}</span> in hand and only pays back the <span className="font-bold text-blue-700">{formatCurrency(calculatedExistingLoan.totalPayable)}</span> loan amount.
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedExistingCustomer(null)}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-8 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Banknote className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? "Issuing New Loan..."
                      : `Issue New Loan #${allLoansForSelectedCustomer.length + 1} (${formatCurrency(Number(existingLoanData.principalAmount) || 0)})`}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default AddCustomerPage;
