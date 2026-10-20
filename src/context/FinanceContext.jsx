import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import {
  getCustomersApi,
  createCustomerApi,
  updateCustomerApi,
  deleteCustomerApi,
  getCollectionsApi,
  createCollectionApi,
  updateCollectionApi,
  deleteCollectionApi,
  getEmployeesApi,
  createEmployeeApi,
  updateEmployeeApi,
  deleteEmployeeApi,
  getLoansApi,
  createLoanApi,
  getChangeRequestsApi,
  createChangeRequestApi,
  approveChangeRequestApi,
  rejectChangeRequestApi
} from "../services/api";

const FinanceContext = createContext();

const DEFAULT_DIVISIONS = [
  {
    id: "DIV1",
    code: "DIV1",
    name: "Division 1 - Urban Branch",
    status: "Active",
    description: "Urban Branch operations"
  },
  {
    id: "DIV2",
    code: "DIV2",
    name: "Division 2 - Metro Branch",
    status: "Active",
    description: "Metro Branch operations"
  }
];

const DEFAULT_COMPANY_SETTINGS = {
  companyName: "SR FINANCE",
  receiptPrefix: "SRF-REC-",
  currency: "₹",
  defaultInterestRate: 10,
  divisions: DEFAULT_DIVISIONS
};

export const FinanceProvider = ({ children }) => {
  const { currentUser } = useAuth();

  // Settings
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("sr_finance_settings");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.companyName && parsed.companyName.includes("SERVICES")) {
          parsed.companyName = parsed.companyName.replace(/\s*SERVICES\s*/gi, "").trim();
        }
        if (!parsed.divisions || !Array.isArray(parsed.divisions) || parsed.divisions.length === 0) {
          parsed.divisions = DEFAULT_DIVISIONS;
        } else {
          // Normalize existing divisions
          parsed.divisions = parsed.divisions.map((d, idx) => ({
            id: d.id || `DIV${idx + 1}`,
            code: d.code || d.id || `DIV${idx + 1}`,
            name: d.name || `Division ${idx + 1}`,
            status: d.status || "Active",
            description: d.description || ""
          }));
        }
        return parsed;
      } catch (err) {
        console.warn("Failed to parse stored settings:", err);
      }
    }
    return DEFAULT_COMPANY_SETTINGS;
  });

  // Dynamic Data States
  const [employees, setEmployees] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [collections, setCollections] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [changeRequests, setChangeRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Save settings in local storage
  useEffect(() => {
    localStorage.setItem("sr_finance_settings", JSON.stringify(settings));
  }, [settings]);

  // Fetch initial dynamic data from backend API
  const refreshAllData = async () => {
    setIsLoading(true);
    try {
      const isAdminUser = currentUser?.role?.toUpperCase() === "ADMIN";
      const [custRes, collRes, empRes, loanRes, reqRes] = await Promise.allSettled([
        getCustomersApi(),
        getCollectionsApi(),
        isAdminUser
          ? getEmployeesApi().catch(() => ({ success: false, data: [] }))
          : Promise.resolve({ success: true, data: [] }),
        getLoansApi(),
        getChangeRequestsApi()
      ]);

      if (custRes.status === "fulfilled" && custRes.value?.success && Array.isArray(custRes.value.data)) {
        const formattedCusts = custRes.value.data.map((c) => {
          const numId = String(c.customerId || c.id || "").trim();
          return {
            ...c,
            id: numId,
            rawId: c.id,
            customerId: numId,
            phone: c.phone || c.mobile || "",
            mobile: c.phone || c.mobile || "",
            division: c.divisionId ? `DIV${c.divisionId}` : (c.divisionName || "DIV1"),
            assignedDivision: c.divisionId ? `DIV${c.divisionId}` : "DIV1",
            assignedEmployeeId: c.assignedEmployeeId,
            assignedEmployeeName: c.assignedEmployeeName || ""
          };
        });
        formattedCusts.sort((a, b) => {
          const numA = parseInt(a.customerId || a.id, 10);
          const numB = parseInt(b.customerId || b.id, 10);
          if (!isNaN(numA) && !isNaN(numB)) {
            return numA - numB;
          }
          return String(a.customerId || a.id || "").localeCompare(String(b.customerId || b.id || ""), undefined, { numeric: true });
        });
        setCustomers(formattedCusts);
      }

      if (collRes.status === "fulfilled" && collRes.value?.success && Array.isArray(collRes.value.data)) {
        const formattedColls = collRes.value.data.map((col) => ({
          ...col,
          id: col.collectionId || `COL-${col.id}`,
          rawId: col.id,
          receiptNumber: col.receiptNumber || col.receipt_number || `REC-${col.id}`,
          customerId: col.customerId ?? col.customer_id,
          customerCode: col.customerCode || col.customer_code || "",
          customerName: col.customerName || col.customer_name || "",
          employeeId: col.employeeId ?? col.employee_id,
          employeeName: col.employeeName || col.employee_name || "",
          division: col.divisionId ? `DIV${col.divisionId}` : (col.division || "DIV1"),
          remarks: col.remarks || col.notes || "",
          collectionDate: (() => {
            const raw = String(col.collectionDate || col.collection_date || '').trim();
            if (!raw || raw === '0000-00-00' || raw.includes('NaN')) {
              const cr = col.createdAt || col.created_at;
              return cr ? String(cr).split('T')[0].split(' ')[0] : '';
            }
            return raw;
          })(),
          createdAt: col.createdAt || col.created_at || "",
          paymentMethod: col.paymentMethod || col.payment_method || "Cash"
        }));
        setCollections(formattedColls);
      }

      if (empRes.status === "fulfilled" && empRes.value?.success && Array.isArray(empRes.value.data)) {
        const formattedEmps = empRes.value.data.map((e) => ({
          ...e,
          id: e.employeeId || `EMP${e.id}`,
          rawId: e.id,
          employeeId: e.employeeId || `EMP${e.id}`,
          username: e.username || e.employeeId || `EMP${e.id}`,
          mobile: e.mobile || e.phone || "",
          phone: e.phone || e.mobile || "",
          password: e.password || "password123",
          role: (e.role || "").toUpperCase(),
          division: e.divisionId === 2 || e.division === "DIV2" ? "DIV2" : "DIV1",
          status: e.status || "Active"
        }));
        setEmployees(formattedEmps);
      }

      if (loanRes.status === "fulfilled" && loanRes.value?.success && Array.isArray(loanRes.value.data)) {
        const formattedLoans = loanRes.value.data.map((l) => ({
          ...l,
          id: l.loanNumber || `LN-${l.id}`,
          rawId: l.id,
          division: l.divisionId ? `DIV${l.divisionId}` : "DIV1"
        }));
        setLoans(formattedLoans);
      }

      if (reqRes.status === "fulfilled" && reqRes.value?.success && Array.isArray(reqRes.value.data)) {
        const formattedReqs = reqRes.value.data.map((r) => ({
          ...r,
          id: `CR-${r.id}`,
          rawId: r.id
        }));
        setChangeRequests(formattedReqs);
      }
    } catch (err) {
      console.warn("Backend API dynamic load error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      refreshAllData();
    } else {
      setCustomers([]);
      setCollections([]);
      setEmployees([]);
      setLoans([]);
      setChangeRequests([]);
      setDocuments([]);
    }
  }, [currentUser]);

  // --- EMPLOYEE ACTIONS ---
  const addEmployee = async (employeeData) => {
    try {
      const divisionNum = employeeData.division === "DIV2" || employeeData.divisionId === 2 ? 2 : 1;
      const phoneVal = employeeData.mobile || employeeData.phone || "";
      const payload = {
        employeeId: employeeData.employeeId || employeeData.username,
        name: employeeData.name,
        email: employeeData.email?.trim() || `${(employeeData.username || employeeData.employeeId || "emp").toLowerCase().replace(/[^a-z0-9]/g, "")}@srfinance.com`,
        phone: phoneVal,
        mobile: phoneVal,
        password: employeeData.password || "password123",
        divisionId: divisionNum,
        status: employeeData.status || "Active"
      };
      const res = await createEmployeeApi(payload);
      if (res.success) {
        await refreshAllData();
        return { success: true, message: res.message || "Employee created successfully" };
      }
      return { success: false, message: res.message || "Failed to create employee" };
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Employee creation failed";
      return { success: false, message: errMsg };
    }
  };

  const updateEmployee = async (id, updatedData) => {
    try {
      const targetEmp = employees.find((e) => e.id === id || e.employeeId === id || e.rawId === id);
      if (targetEmp?.rawId) {
        const divisionNum = updatedData.division === "DIV2" || updatedData.divisionId === 2 ? 2 : 1;
        const phoneVal = updatedData.mobile !== undefined ? updatedData.mobile : (updatedData.phone !== undefined ? updatedData.phone : (targetEmp.mobile || targetEmp.phone || ""));
        const res = await updateEmployeeApi({
          id: targetEmp.rawId,
          employeeId: updatedData.employeeId || updatedData.username || targetEmp.employeeId,
          name: updatedData.name || targetEmp.name,
          email: updatedData.email || targetEmp.email,
          phone: phoneVal,
          mobile: phoneVal,
          divisionId: divisionNum,
          status: updatedData.status || targetEmp.status,
          ...(updatedData.password ? { password: updatedData.password } : {})
        });
        if (res.success) {
          await refreshAllData();
          return { success: true, message: res.message || "Employee updated" };
        }
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Employee update failed";
      return { success: false, message: errMsg };
    }
    return { success: false, message: "Employee target not found" };
  };

  const toggleEmployeeStatus = async (id) => {
    const targetEmp = employees.find((e) => e.id === id || e.rawId === id);
    if (!targetEmp) return;
    const newStatus = targetEmp.status === "Active" ? "Inactive" : "Active";
    await updateEmployee(id, { status: newStatus });
  };

  const resetEmployeePassword = async (id, newPassword) => {
    await updateEmployee(id, { password: newPassword });
  };

  const deleteEmployee = async (id) => {
    try {
      const targetEmp = employees.find((e) => e.id === id || e.employeeId === id || e.rawId === id);
      const targetRawId = targetEmp?.rawId || (id && !isNaN(id) ? Number(id) : null);
      const targetEmpCode = targetEmp?.employeeId || targetEmp?.id || id;

      const res = await deleteEmployeeApi(targetRawId, targetEmpCode);
      if (res && res.success) {
        setEmployees((prev) => prev.filter((e) => e.id !== id && e.rawId !== id && e.employeeId !== id));
        await refreshAllData();
        return { success: true, message: res.message || "Employee permanently deleted" };
      }
      return { success: false, message: res?.message || "Failed to delete employee" };
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Employee deletion failed";
      return { success: false, message: errMsg };
    }
  };

  // --- CUSTOMER ACTIONS ---
  const addCustomer = async (customerData) => {
    const phoneNum = customerData.phone || customerData.mobile || "";
    const reqCustId = (customerData.customerId || "").toString().replace(/\D/g, "").trim();
    const reqName = (customerData.name || "").trim();

    try {
      const divStr = customerData.division || customerData.assignedDivision || "DIV1";
      const divisionNum = divStr === "DIV2" || customerData.divisionId === 2 ? 2 : 1;
      const custAddress = customerData.address || "Main Commercial Hub";

      const empInput = customerData.assignedEmployeeId;
      const matchedEmp = employees.find(
        (e) => e.id === empInput || e.employeeId === empInput || e.rawId === empInput
      );
      const resolvedEmpId = matchedEmp ? (matchedEmp.rawId || matchedEmp.id) : (empInput && !isNaN(empInput) ? Number(empInput) : null);

      const payload = {
        action: "create",
        customerId: reqCustId,
        name: reqName,
        phone: phoneNum,
        mobile: phoneNum,
        address: custAddress,
        divisionId: divisionNum,
        assignedEmployeeId: resolvedEmpId,
        status: "Active"
      };

      const res = await createCustomerApi(payload);
      if (res && res.success) {
        await refreshAllData();
        return { success: true, message: res.message || "Customer successfully added" };
      } else if (res && !res.success) {
        return { success: false, message: res.message || "Customer creation failed" };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Customer registration failed";
      return { success: false, message: errMsg };
    }
  };

  const updateCustomer = async (id, updatedData) => {
    try {
      const targetCust = customers.find((c) => c.id === id || c.customerId === id || c.rawId === id);
      if (targetCust?.rawId) {
        const empInput = updatedData.assignedEmployeeId;
        const matchedEmp = employees.find(
          (e) => e.id === empInput || e.employeeId === empInput || e.rawId === empInput
        );
        const resolvedEmpId = matchedEmp
          ? (matchedEmp.rawId || matchedEmp.id)
          : (empInput && !isNaN(empInput) ? Number(empInput) : targetCust.assignedEmployeeId);

        const cleanCustId = updatedData.customerId !== undefined
          ? String(updatedData.customerId).replace(/\D/g, "").trim()
          : targetCust.customerId;

        const res = await updateCustomerApi({
          id: targetCust.rawId,
          customerId: cleanCustId,
          name: updatedData.name || targetCust.name,
          phone: updatedData.phone || updatedData.mobile || targetCust.phone,
          address: updatedData.address || targetCust.address,
          divisionId: updatedData.division === "DIV2" || updatedData.divisionId === 2 ? 2 : 1,
          assignedEmployeeId: resolvedEmpId,
          status: updatedData.status || targetCust.status
        });
        if (res && res.success) {
          await refreshAllData();
          return { success: true, message: res.message || "Customer updated successfully" };
        } else if (res && !res.success) {
          return { success: false, message: res.message || "Customer update failed" };
        }
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Customer update failed";
      return { success: false, message: errMsg };
    }
  };

  const deleteCustomer = async (id) => {
    try {
      const targetCust = customers.find((c) => c.id === id || c.customerId === id || c.rawId === id);
      const targetRawId = targetCust?.rawId || (typeof id === "number" ? id : null);
      const targetCustId = targetCust?.customerId || (typeof id === "string" ? id : null);

      // Optimistic local state removal
      setCustomers((prev) =>
        prev.filter((c) => c.id !== id && c.customerId !== id && c.rawId !== id && c.id !== targetCustId)
      );

      if (targetRawId || targetCustId) {
        await deleteCustomerApi(targetRawId, targetCustId);
        await refreshAllData();
      }
    } catch (err) {
      console.warn("Backend deleteCustomer failed:", err);
    }
  };

  // --- LOAN ACTIONS ---
  const addLoan = async (loanData) => {
    try {
      const loanAmt = Number(loanData.loanAmount || loanData.principalAmount || loanData.totalPayable || 0);
      const interestRate = Number(loanData.interestRate ?? settings.defaultInterestRate ?? 15);
      const interestDeduction = (loanAmt * interestRate) / 100;
      const disbursed = Number(loanData.disbursedAmount) || (loanAmt - interestDeduction);
      const totalPay = Number(loanData.totalPayable) || loanAmt;

      const payload = {
        customerId: loanData.customerId || loanData.customerCode,
        loanAmount: loanAmt,
        principalAmount: disbursed,
        disbursedAmount: disbursed,
        totalPayable: totalPay,
        remainingBalance: totalPay,
        interestRate: interestRate,
        loanType: loanData.loanType || "Daily Collection Loan",
        collectionType: loanData.collectionType || "Daily",
        installmentAmount: Number(loanData.installmentAmount || 0),
        loanDate: loanData.loanDate || new Date().toISOString().split("T")[0],
        endDate: loanData.endDate
      };
      const res = await createLoanApi(payload);
      if (res.success) {
        await refreshAllData();
        return { success: true, message: res.message || "Loan created successfully" };
      }
      return { success: false, message: res.message || "Loan creation failed" };
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Loan creation failed";
      return { success: false, message: errMsg };
    }
  };

  const updateLoan = async (id, updatedData) => {
    await refreshAllData();
  };

  // --- COLLECTION ACTIONS ---
  const addCollection = async (collectionData) => {
    try {
      const payload = {
        customerId: collectionData.customerId || collectionData.customerCode,
        loanId: collectionData.loanId || collectionData.loan_id || null,
        amount: Number(collectionData.amount),
        paymentMethod: collectionData.paymentMethod || "Cash",
        collectionDate: collectionData.collectionDate || collectionData.collection_date || (() => {
          const d = new Date();
          return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        })(),
        collectionTime: collectionData.collectionTime || collectionData.collection_time || (() => {
          const d = new Date();
          return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
        })(),
        referenceNumber: collectionData.referenceNumber || collectionData.reference_number || "",
        notes: collectionData.remarks || collectionData.notes || "Daily Collection"
      };
      const res = await createCollectionApi(payload);
      if (res.success) {
        await refreshAllData();
        return { success: true, message: res.message || "Collection recorded successfully" };
      }
      return { success: false, message: res.message || "Collection recording failed" };
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Collection failed";
      return { success: false, message: errMsg };
    }
  };

  const updateCollection = async (id, updatedData) => {
    try {
      const targetCol = collections.find((c) => c.id === id || c.collectionId === id || c.rawId === id);
      const rawId = targetCol?.rawId || (typeof id === "number" ? id : null);
      const collId = targetCol?.collectionId || (typeof id === "string" ? id : null);

      if (rawId || collId) {
        const res = await updateCollectionApi({
          id: rawId,
          collectionId: collId,
          amount: Number(updatedData.amount),
          paymentMethod: updatedData.paymentMethod,
          collectionDate: updatedData.collectionDate || updatedData.collection_date,
          remarks: updatedData.remarks || updatedData.notes || ""
        });
        if (res && res.success) {
          await refreshAllData();
          return { success: true, message: res.message || "Collection updated successfully" };
        }
      }
    } catch (err) {
      console.warn("Backend updateCollection failed, applying local update fallback:", err);
    }

    // Local state fallback update
    const targetCol = collections.find((c) => c.id === id || c.collectionId === id || c.rawId === id);
    const oldAmount = Number(targetCol?.amount || 0);
    const newAmount = updatedData.amount !== undefined ? Number(updatedData.amount) : oldAmount;
    const diff = newAmount - oldAmount;

    if (diff !== 0 && targetCol) {
      const loanIdentifier = targetCol.loanId || targetCol.loan_id;
      const loanNum = targetCol.loanNumber || targetCol.loan_number;
      setLoans((prev) =>
        prev.map((l) => {
          if (
            (loanIdentifier && (l.id === loanIdentifier || l.rawId === loanIdentifier)) ||
            (loanNum && l.loanNumber === loanNum)
          ) {
            const newPaid = Math.max(0, Number(l.paidAmount || 0) + diff);
            const newRemaining = Math.max(0, Number(l.totalPayable || 0) - newPaid);
            return {
              ...l,
              paidAmount: newPaid,
              remainingBalance: newRemaining,
              status: newRemaining === 0 ? "Closed" : "Active"
            };
          }
          return l;
        })
      );
    }

    setCollections((prev) =>
      prev.map((c) =>
        c.id === id || c.collectionId === id || c.rawId === id
          ? {
              ...c,
              amount: updatedData.amount !== undefined ? Number(updatedData.amount) : c.amount,
              paymentMethod: updatedData.paymentMethod || c.paymentMethod,
              remarks: updatedData.remarks !== undefined ? updatedData.remarks : (updatedData.notes || c.remarks),
              notes: updatedData.remarks !== undefined ? updatedData.remarks : (updatedData.notes || c.notes)
            }
          : c
      )
    );
    return { success: true, message: "Collection updated" };
  };

  const deleteCollection = async (id) => {
    try {
      const targetCol = collections.find((c) => c.id === id || c.collectionId === id || c.rawId === id);
      const rawId = targetCol?.rawId || (typeof id === "number" ? id : null);
      const collId = targetCol?.collectionId || (typeof id === "string" ? id : null);

      if (rawId || collId) {
        const res = await deleteCollectionApi(rawId, collId);
        if (res && res.success) {
          await refreshAllData();
          return { success: true, message: res.message || "Collection deleted successfully" };
        }
      }
    } catch (err) {
      console.warn("Backend deleteCollection failed, applying local deletion fallback:", err);
    }

    // Local state fallback deletion
    setCollections((prev) => prev.filter((c) => c.id !== id && c.collectionId !== id && c.rawId !== id));
    return { success: true, message: "Collection deleted" };
  };

  // --- DOCUMENT ACTIONS ---
  const addDocument = (docData) => {
    const newDoc = {
      id: `DOC-${Date.now()}`,
      uploadedDate: new Date().toISOString().split("T")[0],
      status: "Verified",
      ...docData
    };
    setDocuments((prev) => [newDoc, ...prev]);
    return newDoc;
  };

  // --- CHANGE REQUEST ACTIONS ---
  const addChangeRequest = async (reqData) => {
    try {
      const payload = {
        customerId: reqData.customerId || reqData.customer_id,
        field: reqData.field || reqData.field_name || reqData.fieldToChange,
        newValue: reqData.newValue || reqData.new_value,
        reason: reqData.reason
      };
      const res = await createChangeRequestApi(payload);
      if (res.success) {
        await refreshAllData();
        return { success: true, message: res.message || "Change request submitted" };
      }
      return { success: false, message: res.message || "Submission failed" };
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Change request failed";
      return { success: false, message: errMsg };
    }
  };

  const approveChangeRequest = async (requestId) => {
    try {
      const targetReq = changeRequests.find((cr) => cr.id === requestId || cr.rawId === requestId);
      const rawId = targetReq?.rawId || parseInt(requestId.toString().replace(/\D/g, ""), 10);
      if (rawId) {
        const res = await approveChangeRequestApi(rawId);
        if (res.success) {
          await refreshAllData();
          return { success: true, message: res.message || "Request approved" };
        }
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Approval failed";
      return { success: false, message: errMsg };
    }
  };

  const rejectChangeRequest = async (requestId) => {
    try {
      const targetReq = changeRequests.find((cr) => cr.id === requestId || cr.rawId === requestId);
      const rawId = targetReq?.rawId || parseInt(requestId.toString().replace(/\D/g, ""), 10);
      if (rawId) {
        const res = await rejectChangeRequestApi(rawId);
        if (res.success) {
          await refreshAllData();
          return { success: true, message: res.message || "Request rejected" };
        }
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Rejection failed";
      return { success: false, message: errMsg };
    }
  };

  // SETTINGS ACTIONS
  const updateSettings = (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // --- DIVISION ACTIONS ---
  const addDivision = (divisionData) => {
    const currentDivs = settings.divisions || DEFAULT_DIVISIONS;
    const rawCode = (divisionData.code || "").trim().toUpperCase();
    const nextNum = currentDivs.length + 1;
    const code = rawCode || `DIV${nextNum}`;
    const id = code;

    // Check if code already exists
    if (currentDivs.some((d) => (d.code || d.id || "").toUpperCase() === code.toUpperCase())) {
      return { success: false, message: `Division code "${code}" already exists. Please choose a different code.` };
    }

    if (!divisionData.name || !divisionData.name.trim()) {
      return { success: false, message: "Division name is required." };
    }

    const newDivision = {
      id,
      code,
      name: divisionData.name.trim(),
      description: divisionData.description ? divisionData.description.trim() : "",
      status: divisionData.status || "Active",
      createdAt: new Date().toISOString()
    };

    const updatedDivs = [...currentDivs, newDivision];
    setSettings((prev) => ({
      ...prev,
      divisions: updatedDivs
    }));

    return { success: true, division: newDivision, message: `Division "${newDivision.name}" created successfully.` };
  };

  const updateDivision = (divisionId, updatedData) => {
    const currentDivs = settings.divisions || DEFAULT_DIVISIONS;
    const exists = currentDivs.some((d) => d.id === divisionId || d.code === divisionId);
    if (!exists) {
      return { success: false, message: "Division not found." };
    }

    if (updatedData.name !== undefined && !updatedData.name.trim()) {
      return { success: false, message: "Division name cannot be empty." };
    }

    const updatedDivs = currentDivs.map((d) => {
      if (d.id === divisionId || d.code === divisionId) {
        return {
          ...d,
          name: updatedData.name !== undefined ? updatedData.name.trim() : d.name,
          code: updatedData.code !== undefined ? updatedData.code.trim().toUpperCase() : (d.code || d.id),
          description: updatedData.description !== undefined ? updatedData.description.trim() : (d.description || ""),
          status: updatedData.status !== undefined ? updatedData.status : (d.status || "Active"),
          updatedAt: new Date().toISOString()
        };
      }
      return d;
    });

    setSettings((prev) => ({
      ...prev,
      divisions: updatedDivs
    }));

    return { success: true, message: "Division updated successfully." };
  };

  const toggleDivisionStatus = (divisionId) => {
    const currentDivs = settings.divisions || DEFAULT_DIVISIONS;
    const updatedDivs = currentDivs.map((d) => {
      if (d.id === divisionId || d.code === divisionId) {
        const nextStatus = d.status === "Active" ? "Inactive" : "Active";
        return { ...d, status: nextStatus, updatedAt: new Date().toISOString() };
      }
      return d;
    });

    setSettings((prev) => ({
      ...prev,
      divisions: updatedDivs
    }));

    return { success: true, message: "Division status updated." };
  };

  const deleteDivision = (divisionId) => {
    const currentDivs = settings.divisions || DEFAULT_DIVISIONS;

    // Safety check: ensure not deleting if customers or staff are assigned
    const assignedCusts = customers.filter(
      (c) => c.division === divisionId || c.assignedDivision === divisionId
    ).length;
    const assignedEmps = employees.filter((e) => e.division === divisionId).length;

    if (assignedCusts > 0 || assignedEmps > 0) {
      return {
        success: false,
        message: `Cannot delete division "${divisionId}". It currently has ${assignedCusts} customer(s) and ${assignedEmps} employee(s) assigned.`
      };
    }

    const updatedDivs = currentDivs.filter((d) => d.id !== divisionId && d.code !== divisionId);
    setSettings((prev) => ({
      ...prev,
      divisions: updatedDivs
    }));

    return { success: true, message: "Division removed successfully." };
  };

  // Export Database Backup JSON
  const exportDatabaseBackup = () => {
    const backupObj = {
      exportTimestamp: new Date().toISOString(),
      companySettings: settings,
      employees,
      customers,
      loans,
      collections,
      documents,
      changeRequests
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupObj, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `SR_Finance_Backup_${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <FinanceContext.Provider
      value={{
        settings,
        updateSettings,
        divisions: settings.divisions || DEFAULT_DIVISIONS,
        addDivision,
        updateDivision,
        toggleDivisionStatus,
        deleteDivision,
        isLoading,
        refreshAllData,
        employees,
        addEmployee,
        updateEmployee,
        toggleEmployeeStatus,
        resetEmployeePassword,
        deleteEmployee,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        loans,
        addLoan,
        updateLoan,
        collections,
        addCollection,
        updateCollection,
        deleteCollection,
        documents,
        addDocument,
        changeRequests,
        addChangeRequest,
        approveChangeRequest,
        rejectChangeRequest,
        exportDatabaseBackup
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => useContext(FinanceContext);
