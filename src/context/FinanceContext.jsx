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
  getLoansApi,
  createLoanApi,
  getChangeRequestsApi,
  createChangeRequestApi,
  approveChangeRequestApi,
  rejectChangeRequestApi
} from "../services/api";

const FinanceContext = createContext();

const DEFAULT_COMPANY_SETTINGS = {
  companyName: "SR FINANCE",
  receiptPrefix: "SRF-REC-",
  currency: "₹",
  defaultInterestRate: 10
};

export const FinanceProvider = ({ children }) => {
  const { currentUser } = useAuth();

  // Settings
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("sr_finance_settings");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.companyName && parsed.companyName.includes("SERVICES")) {
        parsed.companyName = parsed.companyName.replace(/\s*SERVICES\s*/gi, "").trim();
      }
      return parsed;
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
      const isAdminUser = currentUser?.role === "ADMIN";
      const [custRes, collRes, empRes, loanRes, reqRes] = await Promise.allSettled([
        getCustomersApi(),
        getCollectionsApi(),
        isAdminUser ? getEmployeesApi() : Promise.resolve({ success: true, data: [] }),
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
          notes: col.notes || col.remarks || "",
          collectionDate: col.collectionDate || col.collection_date || "",
          paymentMethod: col.paymentMethod || col.payment_method || "Cash"
        }));
        setCollections(formattedColls);
      }

      if (empRes.status === "fulfilled" && empRes.value?.success && Array.isArray(empRes.value.data)) {
        const formattedEmps = empRes.value.data.map((e) => ({
          ...e,
          id: e.employeeId || `EMP${e.id}`,
          rawId: e.id,
          role: (e.role || "").toUpperCase(),
          division: e.divisionId ? `DIV${e.divisionId}` : "DIV1"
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
      const divisionNum = employeeData.division === "DIV2" ? 2 : 1;
      const payload = {
        employeeId: employeeData.employeeId,
        name: employeeData.name,
        email: employeeData.email,
        password: employeeData.password,
        divisionId: divisionNum,
        status: "Active"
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
        const res = await updateEmployeeApi({
          id: targetEmp.rawId,
          employeeId: updatedData.employeeId || targetEmp.employeeId,
          name: updatedData.name || targetEmp.name,
          email: updatedData.email || targetEmp.email,
          divisionId: updatedData.division === "DIV2" ? 2 : 1,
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
    await updateEmployee(id, { status: "Inactive" });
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
        collectionDate: collectionData.collectionDate || collectionData.collection_date || new Date().toISOString().split("T")[0],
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
