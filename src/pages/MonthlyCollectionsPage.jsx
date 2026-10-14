import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDate } from "../utils/formatters";
import {
  Search,
  Calendar,
  SlidersHorizontal,
  FileSpreadsheet,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Building,
  Layers,
  Receipt,
  Users,
  Wallet,
  X,
  LayoutGrid,
  List,
  Phone,
  Printer,
  CheckSquare,
  Square,
  Check,
  Filter,
  Eye,
  Info
} from "lucide-react";
import { exportMonthlyCollectionsToExcel } from "../utils/excelUtils";

const MonthlyCollectionsPage = () => {
  const navigate = useNavigate();
  const { collections, customers, loans, isLoading } = useFinance();
  const { isAdmin, activeDivisionFilter, setActiveDivisionFilter, userDivision } = useAuth();

  // Current Month State in 'YYYY-MM' format
  const currentMonthStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
  }, []);

  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [searchQuery, setSearchQuery] = useState("");
  // View mode: "checklist" (Default - 30-Day Monthly Checklist Matrix), "cards" (Cards), "transactions" (All Logs)
  const [viewMode, setViewMode] = useState("checklist");
  // Filter for checklist: "all" (All route customers in division) vs "active" (Only customers with active loans or monthly collections)
  const [checklistFilter, setChecklistFilter] = useState("all");
  // Cell display format: "both" (Checkbox + Amount), "amount" (Amount only), "checkbox" (Checklist box only)
  const [cellDisplayMode, setCellDisplayMode] = useState("both");
  // Expanded customer cards in card view
  const [expandedCustomerIds, setExpandedCustomerIds] = useState(new Set());
  // Export modal state
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportDivisionChoice, setExportDivisionChoice] = useState("ALL");
  // Modal for clicking on a day's payment cell
  const [activeCellModal, setActiveCellModal] = useState(null);

  // Parse Year and Month from selectedMonth
  const [selectedYear, selectedMonthNum] = useMemo(() => {
    const [y, m] = (selectedMonth || "").split("-").map(Number);
    const now = new Date();
    return [y || now.getFullYear(), m || now.getMonth() + 1];
  }, [selectedMonth]);

  // Days in selected month (e.g., 28, 29, 30, or 31)
  const daysInMonth = useMemo(() => {
    return new Date(selectedYear, selectedMonthNum, 0).getDate();
  }, [selectedYear, selectedMonthNum]);

  // List of days: [1, 2, ..., daysInMonth]
  const daysList = useMemo(() => {
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  }, [daysInMonth]);

  // Check if current view month is the actual real-time current month
  const { isCurrentMonth, todayDayNum } = useMemo(() => {
    const now = new Date();
    const isCur = selectedYear === now.getFullYear() && selectedMonthNum === (now.getMonth() + 1);
    return { isCurrentMonth: isCur, todayDayNum: now.getDate() };
  }, [selectedYear, selectedMonthNum]);

  // Month Navigation helpers
  const handlePrevMonth = () => {
    const [year, month] = selectedMonth.split("-").map(Number);
    const date = new Date(year, month - 2, 1);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    setSelectedMonth(`${y}-${m}`);
  };

  const handleNextMonth = () => {
    const [year, month] = selectedMonth.split("-").map(Number);
    const date = new Date(year, month, 1);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    setSelectedMonth(`${y}-${m}`);
  };

  const formatMonthLabel = (monthStr) => {
    if (!monthStr) return "";
    const [y, m] = monthStr.split("-").map(Number);
    const date = new Date(y, m - 1, 1);
    return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  };

  // Day of week short label (M, T, W, T, F, S, S)
  const getWeekdayLetter = (dayNum) => {
    const d = new Date(selectedYear, selectedMonthNum - 1, dayNum);
    const days = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    return days[d.getDay()];
  };

  // Compact currency formatter for grid cells (e.g. 500, 1.5k, 25k)
  const formatCompactNum = (val) => {
    if (!val || val === 0) return "";
    if (val >= 100000) {
      return `${(val / 100000).toFixed(1).replace(/\.0$/, "")}L`;
    }
    if (val >= 10000) {
      return `${(val / 1000).toFixed(1).replace(/\.0$/, "")}k`;
    }
    return Number(val).toLocaleString("en-IN");
  };

  // Division filter target
  const targetDivision = isAdmin ? activeDivisionFilter : userDivision;

  // 1. Filter all collections for the selected month and division
  const monthCollections = useMemo(() => {
    return (collections || []).filter((col) => {
      const colDate = String(col.collectionDate || col.collection_date || "");
      if (!colDate.startsWith(selectedMonth)) {
        return false;
      }
      if (targetDivision !== "ALL" && col.division !== targetDivision) {
        return false;
      }
      return true;
    });
  }, [collections, selectedMonth, targetDivision]);

  // 2. Customer Map for fast lookup
  const customerLookup = useMemo(() => {
    const map = new Map();
    (customers || []).forEach((c) => {
      if (c.customerId) map.set(String(c.customerId).trim().toUpperCase(), c);
      if (c.customer_id) map.set(String(c.customer_id).trim().toUpperCase(), c);
      if (c.id) map.set(String(c.id).trim().toUpperCase(), c);
      if (c.rawId) map.set(String(c.rawId), c);
    });
    return map;
  }, [customers]);

  // 3. Helper to calculate customer loan stats (Total Loan and Balance)
  const getCustomerLoanStats = (cust) => {
    if (!cust) return { totalLoan: 0, balanceLoan: 0, hasActiveLoan: false };
    const rawId = cust.rawId || cust.id;
    const custId = (cust.customerId || cust.id || "").toString().trim().toUpperCase();

    const custLoans = (loans || []).filter((l) => {
      const lCustRaw = l.customerId ? String(l.customerId).trim() : "";
      const lCustCode = l.customerCode ? String(l.customerCode).trim().toUpperCase() : "";
      return (
        lCustRaw === String(rawId) ||
        lCustRaw.toUpperCase() === custId ||
        lCustCode === custId ||
        (rawId && lCustCode === String(rawId).toUpperCase())
      );
    });

    const activeLoans = custLoans.filter((l) => l.status === "Active" || l.status === "Overdue");
    const targetLoans = activeLoans.length > 0 ? activeLoans : custLoans;

    const totalLoan = targetLoans.reduce((sum, l) => {
      const val = l.totalPayable ?? l.total_payable ?? l.principalAmount ?? l.amount ?? 0;
      return sum + Number(val || 0);
    }, 0);

    const balanceLoan = targetLoans.reduce((sum, l) => {
      const val = l.remainingBalance ?? l.remaining_balance ?? l.balance ?? 0;
      return sum + Number(val || 0);
    }, 0);

    return {
      totalLoan,
      balanceLoan,
      hasActiveLoan: activeLoans.length > 0,
      activeLoanCount: activeLoans.length
    };
  };

  // 4. Build 30-Day Checklist Matrix Rows
  // Columns: [Customer ID, Customer Name, Total Loan Amount, Balance Loan Amount, Day 1..30, This Month Total]
  const checklistMatrixRows = useMemo(() => {
    const rowsMap = new Map();

    // A. Add all customers in target division
    (customers || []).forEach((c) => {
      const cDiv = c.assignedDivision || c.division || (c.divisionId ? `DIV${c.divisionId}` : "DIV1");
      if (targetDivision !== "ALL" && cDiv !== targetDivision) {
        return;
      }

      const custCode = c.customerId || c.id || `CUS-${c.rawId}`;
      const custKey = custCode.toString().trim().toUpperCase();
      const loanStats = getCustomerLoanStats(c);

      rowsMap.set(custKey, {
        rawCust: c,
        customerId: custCode,
        customerName: c.name || "Customer",
        phone: c.phone || c.mobile || "",
        division: cDiv,
        totalLoanAmount: loanStats.totalLoan,
        balanceLoanAmount: loanStats.balanceLoan,
        hasActiveLoan: loanStats.hasActiveLoan,
        dayCollections: {}, // { [day]: { amount, count, payments: [] } }
        thisMonthTotal: 0,
        paymentsCount: 0,
        lastPaymentDate: ""
      });
    });

    // B. Map collections to the days of the month (and ensure any customer who paid is included)
    monthCollections.forEach((col) => {
      const custCode = col.customerCode || col.customerId || col.customerName || "UNKNOWN";
      const custKey = custCode.toString().trim().toUpperCase();

      let row = rowsMap.get(custKey);
      if (!row) {
        const foundCust = customerLookup.get(custKey) || customerLookup.get(String(col.customerId)) || {};
        const loanStats = getCustomerLoanStats(foundCust);

        row = {
          rawCust: foundCust,
          customerId: col.customerCode || col.customerId || foundCust.customerId || foundCust.id || "N/A",
          customerName: col.customerName || foundCust.name || "Unknown Customer",
          phone: foundCust.phone || foundCust.mobile || "",
          division: col.division || foundCust.division || "DIV1",
          totalLoanAmount: loanStats.totalLoan,
          balanceLoanAmount: loanStats.balanceLoan,
          hasActiveLoan: loanStats.hasActiveLoan,
          dayCollections: {},
          thisMonthTotal: 0,
          paymentsCount: 0,
          lastPaymentDate: ""
        };
        rowsMap.set(custKey, row);
      }

      const colDate = String(col.collectionDate || col.collection_date || "");
      const day = Number(colDate.split("-")[2]?.substring(0, 2) || 0);
      const amt = Number(col.amount || 0);

      if (day >= 1 && day <= daysInMonth) {
        if (!row.dayCollections[day]) {
          row.dayCollections[day] = { amount: 0, count: 0, payments: [] };
        }
        row.dayCollections[day].amount += amt;
        row.dayCollections[day].count += 1;
        row.dayCollections[day].payments.push(col);
      }

      row.thisMonthTotal += amt;
      row.paymentsCount += 1;
      if (!row.lastPaymentDate || colDate > row.lastPaymentDate) {
        row.lastPaymentDate = colDate;
      }
    });

    const rowsArray = Array.from(rowsMap.values());

    // Sort: Customer ID in ascending order (natural alphanumeric)
    return rowsArray.sort((a, b) => {
      const idA = String(a.customerId || "").trim();
      const idB = String(b.customerId || "").trim();
      return idA.localeCompare(idB, undefined, { numeric: true, sensitivity: "base" });
    });
  }, [customers, monthCollections, loans, targetDivision, daysInMonth, customerLookup]);

  // 5. Filter checklist matrix rows by search query and active/all toggle
  const filteredChecklistRows = useMemo(() => {
    let result = checklistMatrixRows;

    // Filter by Active vs All
    if (checklistFilter === "active") {
      result = result.filter((r) => r.hasActiveLoan || r.thisMonthTotal > 0 || r.balanceLoanAmount > 0);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((r) => {
        const matchName = r.customerName?.toLowerCase().includes(q);
        const matchId = r.customerId?.toString().toLowerCase().includes(q);
        const matchPhone = r.phone?.toLowerCase().includes(q);
        return matchName || matchId || matchPhone;
      });
    }

    return result;
  }, [checklistMatrixRows, checklistFilter, searchQuery]);

  // 6. Summary Totals for Checklist Footer Row
  const checklistTotals = useMemo(() => {
    let totalLoanSum = 0;
    let balanceLoanSum = 0;
    let grandMonthTotal = 0;
    const dayTotals = {};

    daysList.forEach((d) => {
      dayTotals[d] = 0;
    });

    filteredChecklistRows.forEach((r) => {
      totalLoanSum += Number(r.totalLoanAmount || 0);
      balanceLoanSum += Number(r.balanceLoanAmount || 0);
      grandMonthTotal += Number(r.thisMonthTotal || 0);

      daysList.forEach((d) => {
        if (r.dayCollections[d]) {
          dayTotals[d] += Number(r.dayCollections[d].amount || 0);
        }
      });
    });

    return { totalLoanSum, balanceLoanSum, grandMonthTotal, dayTotals };
  }, [filteredChecklistRows, daysList]);

  // 7. Group collections for Card Boxes View
  const customerMonthlySummary = useMemo(() => {
    const groupMap = new Map();

    monthCollections.forEach((col) => {
      const custKey = col.customerCode || col.customerId || col.customerName || "UNKNOWN";
      if (!groupMap.has(custKey)) {
        const custInfo = customerLookup.get(custKey.toString().trim().toUpperCase()) || {};
        const loanStats = getCustomerLoanStats(custInfo);

        groupMap.set(custKey, {
          customerId: col.customerCode || col.customerId || "N/A",
          customerName: col.customerName || custInfo.name || "Unknown Customer",
          phone: custInfo.phone || custInfo.mobile || "",
          division: col.division || custInfo.division || "DIV1",
          totalLoanAmount: loanStats.totalLoan,
          balanceLoanAmount: loanStats.balanceLoan,
          totalAmount: 0,
          count: 0,
          payments: [],
          paymentModes: new Set(),
          lastPaymentDate: col.collectionDate || ""
        });
      }

      const item = groupMap.get(custKey);
      item.totalAmount += Number(col.amount || 0);
      item.count += 1;
      item.payments.push(col);
      if (col.paymentMethod) item.paymentModes.add(col.paymentMethod);
      if (!item.lastPaymentDate || col.collectionDate > item.lastPaymentDate) {
        item.lastPaymentDate = col.collectionDate;
      }
    });

    return Array.from(groupMap.values()).map((item) => ({
      ...item,
      paymentModes: Array.from(item.paymentModes).join(", "),
      payments: item.payments.sort((a, b) => (b.collectionDate || "").localeCompare(a.collectionDate || ""))
    })).sort((a, b) => b.totalAmount - a.totalAmount);
  }, [monthCollections, customerLookup]);

  // Filtered customer summaries for cards
  const filteredCustomerSummary = useMemo(() => {
    if (!searchQuery.trim()) return customerMonthlySummary;
    const q = searchQuery.toLowerCase();
    return customerMonthlySummary.filter((item) => {
      const matchName = item.customerName?.toLowerCase().includes(q);
      const matchId = item.customerId?.toString().toLowerCase().includes(q);
      const matchPhone = item.phone?.toLowerCase().includes(q);
      return matchName || matchId || matchPhone;
    });
  }, [customerMonthlySummary, searchQuery]);

  // 8. Filter raw transactions for Flat Log View
  const filteredTransactions = useMemo(() => {
    if (!searchQuery.trim()) return monthCollections;
    const q = searchQuery.toLowerCase();
    return monthCollections.filter((col) => {
      const matchCustName = col.customerName?.toLowerCase().includes(q);
      const matchCustId = (col.customerCode || col.customerId)?.toString().toLowerCase().includes(q);
      const matchEmpName = col.employeeName?.toLowerCase().includes(q);
      const matchEmpId = col.employeeId?.toString().toLowerCase().includes(q);
      return matchCustName || matchCustId || matchEmpName || matchEmpId;
    });
  }, [monthCollections, searchQuery]);

  // Key KPI totals
  const totalMonthAmount = useMemo(() => {
    return monthCollections.reduce((sum, col) => sum + Number(col.amount || 0), 0);
  }, [monthCollections]);

  const div1Total = useMemo(() => {
    return monthCollections
      .filter((c) => c.division === "DIV1")
      .reduce((sum, col) => sum + Number(col.amount || 0), 0);
  }, [monthCollections]);

  const div2Total = useMemo(() => {
    return monthCollections
      .filter((c) => c.division === "DIV2")
      .reduce((sum, col) => sum + Number(col.amount || 0), 0);
  }, [monthCollections]);

  // Expand / collapse all cards
  const handleToggleExpandAll = () => {
    if (expandedCustomerIds.size === filteredCustomerSummary.length) {
      setExpandedCustomerIds(new Set());
    } else {
      const allIds = new Set(filteredCustomerSummary.map((c) => c.customerId));
      setExpandedCustomerIds(allIds);
    }
  };

  const handleToggleRow = (custKey) => {
    setExpandedCustomerIds((prev) => {
      const next = new Set(prev);
      if (next.has(custKey)) {
        next.delete(custKey);
      } else {
        next.add(custKey);
      }
      return next;
    });
  };

  // Export Excel handler
  const handleConfirmExport = () => {
    const exportDataset = (collections || []).filter((col) => {
      const cDate = String(col.collectionDate || col.collection_date || "");
      if (!cDate.startsWith(selectedMonth)) return false;
      if (exportDivisionChoice !== "ALL" && col.division !== exportDivisionChoice) return false;
      return true;
    });

    const divisionLabel =
      exportDivisionChoice === "DIV1"
        ? "Division_1"
        : exportDivisionChoice === "DIV2"
        ? "Division_2"
        : "Both_Divisions";

    exportMonthlyCollectionsToExcel(
      customerMonthlySummary,
      exportDataset,
      selectedMonth,
      divisionLabel,
      checklistMatrixRows,
      daysList
    );
    setIsExportModalOpen(false);
  };

  // Print Register Handler
  const handlePrintSheet = () => {
    window.print();
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-slate-50/50 min-h-screen text-gray-900 pb-24 md:pb-12 print:p-0 print:m-0 print:bg-white print:max-w-none">
      
      {/* PRINT-ONLY HEADER (VISIBLE ON PAPER PRINT / PDF) */}
      <div className="hidden print:block mb-4 border-b-2 border-black pb-3">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-black uppercase tracking-wider text-black">
              SR FINANCE
            </h1>
            <h2 className="text-sm font-bold text-gray-800 mt-0.5">
              Monthly Collection Checklist & Daily Register
            </h2>
            <p className="text-[11px] text-gray-600 mt-0.5">
              Customer ID • Customer Name • Total Loan • Balance Loan • Daily Installments (Days 1 to {daysInMonth})
            </p>
          </div>
          <div className="text-right text-xs space-y-0.5 font-medium">
            <p><strong>Month:</strong> {formatMonthLabel(selectedMonth)}</p>
            <p><strong>Division:</strong> {targetDivision === "ALL" ? "All Divisions" : targetDivision}</p>
            <p><strong>Customers:</strong> {filteredChecklistRows.length}</p>
            <p><strong>Printed On:</strong> {new Date().toLocaleDateString("en-IN")}</p>
          </div>
        </div>
      </div>

      {/* 1. TOP HEADER (SCREEN ONLY) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs print:hidden">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight">
              Monthly Collections
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wide">
              Daily Ledger
            </span>
          </div>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            Customer-wise 30-day checklist register, loan balance tracking, and installment log.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {/* Print Sheet Button */}
          <button
            onClick={handlePrintSheet}
            className="px-3.5 py-2 rounded-xl bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 text-xs font-extrabold shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            title="Print Monthly Collection Checklist Sheet"
          >
            <Printer className="w-4 h-4 text-gray-700" />
            <span>PRINT SHEET</span>
          </button>

          {/* Export Excel Button */}
          {isAdmin && (
            <button
              onClick={() => {
                setExportDivisionChoice(activeDivisionFilter !== "ALL" ? activeDivisionFilter : "ALL");
                setIsExportModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              title="Export monthly collections to Excel"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>EXPORT EXCEL</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. MONTH FILTER BAR (SCREEN ONLY) */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        {/* Month Selector with Steppers */}
        <div className="flex items-center gap-2 flex-wrap">
          <Calendar className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-extrabold text-gray-700 uppercase tracking-wider">
            Selected Month:
          </span>

          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl border border-gray-200">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg hover:bg-white text-gray-700 transition-all cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-blue-900 px-2 py-0.5 focus:outline-none cursor-pointer"
            />

            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-white text-gray-700 transition-all cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-3 py-1 rounded-lg border border-blue-200">
            {formatMonthLabel(selectedMonth)} ({daysInMonth} Days)
          </span>
        </div>

        {/* Quick Month Jump Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setSelectedMonth(currentMonthStr)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              selectedMonth === currentMonthStr
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            This Month
          </button>

          <button
            onClick={() => {
              const now = new Date();
              const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
              const y = prev.getFullYear();
              const m = String(prev.getMonth() + 1).padStart(2, "0");
              setSelectedMonth(`${y}-${m}`);
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all cursor-pointer"
          >
            Last Month
          </button>
        </div>
      </div>

      {/* 3. MONTHLY KPI SUMMARY CARD (SCREEN ONLY) */}
      <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-blue-950 text-white p-5 sm:p-6 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <span className="text-[11px] font-extrabold tracking-widest text-blue-200 uppercase">
            TOTAL MONTH COLLECTION ({formatMonthLabel(selectedMonth)})
          </span>
          <h2 className="text-3xl font-black text-emerald-400 mt-1">
            {formatCurrency(totalMonthAmount)}
          </h2>
          <div className="flex items-center gap-4 mt-2 text-xs text-blue-200 font-semibold flex-wrap">
            <span>DIV 1: <strong className="text-white">{formatCurrency(div1Total)}</strong></span>
            <span>•</span>
            <span>DIV 2: <strong className="text-white">{formatCurrency(div2Total)}</strong></span>
            <span>•</span>
            <span>Customers Active: <strong className="text-white">{checklistMatrixRows.length}</strong></span>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-blue-200 self-start sm:self-center">
          <Wallet className="w-6 h-6" />
        </div>
      </div>

      {/* 4. SEARCH, DIVISION FILTER & VIEW MODE BAR (SCREEN ONLY) */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 print:hidden">
        {/* Search */}
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer name, ID, or phone..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500"
          />
          <Search className="w-4 h-4 text-blue-600 absolute left-3 top-2.5" />
        </div>

        {/* Division Filter (Admin) */}
        {isAdmin && (
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-gray-700">Division:</span>
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              <button
                onClick={() => setActiveDivisionFilter("ALL")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  activeDivisionFilter === "ALL"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveDivisionFilter("DIV1")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  activeDivisionFilter === "DIV1"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Div 1
              </button>
              <button
                onClick={() => setActiveDivisionFilter("DIV2")}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  activeDivisionFilter === "DIV2"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Div 2
              </button>
            </div>
          </div>
        )}

        {/* View Mode Toggle: 30-Day Checklist Sheet vs Card Boxes vs All Logs */}
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl border border-gray-200">
          <button
            onClick={() => setViewMode("checklist")}
            className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === "checklist"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
            title="30-Day Monthly Checklist Register"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Monthly Checklist</span>
          </button>

          <button
            onClick={() => setViewMode("cards")}
            className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === "cards"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
            title="Card Boxes View"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Boxes</span>
          </button>

          <button
            onClick={() => setViewMode("transactions")}
            className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
              viewMode === "transactions"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-gray-600 hover:text-gray-900"
            }`}
            title="Chronological Transactions"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>All Logs</span>
          </button>
        </div>
      </div>

      {/* 5. MAIN CONTENT AREA */}
      <div className="bg-gray-100 rounded-3xl border border-gray-200 shadow-xs overflow-hidden p-2 sm:p-3 print:p-0 print:border-none print:bg-white print:shadow-none">
        
        {/* ========================================================================= */}
        {/* VIEW MODE 1: 30-DAY MONTHLY CHECKLIST MATRIX (USER REQUESTED TEMPLATE)    */}
        {/* Columns: [Cust ID, Cust Name, Total Loan, Balance Loan, Days 1..30, Month Total] */}
        {/* ========================================================================= */}
        {viewMode === "checklist" && (
          <div className="space-y-3">
            {/* Checklist Header Toolbar (Screen only) */}
            <div className="px-4 py-3 bg-white rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs print:hidden">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-extrabold text-gray-900 text-sm">
                  Monthly Collection Checklist ({filteredChecklistRows.length} Customers)
                </span>
                <span className="text-[11px] font-bold text-gray-500">
                  • {formatMonthLabel(selectedMonth)}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {/* Active vs All Route Accounts Toggle */}
                <div className="flex items-center bg-gray-100 p-0.5 rounded-xl border border-gray-200">
                  <button
                    onClick={() => setChecklistFilter("all")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                      checklistFilter === "all"
                        ? "bg-white text-blue-700 shadow-xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    All Customers ({checklistMatrixRows.length})
                  </button>
                  <button
                    onClick={() => setChecklistFilter("active")}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                      checklistFilter === "active"
                        ? "bg-white text-blue-700 shadow-xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Active Loans / Paid
                  </button>
                </div>

                {/* Cell Display Mode Toggle */}
                <div className="flex items-center bg-gray-100 p-0.5 rounded-xl border border-gray-200">
                  <button
                    onClick={() => setCellDisplayMode("both")}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      cellDisplayMode === "both"
                        ? "bg-white text-blue-700 shadow-xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Show checkmark and amount"
                  >
                    ✓ & ₹
                  </button>
                  <button
                    onClick={() => setCellDisplayMode("amount")}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      cellDisplayMode === "amount"
                        ? "bg-white text-blue-700 shadow-xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Show amount only"
                  >
                    Amount
                  </button>
                  <button
                    onClick={() => setCellDisplayMode("checkbox")}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      cellDisplayMode === "checkbox"
                        ? "bg-white text-blue-700 shadow-xs"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                    title="Show checkboxes only (printable template style)"
                  >
                    ☐ Box
                  </button>
                </div>
              </div>
            </div>

            {/* CHECKLIST MATRIX TABLE CONTAINER */}
            <div className="overflow-x-auto bg-white rounded-2xl border border-gray-300 shadow-xs print:rounded-none print:border-black print:shadow-none">
              <table className="w-full text-left text-xs border-collapse border border-gray-300 print:border-black">
                {/* TABLE HEADER */}
                <thead className="bg-slate-100/95 sticky top-0 z-20 text-[10px] uppercase font-black text-gray-800 border-b-2 border-gray-300 print:bg-gray-100 print:border-black">
                  <tr>
                    {/* 1st Column: Customer ID (Sticky left) */}
                    <th className="p-2 text-center min-w-[95px] max-w-[110px] border border-gray-300 bg-slate-100 sticky left-0 z-30 font-extrabold text-blue-900 tracking-wider print:border-black">
                      CUSTOMER ID
                    </th>

                    {/* 2nd Column: Customer Name (Sticky left) */}
                    <th className="p-2 text-left min-w-[150px] max-w-[200px] border border-gray-300 bg-slate-100 sticky left-[95px] z-30 font-extrabold text-gray-900 tracking-wider shadow-xs print:border-black print:shadow-none">
                      CUSTOMER NAME
                    </th>

                    {/* 3rd Column: Customer Total Loan Amount */}
                    <th className="p-2 text-right min-w-[115px] border border-gray-300 font-extrabold text-gray-800 print:border-black">
                      TOTAL LOAN
                    </th>

                    {/* 4th Column: Customer Balance Loan Amount */}
                    <th className="p-2 text-right min-w-[115px] border border-gray-300 font-extrabold text-rose-700 print:border-black">
                      BALANCE LOAN
                    </th>

                    {/* Columns 5 to 34/35: Days 1 to 30 (or 31) */}
                    {daysList.map((dayNum) => {
                      const isToday = isCurrentMonth && dayNum === todayDayNum;
                      const weekday = getWeekdayLetter(dayNum);
                      return (
                        <th
                          key={dayNum}
                          className={`p-1 text-center w-11 min-w-[44px] border border-gray-300 transition-all ${
                            isToday
                              ? "bg-blue-600 text-white font-black ring-1 ring-blue-700"
                              : "bg-slate-50 text-gray-700 hover:bg-slate-100"
                          } print:border-black print:bg-white print:text-black`}
                          title={`Day ${dayNum} (${weekday})`}
                        >
                          <div className="flex flex-col items-center justify-center leading-tight">
                            <span className="text-[11px] font-black">{dayNum}</span>
                            <span className={`text-[9px] font-semibold opacity-75 ${isToday ? "text-blue-100" : "text-gray-400"} print:text-gray-700`}>
                              {weekday}
                            </span>
                          </div>
                        </th>
                      );
                    })}

                    {/* Last Column: This Month Total Amount */}
                    <th className="p-2 text-right min-w-[125px] border border-gray-300 font-black text-emerald-800 bg-emerald-50/70 print:border-black print:bg-white print:text-black">
                      THIS MONTH TOTAL
                    </th>
                  </tr>
                </thead>

                {/* TABLE BODY */}
                <tbody className="divide-y divide-gray-200 font-medium">
                  {filteredChecklistRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4 + daysList.length}
                        className="p-12 text-center text-gray-500 font-semibold"
                      >
                        No customer collection records found for {formatMonthLabel(selectedMonth)}.
                      </td>
                    </tr>
                  ) : (
                    filteredChecklistRows.map((row, idx) => {
                      const hasLoan = row.totalLoanAmount > 0;
                      return (
                        <tr
                          key={row.customerId || idx}
                          className="hover:bg-blue-50/30 transition-all group print:hover:bg-transparent"
                        >
                          {/* 1st Column: Customer ID */}
                          <td className="p-2 text-center font-mono text-xs font-black text-blue-700 border border-gray-300 bg-white group-hover:bg-blue-50/40 sticky left-0 z-10 truncate print:border-black print:text-black">
                            {row.customerId}
                          </td>

                          {/* 2nd Column: Customer Name */}
                          <td className="p-2 text-left border border-gray-300 bg-white group-hover:bg-blue-50/40 sticky left-[95px] z-10 shadow-xs print:border-black print:shadow-none">
                            <div className="font-extrabold text-gray-950 text-xs truncate max-w-[180px]">
                              {row.customerName}
                            </div>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              {row.phone && (
                                <span className="text-[10px] text-gray-500 font-mono">
                                  {row.phone}
                                </span>
                              )}
                              <span className="text-[9px] font-extrabold text-blue-600 bg-blue-50 px-1 rounded border border-blue-200">
                                {row.division}
                              </span>
                            </div>
                          </td>

                          {/* 3rd Column: Customer Total Loan Amount */}
                          <td className="p-2 text-right border border-gray-300 font-extrabold text-gray-900 whitespace-nowrap print:border-black">
                            {hasLoan ? (
                              formatCurrency(row.totalLoanAmount)
                            ) : (
                              <span className="text-gray-300 font-normal">-</span>
                            )}
                          </td>

                          {/* 4th Column: Customer Balance Loan Amount */}
                          <td className="p-2 text-right border border-gray-300 whitespace-nowrap print:border-black">
                            {hasLoan ? (
                              <span
                                className={`font-black ${
                                  row.balanceLoanAmount > 0
                                    ? "text-rose-600 font-bold"
                                    : "text-emerald-700 font-bold"
                                }`}
                              >
                                {formatCurrency(row.balanceLoanAmount)}
                              </span>
                            ) : (
                              <span className="text-gray-300 font-normal">-</span>
                            )}
                          </td>

                          {/* Day Columns 1 to 30 (or 31) */}
                          {daysList.map((dayNum) => {
                            const dayData = row.dayCollections[dayNum];
                            const isPaid = dayData && dayData.amount > 0;
                            const isToday = isCurrentMonth && dayNum === todayDayNum;
                            const isFuture = isCurrentMonth && dayNum > todayDayNum;

                            return (
                              <td
                                key={dayNum}
                                onClick={() => {
                                  if (isPaid) {
                                    setActiveCellModal({
                                      customerName: row.customerName,
                                      customerId: row.customerId,
                                      day: dayNum,
                                      dateStr: `${selectedMonth}-${String(dayNum).padStart(2, "0")}`,
                                      totalAmount: dayData.amount,
                                      payments: dayData.payments
                                    });
                                  }
                                }}
                                className={`p-0.5 text-center border border-gray-300 transition-all select-none ${
                                  isPaid
                                    ? "bg-emerald-50/70 hover:bg-emerald-100 cursor-pointer print:bg-transparent"
                                    : isToday
                                    ? "bg-blue-50/40"
                                    : "hover:bg-gray-50"
                                } print:border-black`}
                                title={
                                  isPaid
                                    ? `Day ${dayNum}: ${formatCurrency(dayData.amount)} (${dayData.count} payment${dayData.count > 1 ? "s" : ""}) - Click to view`
                                    : `Day ${dayNum}: Not Paid`
                                }
                              >
                                <div className="h-9 flex flex-col items-center justify-center">
                                  {isPaid ? (
                                    /* PAID CELL: CHECKMARK AND/OR AMOUNT */
                                    <div className="flex flex-col items-center justify-center leading-none">
                                      {cellDisplayMode !== "amount" && (
                                        <span className="w-4 h-4 rounded bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black shadow-2xs print:bg-black print:text-white">
                                          ✓
                                        </span>
                                      )}
                                      {cellDisplayMode !== "checkbox" && (
                                        <span className="text-[10px] font-black text-emerald-800 mt-0.5 print:text-black">
                                          {formatCompactNum(dayData.amount)}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    /* UNPAID CELL: CHECKBOX BOX AS IN TEMPLATE PHOTO */
                                    <div
                                      className={`w-4 h-4 rounded border flex items-center justify-center ${
                                        isToday
                                          ? "border-blue-400 bg-blue-50/60"
                                          : isFuture
                                          ? "border-dashed border-gray-300 bg-gray-50/30"
                                          : "border-gray-300 bg-white"
                                      } print:border-black`}
                                    >
                                      {/* Clean empty checklist square matching photo */}
                                    </div>
                                  )}
                                </div>
                              </td>
                            );
                          })}

                          {/* Last Column: This Month Total Amount */}
                          <td className="p-2 text-right border border-gray-300 font-black text-sm text-emerald-700 bg-emerald-50/30 whitespace-nowrap print:border-black print:bg-white print:text-black">
                            {row.thisMonthTotal > 0 ? (
                              formatCurrency(row.thisMonthTotal)
                            ) : (
                              <span className="text-gray-400 font-normal text-xs">₹0</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>

                {/* TABLE FOOTER / TOTALS SUMMARY ROW */}
                <tfoot className="bg-slate-200/90 font-black text-xs border-t-2 border-gray-400 sticky bottom-0 z-20 print:bg-gray-100 print:border-black">
                  <tr>
                    {/* Columns 1 & 2 Combined Title: TOTALS */}
                    <td
                      colSpan={2}
                      className="p-2 text-left font-black text-gray-950 uppercase tracking-wide border border-gray-300 sticky left-0 z-30 bg-slate-200 shadow-xs print:border-black print:shadow-none"
                    >
                      TOTALS ({filteredChecklistRows.length} CUSTOMERS)
                    </td>

                    {/* Total Loan Grand Sum */}
                    <td className="p-2 text-right border border-gray-300 font-black text-gray-900 whitespace-nowrap print:border-black">
                      {formatCurrency(checklistTotals.totalLoanSum)}
                    </td>

                    {/* Total Balance Grand Sum */}
                    <td className="p-2 text-right border border-gray-300 font-black text-rose-700 whitespace-nowrap print:border-black">
                      {formatCurrency(checklistTotals.balanceLoanSum)}
                    </td>

                    {/* Day Column Totals */}
                    {daysList.map((dayNum) => {
                      const daySum = checklistTotals.dayTotals[dayNum] || 0;
                      return (
                        <td
                          key={dayNum}
                          className="p-1 text-center border border-gray-300 text-[10px] font-black print:border-black"
                          title={`Total collected on Day ${dayNum}: ${formatCurrency(daySum)}`}
                        >
                          {daySum > 0 ? (
                            <span className="text-emerald-800 print:text-black">
                              {formatCompactNum(daySum)}
                            </span>
                          ) : (
                            <span className="text-gray-400 font-normal">-</span>
                          )}
                        </td>
                      );
                    })}

                    {/* Grand Month Total */}
                    <td className="p-2 text-right border border-gray-300 font-black text-base text-emerald-800 bg-emerald-100/70 whitespace-nowrap print:border-black print:bg-white print:text-black">
                      {formatCurrency(checklistTotals.grandMonthTotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Checklist Bottom Legend and Instructions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-gray-600 bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs print:hidden">
              <div className="flex items-center gap-4 flex-wrap text-[11px] font-bold">
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black">
                    ✓
                  </span>
                  <span>Paid Installment (Click to view receipt)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded border border-gray-300 bg-white inline-block"></span>
                  <span>Unpaid / Missing Day</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded bg-blue-600 text-white flex items-center justify-center text-[9px] font-bold">
                    {todayDayNum}
                  </span>
                  <span>Today's Date</span>
                </div>
              </div>

              <div className="text-[11px] text-gray-500 font-medium">
                Tip: Click on any green payment cell to inspect full receipt & collected-by details.
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW MODE 2: CARD BOXES VIEW                                              */}
        {/* ========================================================================= */}
        {viewMode === "cards" && (
          <div className="space-y-3">
            <div className="px-4 py-3 bg-white rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
              <span className="font-extrabold text-gray-800 text-xs sm:text-sm">
                Customer Cards for {formatMonthLabel(selectedMonth)} ({filteredCustomerSummary.length} Customers)
              </span>

              {filteredCustomerSummary.length > 0 && (
                <button
                  onClick={handleToggleExpandAll}
                  className="px-3 py-1.5 rounded-xl bg-white border border-gray-300 hover:bg-gray-100 font-extrabold text-blue-700 transition-all cursor-pointer flex items-center gap-1 text-[11px]"
                >
                  {expandedCustomerIds.size === filteredCustomerSummary.length ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      <span>Collapse All</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      <span>Expand All Records</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {filteredCustomerSummary.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-2xl border border-gray-200">
                <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-gray-800 text-sm">No Customer Collections Found</h4>
                <p className="text-xs text-gray-500 mt-1">
                  No collection records match your current search/filter for {formatMonthLabel(selectedMonth)}.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {filteredCustomerSummary.map((item, idx) => {
                  const isExpanded = expandedCustomerIds.has(item.customerId);
                  return (
                    <div
                      key={item.customerId || idx}
                      className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col justify-between shadow-2xs ${
                        isExpanded
                          ? "border-blue-400 ring-2 ring-blue-100 shadow-md"
                          : "border-gray-200 hover:border-blue-300 hover:shadow-md"
                      }`}
                    >
                      <div className="p-4 sm:p-5 pb-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-800 text-white font-black flex items-center justify-center text-sm shadow-xs shrink-0">
                              {(item.customerName || "C").charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h3 className="font-black text-gray-950 text-sm sm:text-base leading-tight">
                                {item.customerName}
                              </h3>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                                  {item.customerId}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${
                                    item.division === "DIV2"
                                      ? "bg-purple-50 text-purple-700 border-purple-200"
                                      : "bg-blue-50 text-blue-700 border-blue-200"
                                  }`}
                                >
                                  {item.division}
                                </span>
                              </div>
                            </div>
                          </div>

                          <span className="text-[11px] font-extrabold text-gray-400 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-lg shrink-0">
                            #{idx + 1}
                          </span>
                        </div>

                        {item.phone && (
                          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-gray-600 font-mono">
                            <Phone className="w-3.5 h-3.5 text-gray-400" />
                            <a href={`tel:${item.phone}`} className="hover:text-blue-600 font-semibold">
                              {item.phone}
                            </a>
                          </div>
                        )}

                        {/* Month Total Highlight */}
                        <div className="mt-4 p-3.5 rounded-xl bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100/50 border border-emerald-200 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
                              Month Total Collection
                            </span>
                            <span className="text-xl sm:text-2xl font-black text-emerald-700">
                              {formatCurrency(item.totalAmount)}
                            </span>
                          </div>
                          <div className="w-9 h-9 rounded-xl bg-emerald-600/10 flex items-center justify-center text-emerald-700 shrink-0">
                            <Wallet className="w-4 h-4" />
                          </div>
                        </div>

                        {/* Loan Stats */}
                        {item.totalLoanAmount > 0 && (
                          <div className="grid grid-cols-2 gap-2 mt-2.5 text-xs">
                            <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                              <span className="text-[10px] text-gray-500 font-bold block uppercase">Total Loan</span>
                              <span className="font-extrabold text-gray-900 mt-0.5 block">
                                {formatCurrency(item.totalLoanAmount)}
                              </span>
                            </div>
                            <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                              <span className="text-[10px] text-gray-500 font-bold block uppercase">Balance Loan</span>
                              <span className="font-extrabold text-rose-600 mt-0.5 block">
                                {formatCurrency(item.balanceLoanAmount)}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* 3 Stats Boxes */}
                        <div className="grid grid-cols-3 gap-2 mt-2.5 text-center">
                          <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                            <span className="text-[10px] text-gray-500 font-bold block uppercase">Paid</span>
                            <span className="text-xs font-black text-gray-900 mt-0.5 inline-block">
                              {item.count} {item.count > 1 ? "Times" : "Time"}
                            </span>
                          </div>

                          <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                            <span className="text-[10px] text-gray-500 font-bold block uppercase">Mode</span>
                            <span className="text-xs font-black text-gray-800 truncate block mt-0.5" title={item.paymentModes}>
                              {item.paymentModes || "Cash"}
                            </span>
                          </div>

                          <div className="bg-gray-50 p-2 rounded-xl border border-gray-100">
                            <span className="text-[10px] text-gray-500 font-bold block uppercase">Last Paid</span>
                            <span className="text-[11px] font-mono font-bold text-gray-800 block mt-0.5">
                              {item.lastPaymentDate ? formatDate(item.lastPaymentDate) : "-"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Expand Action Button */}
                      <div className="p-3 bg-gray-50/80 border-t border-gray-100">
                        <button
                          onClick={() => handleToggleRow(item.customerId)}
                          className={`w-full py-2 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            isExpanded
                              ? "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                              : "bg-white hover:bg-gray-100 text-gray-800 border border-gray-200 shadow-2xs"
                          }`}
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" />
                              <span>Hide Breakup ({item.count})</span>
                            </>
                          ) : (
                            <>
                              <Receipt className="w-3.5 h-3.5 text-blue-600" />
                              <span>View Installments ({item.count})</span>
                              <ChevronDown className="w-3.5 h-3.5 ml-auto text-gray-400" />
                            </>
                          )}
                        </button>
                      </div>

                      {/* Expanded Payment Breakup */}
                      {isExpanded && (
                        <div className="p-3 sm:p-4 bg-slate-50 border-t border-blue-100 space-y-2 animate-in fade-in duration-150">
                          <div className="flex items-center justify-between text-xs pb-1 border-b border-gray-200">
                            <span className="font-extrabold text-gray-700 text-[10px] uppercase tracking-wide">
                              All Payments ({item.payments.length})
                            </span>
                            <span className="font-black text-emerald-700 text-xs">
                              Total: {formatCurrency(item.totalAmount)}
                            </span>
                          </div>

                          <div className="space-y-2 max-h-56 overflow-y-auto pr-0.5">
                            {item.payments.map((p, pIdx) => (
                              <div
                                key={p.id || pIdx}
                                className="p-2.5 rounded-xl bg-white border border-gray-200 shadow-2xs flex items-center justify-between gap-2 text-xs"
                              >
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-gray-900">
                                      {formatDate(p.collectionDate)}
                                    </span>
                                    <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                                      {p.receiptNumber || p.id}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-1.5">
                                    <span>By: <strong className="text-gray-700">{p.employeeName || "Admin"}</strong></span>
                                    <span>•</span>
                                    <span className="font-semibold text-gray-700">{p.paymentMethod || "Cash"}</span>
                                  </div>
                                  {p.remarks && (
                                    <div className="text-[10px] text-gray-500 italic mt-0.5">
                                      "{p.remarks}"
                                    </div>
                                  )}
                                </div>

                                <div className="text-right shrink-0">
                                  <span className="text-sm font-black text-emerald-600">
                                    {formatCurrency(p.amount)}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW MODE 3: ALL INDIVIDUAL TRANSACTIONS LOG                              */}
        {/* ========================================================================= */}
        {viewMode === "transactions" && (
          <div className="overflow-x-auto bg-white rounded-2xl border border-gray-200">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 text-xs font-extrabold text-gray-700">
              Chronological Transaction Log ({filteredTransactions.length} Payments Recorded)
            </div>

            <table className="w-full text-left text-xs text-gray-800">
              <thead className="bg-gray-100/90 border-b border-gray-200 uppercase text-[10px] font-extrabold text-gray-700">
                <tr>
                  <th className="p-3.5 text-center">Date</th>
                  <th className="p-3.5 text-left">Customer Name</th>
                  <th className="p-3.5 text-center">Customer ID</th>
                  <th className="p-3.5 text-center">Division</th>
                  <th className="p-3.5 text-center">Receipt No</th>
                  <th className="p-3.5 text-right font-extrabold">Amount Paid</th>
                  <th className="p-3.5 text-center">Payment Mode</th>
                  <th className="p-3.5 text-left">Collected By</th>
                  <th className="p-3.5 text-left">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-semibold">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-12 text-center text-gray-500 font-medium">
                      No collection records found for {formatMonthLabel(selectedMonth)}.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((col) => (
                    <tr key={col.id} className="hover:bg-gray-50 transition-all">
                      <td className="p-3.5 text-center font-bold text-gray-900 font-mono">
                        {formatDate(col.collectionDate)}
                      </td>
                      <td className="p-3.5 text-left font-black text-gray-900">
                        {col.customerName}
                      </td>
                      <td className="p-3.5 text-center font-mono font-bold text-blue-600">
                        {col.customerCode || col.customerId}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-extrabold border border-blue-200">
                          {col.division}
                        </span>
                      </td>
                      <td className="p-3.5 text-center font-mono text-gray-600 text-[11px]">
                        {col.receiptNumber || col.id}
                      </td>
                      <td className="p-3.5 text-right text-emerald-600 font-black text-sm">
                        {formatCurrency(col.amount)}
                      </td>
                      <td className="p-3.5 text-center text-gray-700 font-bold">
                        {col.paymentMethod || "Cash"}
                      </td>
                      <td className="p-3.5 text-left text-gray-700">
                        <div className="font-bold text-gray-900">{col.employeeName}</div>
                        <div className="text-[10px] font-mono text-gray-500">
                          {col.employeeId || col.employeeCode || ""}
                        </div>
                      </td>
                      <td className="p-3.5 text-left text-gray-500 text-[11px] italic">
                        {col.remarks || col.notes || "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 6. DAY CELL PAYMENT DETAILS MODAL (WHEN A DAY PAYMENT IS CLICKED)         */}
      {/* ========================================================================= */}
      {activeCellModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-200 overflow-hidden my-auto animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-b border-gray-200 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white font-black text-xs">
                    Day {activeCellModal.day}
                  </span>
                  <h3 className="font-extrabold text-gray-900 text-base leading-tight">
                    {activeCellModal.customerName}
                  </h3>
                </div>
                <p className="text-[11px] text-gray-500 font-mono mt-0.5">
                  ID: <span className="font-bold text-blue-700">{activeCellModal.customerId}</span> • Date: {formatDate(activeCellModal.dateStr)}
                </p>
              </div>

              <button
                onClick={() => setActiveCellModal(null)}
                className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-200 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
                    Total Collected on Day {activeCellModal.day}
                  </span>
                  <span className="text-2xl font-black text-emerald-700">
                    {formatCurrency(activeCellModal.totalAmount)}
                  </span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                  <Receipt className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-black text-gray-700 uppercase tracking-wider block">
                  Receipt Breakup ({activeCellModal.payments.length} Transaction{activeCellModal.payments.length > 1 ? "s" : ""})
                </span>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {activeCellModal.payments.map((p, idx) => (
                    <div
                      key={p.id || idx}
                      className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-xs flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 text-[11px]">
                            {p.receiptNumber || p.id}
                          </span>
                          <span className="font-bold text-gray-800">
                            {p.paymentMethod || "Cash"}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-500 mt-1">
                          Collected by: <strong className="text-gray-700">{p.employeeName || "Admin"}</strong>
                        </div>
                        {p.remarks && (
                          <div className="text-[10px] text-gray-500 italic mt-0.5">
                            "{p.remarks}"
                          </div>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-base font-black text-emerald-600">
                          {formatCurrency(p.amount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setActiveCellModal(null)}
                  className="px-5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-extrabold text-xs transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. EXPORT EXCEL MODAL                                                     */}
      {/* ========================================================================= */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-200 overflow-hidden my-auto animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-gray-900 text-base leading-tight">
                    Export Monthly Collections
                  </h3>
                  <p className="text-[11px] text-gray-500 font-semibold mt-0.5">
                    Month: <span className="text-emerald-700 font-bold">{formatMonthLabel(selectedMonth)}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-200 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-1">
                  Select Division to Export
                </label>
                <p className="text-xs text-gray-500">
                  Downloads an Excel workbook containing the 30-Day Monthly Checklist Register, Customer Summaries, and complete Transaction Logs.
                </p>
              </div>

              {/* Division Choices */}
              <div className="space-y-2.5">
                {/* 1. Both */}
                <button
                  type="button"
                  onClick={() => setExportDivisionChoice("ALL")}
                  className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center justify-between text-left cursor-pointer ${
                    exportDivisionChoice === "ALL"
                      ? "border-emerald-600 bg-emerald-50/70 shadow-sm"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        exportDivisionChoice === "ALL"
                          ? "bg-emerald-600 text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-gray-900">Both Divisions</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-200 text-gray-700">
                          {monthCollections.length} records
                        </span>
                      </div>
                      <p className="text-xs font-bold text-emerald-700 mt-0.5">
                        Total: {formatCurrency(totalMonthAmount)}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      exportDivisionChoice === "ALL"
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-gray-300"
                    }`}
                  >
                    {exportDivisionChoice === "ALL" && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </button>

                {/* 2. Div 1 */}
                <button
                  type="button"
                  onClick={() => setExportDivisionChoice("DIV1")}
                  className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center justify-between text-left cursor-pointer ${
                    exportDivisionChoice === "DIV1"
                      ? "border-blue-600 bg-blue-50/70 shadow-sm"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        exportDivisionChoice === "DIV1"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      <Building className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-extrabold text-sm text-gray-900">Division 1</span>
                      <p className="text-xs font-bold text-blue-700 mt-0.5">
                        Total: {formatCurrency(div1Total)}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      exportDivisionChoice === "DIV1"
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-300"
                    }`}
                  >
                    {exportDivisionChoice === "DIV1" && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </button>

                {/* 3. Div 2 */}
                <button
                  type="button"
                  onClick={() => setExportDivisionChoice("DIV2")}
                  className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center justify-between text-left cursor-pointer ${
                    exportDivisionChoice === "DIV2"
                      ? "border-purple-600 bg-purple-50/70 shadow-sm"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        exportDivisionChoice === "DIV2"
                          ? "bg-purple-600 text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      <Building className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-extrabold text-sm text-gray-900">Division 2</span>
                      <p className="text-xs font-bold text-purple-700 mt-0.5">
                        Total: {formatCurrency(div2Total)}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      exportDivisionChoice === "DIV2"
                        ? "border-purple-600 bg-purple-600 text-white"
                        : "border-gray-300"
                    }`}
                  >
                    {exportDivisionChoice === "DIV2" && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsExportModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition-all cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmExport}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Excel</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthlyCollectionsPage;
