// Initial Mock Data for SR Finance Management System

export const INITIAL_COMPANY_SETTINGS = {
  companyName: "SR FINANCE SERVICES",
  tagline: "Trusted Microfinance & Financial Growth Partner",
  mobile: "+91 98765 43210",
  email: "support@srfinance.com",
  address: "Suite 405, SR Finance Tower, Main Commercial Hub",
  divisions: [
    { id: "DIV1", name: "Division 1 - Urban Branch" },
    { id: "DIV2", name: "Division 2 - Metro Branch" }
  ],
  defaultInterestRate: 12, // percentage
  receiptPrefix: "SRF-REC-",
  smsAlertsEnabled: true,
  smsApiKey: "SRF_SMS_SECURE_KEY_88910",
  lastBackupDate: "2026-08-01 18:30:00"
};

export const INITIAL_EMPLOYEES = [
  {
    id: "EMP1001",
    name: "Vikram Sharma",
    mobile: "+91 98111 22334",
    email: "vikram.admin@srfinance.com",
    username: "admin",
    password: "password123",
    role: "ADMIN",
    division: "ALL", // Admin views all
    status: "Active",
    joinedDate: "2024-01-15",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
  },
  {
    id: "EMP1002",
    name: "Rajesh Kumar",
    mobile: "+91 98222 33445",
    email: "rajesh.div1@srfinance.com",
    username: "emp_div1",
    password: "password123",
    role: "EMPLOYEE",
    division: "DIV1",
    status: "Active",
    joinedDate: "2024-03-01",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
  },
  {
    id: "EMP1003",
    name: "Priya Patel",
    mobile: "+91 98333 44556",
    email: "priya.div2@srfinance.com",
    username: "emp_div2",
    password: "password123",
    role: "EMPLOYEE",
    division: "DIV2",
    status: "Active",
    joinedDate: "2024-05-10",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
  },
  {
    id: "EMP1004",
    name: "Amit Verma",
    mobile: "+91 98444 55667",
    email: "amit.div1@srfinance.com",
    username: "amit_d1",
    password: "password123",
    role: "EMPLOYEE",
    division: "DIV1",
    status: "Inactive",
    joinedDate: "2024-06-20",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
  }
];

export const INITIAL_CUSTOMERS = [
  {
    id: "CUST-101",
    name: "Suresh Reddy",
    mobile: "+91 91234 56789",
    alternateMobile: "+91 91234 56700",
    address: "Door 4-12, Green Park Colony, Zone 1",
    aadhaar: "4532 8901 1234",
    pan: "ABCDE1234F",
    occupation: "Retail Shopkeeper",
    monthlyIncome: 45000,
    guarantor: "Ramesh Reddy",
    guarantorMobile: "+91 91234 99999",
    assignedDivision: "DIV1",
    assignedEmployeeId: "EMP1002",
    status: "Active",
    photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300",
    createdAt: "2025-01-10"
  },
  {
    id: "CUST-102",
    name: "Anitha Sundaram",
    mobile: "+91 92345 67890",
    alternateMobile: "+91 92345 67800",
    address: "Plot 88, Lakshmi Avenue, Sector 3",
    aadhaar: "6789 0123 4567",
    pan: "FGHIJ5678K",
    occupation: "Textile Business",
    monthlyIncome: 65000,
    guarantor: "Sundaram K",
    guarantorMobile: "+91 92345 88888",
    assignedDivision: "DIV1",
    assignedEmployeeId: "EMP1002",
    status: "Active",
    photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300",
    createdAt: "2025-02-05"
  },
  {
    id: "CUST-103",
    name: "Manoj Singh",
    mobile: "+91 93456 78901",
    alternateMobile: "+91 93456 78900",
    address: "Flat 202, Sun Towers, Station Road",
    aadhaar: "8901 2345 6789",
    pan: "KLMNO9012P",
    occupation: "Transport Driver",
    monthlyIncome: 35000,
    guarantor: "Sunil Singh",
    guarantorMobile: "+91 93456 77777",
    assignedDivision: "DIV2",
    assignedEmployeeId: "EMP1003",
    status: "Active",
    photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300",
    createdAt: "2025-03-12"
  },
  {
    id: "CUST-104",
    name: "Kavitha Deshmukh",
    mobile: "+91 94567 89012",
    alternateMobile: "+91 94567 89000",
    address: "House 12, Market Yard, Zone 2",
    aadhaar: "1234 5678 9012",
    pan: "PQRST3456Q",
    occupation: "Organic Grocer",
    monthlyIncome: 50000,
    guarantor: "Anil Deshmukh",
    guarantorMobile: "+91 94567 66666",
    assignedDivision: "DIV2",
    assignedEmployeeId: "EMP1003",
    status: "Active",
    photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300",
    createdAt: "2025-04-01"
  },
  {
    id: "CUST-105",
    name: "Karthik Nair",
    mobile: "+91 95678 90123",
    alternateMobile: "+91 95678 90100",
    address: "No 77, Coconut Grove, Division 1",
    aadhaar: "9876 5432 1098",
    pan: "UVWXYZ7890R",
    occupation: "Mobile Repair Shop",
    monthlyIncome: 28000,
    guarantor: "Vijayan Nair",
    guarantorMobile: "+91 95678 55555",
    assignedDivision: "DIV1",
    assignedEmployeeId: "EMP1002",
    status: "Active",
    photo: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300",
    createdAt: "2025-05-18"
  }
];

