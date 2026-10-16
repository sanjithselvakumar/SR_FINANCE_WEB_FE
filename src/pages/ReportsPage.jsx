import React, { useState, useMemo } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDate } from "../utils/formatters";
import {
  Calendar,
  MapPin,
  User,
  FileSpreadsheet,
  Receipt,
  Users,
  CreditCard,
  Banknote,
  Check,
  Building2,
  CalendarDays
} from "lucide-react";

const ReportsPage = () => {
  const { collections, settings, employees } = useFinance();
  const { activeDivisionFilter, isAdmin } = useAuth();

  // Mode: "daily" | "monthly"
  const [reportMode, setReportMode] = useState("daily");

  // Dates
  const todayISO = useMemo(() => {
    const d = new Date();
    return d.toISOString().split("T")[0];
  }, []);

  const currentMonthISO = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
  }, []);

  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthISO);
  const [selectedLocation, setSelectedLocation] = useState("ALL");
  const [selectedAgent, setSelectedAgent] = useState("ALL");
  const [toastMessage, setToastMessage] = useState("");

  // Location / Division Options
  const availableLocations = useMemo(() => {
    const locMap = new Map();
    if (settings?.divisions && settings.divisions.length > 0) {
      settings.divisions.forEach((d) => {
        if (d.id) locMap.set(d.id, d.name || d.id);
      });
    }
    collections.forEach((c) => {
      if (c.division && !locMap.has(c.division)) {
        locMap.set(c.division, c.division === "DIV1" ? "Division 1" : c.division === "DIV2" ? "Division 2" : c.division);
      }
    });

    return Array.from(locMap.entries()).map(([id, name]) => ({ id, name }));
  }, [settings, collections]);

  // Agent Options (strictly deduplicated by clean trimmed name)
  const availableAgents = useMemo(() => {
    const nameMap = new Map();

    const registerAgent = (rawName, rawId) => {
      const cleanName = String(rawName || "").trim();
      if (!cleanName) return;
      const key = cleanName.toLowerCase();

      if (!nameMap.has(key)) {
        nameMap.set(key, {
          id: cleanName,
          name: cleanName,
          ids: new Set()
        });
      }

      const item = nameMap.get(key);
      if (rawId) {
        item.ids.add(String(rawId).trim());
      }
    };

    if (Array.isArray(employees)) {
      employees.forEach((emp) => {
        registerAgent(emp.name || emp.employeeName, emp.id || emp.employeeId);
      });
    }

    if (Array.isArray(collections)) {
      collections.forEach((c) => {
        registerAgent(c.employeeName || c.employee_name, c.employeeId || c.employee_id);
      });
    }

    return Array.from(nameMap.values())
      .map((item) => ({
        id: item.name,
        name: item.name,
        ids: Array.from(item.ids)
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [employees, collections]);

  // Filtered Collections based on active parameters
  const filteredCollections = useMemo(() => {
    return collections.filter((c) => {
      // 1. Role Scoped Division Filter
      if (activeDivisionFilter && activeDivisionFilter !== "ALL" && c.division !== activeDivisionFilter) {
        return false;
      }

      // 2. Date / Month Filter
      const colDateStr = String(c.collectionDate || c.collection_date || "").split("T")[0];
      if (reportMode === "daily") {
        if (colDateStr !== selectedDate) return false;
      } else {
        if (!colDateStr.startsWith(selectedMonth)) return false;
      }

      // 3. Location Filter
      if (selectedLocation !== "ALL" && c.division !== selectedLocation) {
        return false;
      }

      // 4. Agent Filter (matches by name or associated IDs)
      if (selectedAgent !== "ALL") {
        const targetAgent = availableAgents.find(
          (a) => a.name.toLowerCase() === selectedAgent.toLowerCase()
        );
        const cEmpName = String(c.employeeName || c.employee_name || "").trim().toLowerCase();
        const cEmpId = String(c.employeeId || c.employee_id || "").trim();

        const matchName = cEmpName === selectedAgent.toLowerCase();
        const matchId = targetAgent?.ids?.some((id) => id && id === cEmpId);

        if (!matchName && !matchId) {
          return false;
        }
      }

      return true;
    });
  }, [collections, activeDivisionFilter, reportMode, selectedDate, selectedMonth, selectedLocation, selectedAgent, availableAgents]);

  // Aggregated totals
  const totalAmount = useMemo(() => {
    return filteredCollections.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  }, [filteredCollections]);

  const totalReceipts = filteredCollections.length;

  const cashCollections = useMemo(() => {
    return filteredCollections.filter((c) => {
      const mode = (c.paymentMethod || c.payment_mode || "").toLowerCase();
      return mode === "cash" || mode === "";
    });
  }, [filteredCollections]);

  const cashTotal = useMemo(() => {
    return cashCollections.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  }, [cashCollections]);

  const onlineCollections = useMemo(() => {
    return filteredCollections.filter((c) => {
      const mode = (c.paymentMethod || c.payment_mode || "").toLowerCase();
      return mode.includes("online") || mode.includes("upi") || mode.includes("gpay") || mode.includes("bank");
    });
  }, [filteredCollections]);

  const onlineTotal = useMemo(() => {
    return onlineCollections.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  }, [onlineCollections]);

  const avgTicketSize = totalReceipts > 0 ? Math.round(totalAmount / totalReceipts) : 0;

  // Distinct Active Agents summary (grouped by clean name)
  const activeAgentsList = useMemo(() => {
    const map = new Map();
    filteredCollections.forEach((c) => {
      const cleanName = String(c.employeeName || c.employee_name || "").trim();
      const rawId = String(c.employeeId || c.employee_id || "");
      const agentName = cleanName || (rawId ? `Agent ${rawId}` : "Unknown Agent");
      const key = agentName.toLowerCase();
      const amount = Number(c.amount || 0);
      const isOnline = (c.paymentMethod || "").toLowerCase().includes("online") || (c.paymentMethod || "").toLowerCase().includes("upi");

      if (!map.has(key)) {
        map.set(key, {
          id: key,
          name: agentName,
          division: c.division || "DIV1",
          receiptCount: 0,
          totalAmount: 0,
          cashAmount: 0,
          onlineAmount: 0
        });
      }

      const item = map.get(key);
      item.receiptCount += 1;
      item.totalAmount += amount;
      if (isOnline) item.onlineAmount += amount;
      else item.cashAmount += amount;
    });

    return Array.from(map.values()).sort((a, b) => b.totalAmount - a.totalAmount);
  }, [filteredCollections]);

  // Division summary
  const divisionBreakdown = useMemo(() => {
    const map = new Map();
    filteredCollections.forEach((c) => {
      const divCode = c.division || "DIV1";
      const divName = settings?.divisions?.find((d) => d.id === divCode)?.name || divCode;
      const amount = Number(c.amount || 0);

      if (!map.has(divCode)) {
        map.set(divCode, {
          code: divCode,
          name: divName,
          count: 0,
          amount: 0
        });
      }
      const item = map.get(divCode);
      item.count += 1;
      item.amount += amount;
    });

    return Array.from(map.values()).sort((a, b) => b.amount - a.amount);
  }, [filteredCollections, settings]);

  // Date Formatting Helpers
  const getFullDayString = (isoDate) => {
    if (!isoDate) return "";
    try {
      const date = new Date(isoDate + "T00:00:00");
      return date.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    } catch {
      return isoDate;
    }
  };

  const formatMonthLabel = (isoMonth) => {
    if (!isoMonth) return "";
    try {
      const [year, month] = isoMonth.split("-");
      const date = new Date(Number(year), Number(month) - 1, 1);
      return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    } catch {
      return isoMonth;
    }
  };

  const isToday = reportMode === "daily" && selectedDate === todayISO;

  // Export CSV
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,Receipt No,Customer Name,Loan No,Division,Date,Time,Payment Method,Agent,Amount\n";
    filteredCollections.forEach((c) => {
      const rec = c.receiptNumber || c.receipt_number || "";
      const cust = `"${(c.customerName || c.customer_name || "").replace(/"/g, '""')}"`;
      const loan = c.loanNumber || c.loan_number || "";
      const div = c.division || "";
      const dt = c.collectionDate || c.collection_date || "";
      const tm = c.collectionTime || c.collection_time || "";
      const method = c.paymentMethod || c.payment_mode || "Cash";
      const agent = `"${(c.employeeName || c.employee_name || "").replace(/"/g, '""')}"`;
      const amt = c.amount || 0;
      csvContent += `${rec},${cust},${loan},${div},${dt},${tm},${method},${agent},${amt}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const filename = `SR_Finance_Report_${reportMode}_${reportMode === "daily" ? selectedDate : selectedMonth}.csv`;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToastMessage("CSV spreadsheet exported successfully!");
    setTimeout(() => setToastMessage(""), 3000);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-slate-50/50 min-h-screen text-gray-900 pb-20 md:pb-8 print:p-0 print:m-0 print:max-w-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. HEADER BAR (Standardized style matching Collections, Customers & Employees) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs print:hidden">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight">
            Financial Reports & Analytics
          </h1>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            View daily and monthly collection performance, agent metrics, and division audit reports.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            title="Export collection records to Excel spreadsheet"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>EXPORT EXCEL</span>
          </button>
        </div>
      </div>

      {/* 2. PARAMETERS & FILTER BAR (Matching CollectionsPage filter bar) */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 print:hidden">
        {/* Left: Mode Switcher (Daily vs Monthly) */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setReportMode("daily")}
            className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              reportMode === "daily"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Daily Report
          </button>

          <button
            onClick={() => setReportMode("monthly")}
            className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              reportMode === "monthly"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Monthly Report
          </button>
        </div>

        {/* Right: Date, Location & Agent Selectors */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Date / Month Picker */}
          <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span className="text-[11px] font-bold text-gray-600">
              {reportMode === "daily" ? "Date:" : "Month:"}
            </span>
            <input
              type={reportMode === "daily" ? "date" : "month"}
              value={reportMode === "daily" ? selectedDate : selectedMonth}
              onChange={(e) => {
                if (reportMode === "daily") setSelectedDate(e.target.value);
                else setSelectedMonth(e.target.value);
              }}
              className="bg-transparent text-xs font-extrabold text-gray-800 focus:outline-none cursor-pointer"
            />
          </div>

          {/* Location / Division Filter */}
          <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span className="text-[11px] font-bold text-gray-600">Location:</span>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-gray-800 focus:outline-none cursor-pointer pr-1"
            >
              <option value="ALL">All Locations</option>
              {availableLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          {/* Agent Filter (Strictly deduplicated) */}
          <div className="flex items-center gap-1.5 bg-gray-100 px-3 py-1.5 rounded-xl border border-gray-200">
            <User className="w-4 h-4 text-blue-600" />
            <span className="text-[11px] font-bold text-gray-600">Agent:</span>
            <select
              value={selectedAgent}
              onChange={(e) => setSelectedAgent(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-gray-800 focus:outline-none cursor-pointer pr-1"
            >
              <option value="ALL">All Agents</option>
              {availableAgents.map((agent) => (
                <option key={agent.name} value={agent.name}>
                  {agent.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 3. ROYAL BLUE SUMMARY BANNER (Matching CollectionsPage exactly) */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-6 rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold tracking-widest text-blue-200 uppercase">
            {reportMode === "daily"
              ? isToday
                ? "TODAY'S COLLECTION PERFORMANCE"
                : "DAILY COLLECTION PERFORMANCE"
              : "MONTHLY AUDIT PERFORMANCE"}
          </span>
          <h2 className="text-3xl font-extrabold text-emerald-400 mt-1">
            {formatCurrency(totalAmount)}
          </h2>
          <p className="text-xs text-blue-100 font-semibold mt-1 flex items-center gap-2 flex-wrap">
            <span>
              {reportMode === "daily"
                ? getFullDayString(selectedDate)
                : formatMonthLabel(selectedMonth)}
            </span>
            <span>•</span>
            <span>{totalReceipts} total payments collected across {activeAgentsList.length} field agents</span>
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/10 text-center">
            <span className="text-[10px] text-blue-200 uppercase font-bold block">Cash Total</span>
            <span className="text-base font-extrabold text-white">{formatCurrency(cashTotal)}</span>
          </div>
          <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/10 text-center">
            <span className="text-[10px] text-blue-200 uppercase font-bold block">Online / UPI</span>
            <span className="text-base font-extrabold text-white">{formatCurrency(onlineTotal)}</span>
          </div>
          <div className="bg-white/10 px-4 py-3 rounded-xl border border-white/10 text-center">
            <span className="text-[10px] text-blue-200 uppercase font-bold block">Receipts</span>
            <span className="text-base font-extrabold text-white">{totalReceipts}</span>
          </div>
        </div>
      </div>

      {/* 4. SUMMARY KPI METRIC CARDS (Matching Clean White Card Style of Customers / Employees / Collections) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Collected */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Total Collections
            </span>
            <span className="text-2xl font-black text-blue-900 block mt-1">
              {formatCurrency(totalAmount)}
            </span>
            <span className="text-[11px] text-emerald-600 font-bold mt-0.5 block">
              {totalReceipts} Total Receipts
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Receipt className="w-6 h-6" />
          </div>
        </div>

        {/* Cash Collections */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Cash Collections
            </span>
            <span className="text-2xl font-black text-emerald-700 block mt-1">
              {formatCurrency(cashTotal)}
            </span>
            <span className="text-[11px] text-gray-500 font-semibold mt-0.5 block">
              {cashCollections.length} Receipts ({totalAmount > 0 ? Math.round((cashTotal / totalAmount) * 100) : 0}%)
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Banknote className="w-6 h-6" />
          </div>
        </div>

        {/* Online / UPI Collections */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Online / UPI Collections
            </span>
            <span className="text-2xl font-black text-indigo-700 block mt-1">
              {formatCurrency(onlineTotal)}
            </span>
            <span className="text-[11px] text-gray-500 font-semibold mt-0.5 block">
              {onlineCollections.length} Receipts ({totalAmount > 0 ? Math.round((onlineTotal / totalAmount) * 100) : 0}%)
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>

        {/* Active Agents */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Active Field Staff
            </span>
            <span className="text-2xl font-black text-amber-600 block mt-1">
              {activeAgentsList.length} Agents
            </span>
            <span className="text-[11px] text-gray-500 font-semibold mt-0.5 block">
              Avg {formatCurrency(avgTicketSize)} / Receipt
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 5. AGENT SUMMARY & DIVISION BREAKDOWN */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agent-wise Summary */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Agent-wise Collection Summary</span>
            </h3>
            <span className="text-xs font-bold text-gray-500">
              {activeAgentsList.length} Active Agents
            </span>
          </div>

          {activeAgentsList.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-xs font-medium">
              No agent collection records found for this period.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeAgentsList.map((agent) => (
                <div
                  key={agent.id}
                  className="bg-gray-50/70 rounded-xl p-3.5 border border-gray-200 space-y-2 hover:border-blue-400 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-extrabold text-xs flex items-center justify-center shrink-0">
                        {agent.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <span className="font-extrabold text-xs text-gray-900 truncate block">
                          {agent.name}
                        </span>
                        <span className="text-[10px] text-gray-500 font-semibold">
                          {agent.receiptCount} receipts
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-black text-blue-700 block">
                        {formatCurrency(agent.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between text-[11px] text-gray-500 font-semibold">
                    <span>Cash: <strong className="text-gray-800">{formatCurrency(agent.cashAmount)}</strong></span>
                    <span>Online: <strong className="text-gray-800">{formatCurrency(agent.onlineAmount)}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Division Breakdown */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              <span>Division Breakdown</span>
            </h3>
            <span className="text-xs font-bold text-gray-500">
              {divisionBreakdown.length} Divisions
            </span>
          </div>

          {divisionBreakdown.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-xs font-medium">
              No division records for this period.
            </div>
          ) : (
            <div className="space-y-3">
              {divisionBreakdown.map((div) => {
                const percent = totalAmount > 0 ? Math.round((div.amount / totalAmount) * 100) : 0;
                return (
                  <div
                    key={div.code}
                    className="bg-gray-50/70 rounded-xl p-3 border border-gray-200 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                      <span>{div.name}</span>
                      <span className="text-blue-700 font-extrabold">{formatCurrency(div.amount)}</span>
                    </div>

                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-gray-500 font-semibold">
                      <span>{div.count} Receipts</span>
                      <span>{percent}% of Total</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default ReportsPage;
