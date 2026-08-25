import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import {
  INITIAL_COMPANY_SETTINGS,
  INITIAL_EMPLOYEES,
  INITIAL_CUSTOMERS,
  INITIAL_LOANS,
  INITIAL_COLLECTIONS,
  INITIAL_DOCUMENTS,
  INITIAL_CHANGE_REQUESTS
} from "../services/mockData";
import {
  getCustomersApi,
  createCustomerApi,
  updateCustomerApi,
  deleteCustomerApi,
  getCollectionsApi,
  createCollectionApi,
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

export const FinanceProvider = ({ children }) => {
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
    return INITIAL_COMPANY_SETTINGS;
  });

  // Employees
  const [employees, setEmployees] = useState(() => {
    const saved = localStorage.getItem("sr_finance_employees");
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES;
  });

  // Customers
  const [customers, setCustomers] = useState(() => {
    const saved = localStorage.getItem("sr_finance_customers");
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  // Loans
  const [loans, setLoans] = useState(() => {
    const saved = localStorage.getItem("sr_finance_loans");
    return saved ? JSON.parse(saved) : INITIAL_LOANS;
  });

  // Collections
  const [collections, setCollections] = useState(() => {
    const saved = localStorage.getItem("sr_finance_collections");
    return saved ? JSON.parse(saved) : INITIAL_COLLECTIONS;
  });

  // Documents
  const [documents, setDocuments] = useState(() => {
    const saved = localStorage.getItem("sr_finance_documents");
    return saved ? JSON.parse(saved) : INITIAL_DOCUMENTS;
  });

  // Change Requests
  const [changeRequests, setChangeRequests] = useState(() => {
    const saved = localStorage.getItem("sr_finance_change_requests");
    return saved ? JSON.parse(saved) : INITIAL_CHANGE_REQUESTS;
  });

  const [isLoading, setIsLoading] = useState(false);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem("sr_finance_settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem("sr_finance_employees", JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem("sr_finance_customers", JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem("sr_finance_loans", JSON.stringify(loans));
  }, [loans]);

  useEffect(() => {
    localStorage.setItem("sr_finance_collections", JSON.stringify(collections));
  }, [collections]);

  useEffect(() => {
    localStorage.setItem("sr_finance_documents", JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem("sr_finance_change_requests", JSON.stringify(changeRequests));
  }, [changeRequests]);

  // Fetch initial data from backend API
  const refreshAllData = async () => {
    setIsLoading(true);
    try {
      const [custRes, collRes, empRes, loanRes, reqRes] = await Promise.allSettled([
        getCustomersApi(),
        getCollectionsApi(),
        getEmployeesApi(),
        getLoansApi(),
        getChangeRequestsApi()
      ]);

      if (custRes.status === "fulfilled" && custRes.value?.success && Array.isArray(custRes.value.data)) {
        const formattedCusts = custRes.value.data.map((c) => ({
          ...c,
          id: c.customerId || `CUST-${c.id}`,
          rawId: c.id,
          customerId: c.customerId,
          phone: c.phone || c.mobile || "",
          mobile: c.phone || c.mobile || "",
          division: c.divisionId ? `DIV${c.divisionId}` : (c.assignedDivision || "DIV1"),
          assignedDivision: c.divisionId ? `DIV${c.divisionId}` : (c.assignedDivision || "DIV1"),
          assignedEmployeeId: c.assignedEmployeeId,
          assignedEmployeeName: c.assignedEmployeeName || ""
        }));
        setCustomers(formattedCusts);
      }


      if (collRes.status === "fulfilled" && collRes.value?.success && Array.isArray(collRes.value.data)) {
        const formattedColls = collRes.value.data.map((col) => ({
          ...col,
          id: col.collectionId || `COL-${col.id}`,
          rawId: col.id,
          division: col.divisionId ? `DIV${col.divisionId}` : "DIV1"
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
      console.warn("Could not load backend data, falling back to local cache:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const { currentUser } = useAuth();

  useEffect(() => {
    const sessionId = localStorage.getItem("sr_finance_session_id");
    if (currentUser && sessionId) {
      refreshAllData();
    }
  }, [currentUser]);

  // --- EMPLOYEE MANAGEMENT ACTIONS ---
  const addEmployee = async (employeeData) => {
    try {
      const divisionNum = employeeData.division === "DIV2" ? 2 : 1;
      const payload = {
        employeeId: employeeData.employeeId || `EMP${1000 + employees.length + 1}`,
        name: employeeData.name,
        email: employeeData.email,
        password: employeeData.password || "password",
        divisionId: divisionNum,
        status: "Active"
      };
      const res = await createEmployeeApi(payload);
      if (res.success) {
        refreshAllData();
      }
    } catch (err) {
      console.warn("Backend addEmployee failed, fallback to local:", err);
    }

    const newId = employeeData.employeeId || `EMP${1000 + employees.length + 1}`;
    const newEmp = {
      ...employeeData,
      id: newId,
      status: "Active",
      joinedDate: new Date().toISOString().split("T")[0],
      avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150`
    };
    setEmployees((prev) => [newEmp, ...prev]);
    return newEmp;
  };

  const updateEmployee = async (id, updatedData) => {
    try {
      const targetEmp = employees.find((e) => e.id === id || e.employeeId === id);
      if (targetEmp?.rawId) {
        await updateEmployeeApi({
          id: targetEmp.rawId,
          employeeId: updatedData.employeeId || targetEmp.employeeId,
          name: updatedData.name || targetEmp.name,
          email: updatedData.email || targetEmp.email,
          divisionId: updatedData.division === "DIV2" ? 2 : 1,
          status: updatedData.status || targetEmp.status
        });
        refreshAllData();
      }
    } catch (err) {
      console.warn("Backend updateEmployee failed:", err);
    }
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...updatedData } : e)));
  };

  const toggleEmployeeStatus = async (id) => {
    const targetEmp = employees.find((e) => e.id === id);
    if (!targetEmp) return;
    const newStatus = targetEmp.status === "Active" ? "Inactive" : "Active";
    updateEmployee(id, { status: newStatus });
  };

  const resetEmployeePassword = (id, newPassword = "password123") => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, password: newPassword } : e)));
  };

  const deleteEmployee = (id) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  };

  const addCustomer = async (customerData) => {
    const phoneNum = customerData.phone || customerData.mobile || "";
    const reqCustId = (customerData.customerId || "").trim();
    const reqName = (customerData.name || "").trim();

    // Check local dataset for duplicates if offline or before API call
    if (reqCustId) {
      const dupId = customers.find(
        (c) => (c.id && c.id.toString().toLowerCase() === reqCustId.toLowerCase()) ||
               (c.customerId && c.customerId.toString().toLowerCase() === reqCustId.toLowerCase())
      );
      if (dupId) {
        return { success: false, message: `Customer already exists! Customer ID '${reqCustId}' is already registered.` };
      }
    }
    if (phoneNum) {
      const dupPhone = customers.find(
        (c) => (c.mobile && c.mobile === phoneNum) || (c.phone && c.phone === phoneNum)
      );
      if (dupPhone) {
        return { success: false, message: `Customer already exists! Phone number '${phoneNum}' is already registered.` };
      }
    }
    if (reqName) {
      const dupName = customers.find(
        (c) => c.name && c.name.toLowerCase() === reqName.toLowerCase()
      );
      if (dupName) {
        return { success: false, message: `Customer already exists! Customer '${reqName}' is already stored in database.` };
      }
    }

    try {
      const divStr = customerData.division || customerData.assignedDivision || "DIV1";
      const divisionNum = divStr === "DIV2" || customerData.divisionId === 2 ? 2 : 1;
      const custAddress = customerData.address || "Main Street, Branch Area";

      const payload = {
        action: "create",
        customerId: reqCustId,
        name: customerData.name,
        phone: phoneNum,
        mobile: phoneNum,
        address: custAddress,
        divisionId: divisionNum,
        assignedEmployeeId: customerData.assignedEmployeeId ? Number(customerData.assignedEmployeeId) : null,
        status: "Active"
      };

      const res = await createCustomerApi(payload);
      if (res && res.success) {
        await refreshAllData();
        return { success: true, message: res.message || "Customer successfully added" };
      } else if (res && !res.success) {
        return { success: false, message: res.message || "Customer already exists" };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || "Customer already exists or request failed";
      console.warn("Backend addCustomer failed:", errMsg);
      return { success: false, message: errMsg };
    }

    // Local fallback creation if no backend response
    const newId = reqCustId || `CUST-${100 + customers.length + 1}`;
    const newCust = {
      ...customerData,
      id: newId,
      customerId: newId,
      mobile: phoneNum,
      phone: phoneNum,
      status: "Active",
      photo: customerData.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300",
      createdAt: new Date().toISOString().split("T")[0]
    };
    setCustomers((prev) => [newCust, ...prev]);

    if (customerData.aadhaar) {
      addDocument({
        customerId: newId,
        customerName: newCust.name,
        docType: "Aadhaar Card",
        fileName: `aadhaar_${newId}.pdf`,
        url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400",
        uploadedDate: new Date().toISOString().split("T")[0],
        status: "Verified"
      });
    }

    return { success: true, message: "Customer successfully added", customer: newCust };
  };

  const updateCustomer = async (id, updatedData) => {
    try {
      const targetCust = customers.find((c) => c.id === id || c.customerId === id);
      if (targetCust?.rawId) {
        const res = await updateCustomerApi({
          id: targetCust.rawId,
          customerId: updatedData.customerId || targetCust.customerId,
          name: updatedData.name || targetCust.name,
          phone: updatedData.phone || updatedData.mobile || targetCust.phone,
          address: updatedData.address || targetCust.address,
          divisionId: updatedData.division === "DIV2" || updatedData.divisionId === 2 ? 2 : 1,
          assignedEmployeeId: updatedData.assignedEmployeeId ? Number(updatedData.assignedEmployeeId) : targetCust.assignedEmployeeId,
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
      console.warn("Backend updateCustomer failed:", errMsg);
      return { success: false, message: errMsg };
    }
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updatedData } : c)));
    return { success: true, message: "Customer updated successfully" };
  };

  const deleteCustomer = async (id) => {
    try {
      const targetCust = customers.find((c) => c.id === id || c.customerId === id);
      if (targetCust?.rawId || targetCust?.customerId) {
        await deleteCustomerApi(targetCust.rawId || null, targetCust.customerId || id);
        await refreshAllData();
      }
    } catch (err) {
      console.warn("Backend deleteCustomer failed:", err);
    }
    setCustomers((prev) => prev.filter((c) => c.id !== id && c.customerId !== id));
    setLoans((prev) => prev.filter((l) => l.customerId !== id));
  };


  // --- LOAN MANAGEMENT ACTIONS ---
  const addLoan = async (loanData) => {
    try {
      const payload = {
        customerId: loanData.customerId || loanData.customerCode,
        principalAmount: Number(loanData.principalAmount),
        interestRate: Number(loanData.interestRate || settings.defaultInterestRate),
        loanType: loanData.loanType || "Personal Finance Loan",
        collectionType: loanData.collectionType || "Daily",
        installmentAmount: Number(loanData.installmentAmount || 0),
        loanDate: loanData.loanDate || new Date().toISOString().split("T")[0],
        endDate: loanData.endDate
      };
      const res = await createLoanApi(payload);
      if (res.success) {
        refreshAllData();
      }
    } catch (err) {
      console.warn("Backend addLoan failed, fallback to local:", err);
    }

    const newId = `LN-2025-00${loans.length + 1}`;
    const loanNum = `SRF-LN-${1000 + loans.length + 1}`;
    const principal = Number(loanData.principalAmount);
    const rate = Number(loanData.interestRate || settings.defaultInterestRate);
    const totalPayable = principal + (principal * rate) / 100;

    const newLoan = {
      id: newId,
      loanNumber: loanNum,
      customerId: loanData.customerId,
      customerName: loanData.customerName,
      division: loanData.division,
      loanType: loanData.loanType || "Personal Finance Loan",
      principalAmount: principal,
      interestRate: rate,
      totalPayable: totalPayable,
      paidAmount: 0,
      remainingBalance: totalPayable,
      loanDate: loanData.loanDate || new Date().toISOString().split("T")[0],
      endDate: loanData.endDate,
      collectionType: loanData.collectionType || "Daily",
      installmentAmount: Number(loanData.installmentAmount),
      status: "Active"
    };

    setLoans((prev) => [newLoan, ...prev]);
    return newLoan;
  };

  const updateLoan = (id, updatedData) => {
    setLoans((prev) => prev.map((l) => (l.id === id ? { ...l, ...updatedData } : l)));
  };

  // --- COLLECTION MANAGEMENT ACTIONS ---
  const addCollection = async (collectionData) => {
    try {
      const payload = {
        customerId: collectionData.customerId || collectionData.customerCode,
        amount: Number(collectionData.amount),
        paymentMethod: collectionData.paymentMethod || "Cash",
        referenceNumber: collectionData.referenceNumber || collectionData.reference_number || "",
        notes: collectionData.remarks || collectionData.notes || "Daily Collection"
      };
      const res = await createCollectionApi(payload);
      if (res.success) {
        refreshAllData();
      }
    } catch (err) {
      console.warn("Backend addCollection failed, fallback to local:", err);
    }

    const receiptNum = `${settings.receiptPrefix}${new Date().getFullYear()}-${String(
      collections.length + 1
    ).padStart(4, "0")}`;
    const collectionId = `COL-${9000 + collections.length + 1}`;

    const newCollection = {
      id: collectionId,
      receiptNumber: receiptNum,
      loanId: collectionData.loanId,
      loanNumber: collectionData.loanNumber,
      customerId: collectionData.customerId,
      customerName: collectionData.customerName,
      division: collectionData.division,
      employeeId: collectionData.employeeId,
      employeeName: collectionData.employeeName,
      amount: Number(collectionData.amount),
      collectionDate: collectionData.collectionDate || new Date().toISOString().split("T")[0],
      paymentMethod: collectionData.paymentMethod || "Cash",
      remarks: collectionData.remarks || "Daily Collection",
      proofUrl: collectionData.proofUrl || null,
      createdAt: new Date().toISOString().replace("T", " ").substring(0, 19)
    };

    setCollections((prev) => [newCollection, ...prev]);

    setLoans((prev) =>
      prev.map((loan) => {
        if (loan.id === collectionData.loanId || loan.customerId === collectionData.customerId) {
          const newPaid = loan.paidAmount + Number(collectionData.amount);
          const newRemaining = Math.max(0, loan.totalPayable - newPaid);
          const newStatus = newRemaining === 0 ? "Closed" : loan.status;
          return {
            ...loan,
            paidAmount: newPaid,
            remainingBalance: newRemaining,
            status: newStatus
          };
        }
        return loan;
      })
    );

    return newCollection;
  };

  const updateCollection = (id, updatedData) => {
    const existing = collections.find((c) => c.id === id);
    if (!existing) return;

    const newAmount = Number(updatedData.amount || existing.amount);
    const amountDiff = newAmount - existing.amount;

    setCollections((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, ...updatedData, amount: newAmount } : c
      )
    );

    if (amountDiff !== 0) {
      setLoans((prev) =>
        prev.map((loan) => {
          if (loan.id === existing.loanId || loan.loanNumber === existing.loanNumber) {
            const newPaid = Math.max(0, loan.paidAmount + amountDiff);
            const newRemaining = Math.max(0, loan.totalPayable - newPaid);
            const newStatus = newRemaining === 0 ? "Closed" : (loan.status === "Closed" ? "Active" : loan.status);
            return {
              ...loan,
              paidAmount: newPaid,
              remainingBalance: newRemaining,
              status: newStatus
            };
          }
          return loan;
        })
      );
    }
  };

  const deleteCollection = (id) => {
    setCollections((prev) => prev.filter((c) => c.id !== id));
  };

  // --- DOCUMENT ACTIONS ---
  const addDocument = (docData) => {
    const newDoc = {
      id: `DOC-${100 + documents.length + 1}`,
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
        refreshAllData();
      }
    } catch (err) {
      console.warn("Backend addChangeRequest failed, fallback to local:", err);
    }

    const newId = `CR-${1000 + changeRequests.length + 1}`;
    const newReq = {
      id: newId,
      status: "pending",
      createdAt: new Date().toISOString().split("T")[0],
      ...reqData
    };
    setChangeRequests((prev) => [newReq, ...prev]);
    return newReq;
  };

  const approveChangeRequest = async (requestId) => {
    try {
      const targetReq = changeRequests.find((cr) => cr.id === requestId);
      const rawId = targetReq?.rawId || parseInt(requestId.toString().replace(/\D/g, ""), 10);
      if (rawId) {
        await approveChangeRequestApi(rawId);
        refreshAllData();
        return;
      }
    } catch (err) {
      console.warn("Backend approveChangeRequest failed:", err);
    }

    const targetReq = changeRequests.find((cr) => cr.id === requestId);
    if (!targetReq) return;
    if (targetReq.changes && targetReq.customerId) {
      updateCustomer(targetReq.customerId, targetReq.changes);
    }
    setChangeRequests((prev) =>
      prev.map((cr) => (cr.id === requestId ? { ...cr, status: "approved" } : cr))
    );
  };

  const rejectChangeRequest = async (requestId) => {
    try {
      const targetReq = changeRequests.find((cr) => cr.id === requestId);
      const rawId = targetReq?.rawId || parseInt(requestId.toString().replace(/\D/g, ""), 10);
      if (rawId) {
        await rejectChangeRequestApi(rawId);
        refreshAllData();
        return;
      }
    } catch (err) {
      console.warn("Backend rejectChangeRequest failed:", err);
    }

    setChangeRequests((prev) =>
      prev.map((cr) => (cr.id === requestId ? { ...cr, status: "rejected" } : cr))
    );
  };

  // --- SETTINGS ACTIONS ---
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