export const INITIAL_LOANS = [
  {
    id: "LN-2025-001",
    loanNumber: "SRF-LN-1001",
    customerId: "CUST-101",
    customerName: "Suresh Reddy",
    division: "DIV1",
    loanType: "Business Expansion Loan",
    principalAmount: 100000,
    interestRate: 12, // %
    totalPayable: 112000,
    paidAmount: 65000,
    remainingBalance: 47000,
    loanDate: "2025-01-15",
    endDate: "2025-11-15",
    collectionType: "Daily", // Daily, Weekly, Monthly
    installmentAmount: 500,
    status: "Active" // Active, Closed, Overdue
  },
  {
    id: "LN-2025-002",
    loanNumber: "SRF-LN-1002",
    customerId: "CUST-102",
    customerName: "Anitha Sundaram",
    division: "DIV1",
    loanType: "Working Capital Loan",
    principalAmount: 200000,
    interestRate: 14,
    totalPayable: 228000,
    paidAmount: 180000,
    remainingBalance: 48000,
    loanDate: "2025-02-10",
    endDate: "2025-12-10",
    collectionType: "Weekly",
    installmentAmount: 5000,
    status: "Active"
  },
  {
    id: "LN-2025-003",
    loanNumber: "SRF-LN-1003",
    customerId: "CUST-103",
    customerName: "Manoj Singh",
    division: "DIV2",
    loanType: "Vehicle Loan",
    principalAmount: 150000,
    interestRate: 12,
    totalPayable: 168000,
    paidAmount: 168000,
    remainingBalance: 0,
    loanDate: "2025-03-15",
    endDate: "2025-09-15",
    collectionType: "Monthly",
    installmentAmount: 28000,
    status: "Closed"
  },
  {
    id: "LN-2025-004",
    loanNumber: "SRF-LN-1004",
    customerId: "CUST-104",
    customerName: "Kavitha Deshmukh",
    division: "DIV2",
    loanType: "Micro Finance Loan",
    principalAmount: 80000,
    interestRate: 10,
    totalPayable: 88000,
    paidAmount: 22000,
    remainingBalance: 66000,
    loanDate: "2025-04-05",
    endDate: "2026-02-05",
    collectionType: "Daily",
    installmentAmount: 400,
    status: "Overdue"
  },
  {
    id: "LN-2025-005",
    loanNumber: "SRF-LN-1005",
    customerId: "CUST-105",
    customerName: "Karthik Nair",
    division: "DIV1",
    loanType: "Equipment Loan",
    principalAmount: 50000,
    interestRate: 12,
    totalPayable: 56000,
    paidAmount: 24000,
    remainingBalance: 32000,
    loanDate: "2025-05-20",
    endDate: "2026-03-20",
    collectionType: "Daily",
    installmentAmount: 300,
    status: "Active"
  }
];

