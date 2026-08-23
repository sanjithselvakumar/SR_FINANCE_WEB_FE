import React, { createContext, useContext, useState, useEffect } from "react";
import {
  INITIAL_COMPANY_SETTINGS,
  INITIAL_EMPLOYEES,
  INITIAL_CUSTOMERS,
  INITIAL_LOANS,
  INITIAL_COLLECTIONS,
  INITIAL_DOCUMENTS,
  INITIAL_CHANGE_REQUESTS
} from "../services/mockData";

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

  // --- EMPLOYEE MANAGEMENT ACTIONS ---
  const addEmployee = (employeeData) => {
    const newId = `EMP${1000 + employees.length + 1}`;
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

  const updateEmployee = (id, updatedData) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, ...updatedData } : e)));
  };

  const toggleEmployeeStatus = (id) => {
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: e.status === "Active" ? "Inactive" : "Active" } : e))
    );
  };

  const resetEmployeePassword = (id, newPassword = "password123") => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, password: newPassword } : e)));
  };

  const deleteEmployee = (id) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id));
  };

  // --- CUSTOMER MANAGEMENT ACTIONS ---
  const addCustomer = (customerData) => {
    const newId = `CUST-${100 + customers.length + 1}`;
    const newCust = {
      ...customerData,
      id: newId,
      status: "Active",
      photo: customerData.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300",
      createdAt: new Date().toISOString().split("T")[0]
    };
    setCustomers((prev) => [newCust, ...prev]);

    // Also auto-add default documents if uploaded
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

    return newCust;
  };

  const updateCustomer = (id, updatedData) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updatedData } : c)));
  };

  const deleteCustomer = (id) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    // Also clean loans and collections
    setLoans((prev) => prev.filter((l) => l.customerId !== id));
  };

  // --- LOAN MANAGEMENT ACTIONS ---
  const addLoan = (loanData) => {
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
  const addCollection = (collectionData) => {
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

    // 1. Save Collection
    setCollections((prev) => [newCollection, ...prev]);

    // 2. Automatically update Loan balance & status
    setLoans((prev) =>
      prev.map((loan) => {
        if (loan.id === collectionData.loanId) {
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
  const addChangeRequest = (reqData) => {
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

  const approveChangeRequest = (requestId) => {
    const targetReq = changeRequests.find((cr) => cr.id === requestId);
    if (!targetReq) return;

    // Apply changes to customer
    if (targetReq.changes && targetReq.customerId) {
      updateCustomer(targetReq.customerId, targetReq.changes);
    }

    // Mark change request approved
    setChangeRequests((prev) =>
      prev.map((cr) => (cr.id === requestId ? { ...cr, status: "approved" } : cr))
    );
  };

  const rejectChangeRequest = (requestId) => {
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