export const INITIAL_COLLECTIONS = [
  {
    id: "COL-9001",
    receiptNumber: "SRF-REC-2026-0001",
    loanId: "LN-2025-001",
    loanNumber: "SRF-LN-1001",
    customerId: "CUST-101",
    customerName: "Suresh Reddy",
    division: "DIV1",
    employeeId: "EMP1002",
    employeeName: "Rajesh Kumar",
    amount: 500,
    collectionDate: "2026-08-01",
    paymentMethod: "Cash",
    remarks: "Daily installment collected on time",
    proofUrl: null,
    createdAt: "2026-08-01 10:15:00"
  },
  {
    id: "COL-9002",
    receiptNumber: "SRF-REC-2026-0002",
    loanId: "LN-2025-002",
    loanNumber: "SRF-LN-1002",
    customerId: "CUST-102",
    customerName: "Anitha Sundaram",
    division: "DIV1",
    employeeId: "EMP1002",
    employeeName: "Rajesh Kumar",
    amount: 5000,
    collectionDate: "2026-08-01",
    paymentMethod: "UPI (GPay)",
    remarks: "Weekly installment paid via UPI",
    proofUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=300",
    createdAt: "2026-08-01 11:30:00"
  },
  {
    id: "COL-9003",
    receiptNumber: "SRF-REC-2026-0003",
    loanId: "LN-2025-004",
    loanNumber: "SRF-LN-1004",
    customerId: "CUST-104",
    customerName: "Kavitha Deshmukh",
    division: "DIV2",
    employeeId: "EMP1003",
    employeeName: "Priya Patel",
    amount: 400,
    collectionDate: "2026-08-01",
    paymentMethod: "Cash",
    remarks: "Part payment",
    proofUrl: null,
    createdAt: "2026-08-01 14:45:00"
  },
  {
    id: "COL-9004",
    receiptNumber: "SRF-REC-2026-0004",
    loanId: "LN-2025-005",
    loanNumber: "SRF-LN-1005",
    customerId: "CUST-105",
    customerName: "Karthik Nair",
    division: "DIV1",
    employeeId: "EMP1002",
    employeeName: "Rajesh Kumar",
    amount: 300,
    collectionDate: "2026-07-31",
    paymentMethod: "Cash",
    remarks: "Yesterday installment",
    proofUrl: null,
    createdAt: "2026-07-31 16:20:00"
  }
];

export const INITIAL_DOCUMENTS = [
  {
    id: "DOC-101",
    customerId: "CUST-101",
    customerName: "Suresh Reddy",
    docType: "Aadhaar Card",
    fileName: "aadhaar_suresh_reddy.pdf",
    uploadedDate: "2025-01-15",
    status: "Verified",
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400"
  },
  {
    id: "DOC-102",
    customerId: "CUST-101",
    customerName: "Suresh Reddy",
    docType: "PAN Card",
    fileName: "pan_suresh_reddy.jpg",
    uploadedDate: "2025-01-15",
    status: "Verified",
    url: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400"
  },
  {
    id: "DOC-103",
    customerId: "CUST-102",
    customerName: "Anitha Sundaram",
    docType: "Loan Agreement",
    fileName: "agreement_anitha_sundaram.pdf",
    uploadedDate: "2025-02-10",
    status: "Verified",
    url: "https://images.unsplash.com/photo-1450133064473-71024230f91b?w=400"
  },
  {
    id: "DOC-104",
    customerId: "CUST-103",
    customerName: "Manoj Singh",
    docType: "Guarantor ID & Signature",
    fileName: "guarantor_manoj_singh.pdf",
    uploadedDate: "2025-03-15",
    status: "Verified",
    url: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400"
  }
];

export const INITIAL_CHANGE_REQUESTS = [
  {
    id: "CR-1001",
    customerId: "CUST-101",
    customerName: "Suresh Reddy",
    requestedBy: "EMP1002",
    requestedByName: "Rajesh Kumar",
    changes: {
      mobile: "+91 91234 99887",
      address: "Door 4-15, Green Park Colony, Zone 1"
    },
    fieldToChange: "mobile, address",
    oldValue: "+91 91234 56789",
    newValue: "+91 91234 99887",
    reason: "Customer changed phone number and moved to adjacent street",
    status: "pending",
    createdAt: "2026-08-22"
  },
  {
    id: "CR-1002",
    customerId: "CUST-104",
    customerName: "Kavitha Deshmukh",
    requestedBy: "EMP1003",
    requestedByName: "Priya Patel",
    changes: {
      alternateMobile: "+91 94567 88990"
    },
    fieldToChange: "alternateMobile",
    oldValue: "+91 94567 89000",
    newValue: "+91 94567 88990",
    reason: "Requested addition of new alternate contact number",
    status: "approved",
    createdAt: "2026-08-20"
  }
];

