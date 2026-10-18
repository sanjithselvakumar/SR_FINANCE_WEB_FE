import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFinance } from "../context/FinanceContext";
import {
  Building2,
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  UserCheck,
  CheckCircle2,
  XCircle,
  X,
  MapPin,
  AlertCircle,
  Check,
  Sparkles,
  Layers,
  ArrowRight
} from "lucide-react";

const getDivisionBadgeColor = (code = "") => {
  const upper = code.toUpperCase();
  if (upper.includes("1")) return "bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/20";
  if (upper.includes("2")) return "bg-indigo-50 text-indigo-700 border-indigo-200 ring-indigo-500/20";
  if (upper.includes("3")) return "bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/20";
  if (upper.includes("4")) return "bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/20";
  if (upper.includes("5")) return "bg-purple-50 text-purple-700 border-purple-200 ring-purple-500/20";
  return "bg-slate-50 text-slate-700 border-slate-200 ring-slate-500/20";
};

const DivisionsPage = () => {
  const {
    divisions = [],
    addDivision,
    updateDivision,
    toggleDivisionStatus,
    deleteDivision,
    customers = [],
    employees = []
  } = useFinance();

  const location = useLocation();
  const navigate = useNavigate();

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL, Active, Inactive

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDivision, setEditingDivision] = useState(null);

  // Form states
  const [addFormData, setAddFormData] = useState({
    code: "",
    name: "",
    description: "",
    status: "Active"
  });

  const [editFormData, setEditFormData] = useState({
    code: "",
    name: "",
    description: "",
    status: "Active"
  });

  const [notification, setNotification] = useState(null);

  // Check URL query parameters (e.g. ?action=add from sidebar "Add Division")
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("action") === "add") {
      openAddModal();
    }
  }, [location.search]);

  // Auto-dismiss notification after 4 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Pre-calculate stats per division
  const divisionStats = useMemo(() => {
    const stats = {};
    divisions.forEach((div) => {
      const divId = div.id || div.code;
      const custCount = customers.filter(
        (c) => c.division === divId || c.assignedDivision === divId || c.division === div.code
      ).length;
      const empCount = employees.filter(
        (e) => e.division === divId || e.division === div.code
      ).length;
      stats[divId] = { custCount, empCount };
    });
    return stats;
  }, [divisions, customers, employees]);

  // Overall metrics
  const totalDivisionsCount = divisions.length;
  const activeDivisionsCount = divisions.filter((d) => (d.status || "Active") === "Active").length;
  const totalAssignedCustomers = customers.length;
  const totalAssignedEmployees = employees.length;

  // Filtered divisions
  const filteredDivisions = useMemo(() => {
    return divisions.filter((div) => {
      // Status filter
      const currentStatus = div.status || "Active";
      if (statusFilter !== "ALL" && currentStatus !== statusFilter) {
        return false;
      }

      // Search term filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchName = (div.name || "").toLowerCase().includes(query);
        const matchCode = (div.code || div.id || "").toLowerCase().includes(query);
        const matchDesc = (div.description || "").toLowerCase().includes(query);
        return matchName || matchCode || matchDesc;
      }

      return true;
    });
  }, [divisions, statusFilter, searchTerm]);

  // Auto-suggest next division code e.g. "DIV3"
  const getSuggestedCode = () => {
    let nextNum = divisions.length + 1;
    while (divisions.some((d) => (d.code || d.id || "").toUpperCase() === `DIV${nextNum}`)) {
      nextNum++;
    }
    return `DIV${nextNum}`;
  };

  const openAddModal = () => {
    setAddFormData({
      code: getSuggestedCode(),
      name: "",
      description: "",
      status: "Active"
    });
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    setIsAddModalOpen(false);
    // Remove ?action=add from URL if present
    if (location.search.includes("action=add")) {
      navigate(location.pathname, { replace: true });
    }
  };

  const openEditModal = (div) => {
    setEditingDivision(div);
    setEditFormData({
      code: div.code || div.id || "",
      name: div.name || "",
      description: div.description || "",
      status: div.status || "Active"
    });
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setEditingDivision(null);
    setIsEditModalOpen(false);
  };

  // Handle Add Division Submit
  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!addFormData.name.trim()) {
      setNotification({ type: "error", message: "Division Name is required." });
      return;
    }

    const res = addDivision(addFormData);
    if (res.success) {
      setNotification({ type: "success", message: res.message || "New division added successfully!" });
      closeAddModal();
    } else {
      setNotification({ type: "error", message: res.message || "Failed to add division." });
    }
  };

  // Handle Edit Division Submit
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editFormData.name.trim()) {
      setNotification({ type: "error", message: "Division Name is required." });
      return;
    }

    if (!editingDivision) return;

    const res = updateDivision(editingDivision.id, editFormData);
    if (res.success) {
      setNotification({ type: "success", message: res.message || "Division updated successfully!" });
      closeEditModal();
    } else {
      setNotification({ type: "error", message: res.message || "Failed to update division." });
    }
  };

  // Handle Status Toggle
  const handleToggleStatus = (divId, divName) => {
    const res = toggleDivisionStatus(divId);
    if (res.success) {
      setNotification({ type: "success", message: `Status for "${divName}" updated.` });
    }
  };

  // Handle Delete Division
  const handleDeleteDivision = (div) => {
    const divId = div.id || div.code;
    const stats = divisionStats[divId] || { custCount: 0, empCount: 0 };

    if (stats.custCount > 0 || stats.empCount > 0) {
      alert(
        `Cannot delete division "${div.name}". It is currently linked with ${stats.custCount} customer(s) and ${stats.empCount} employee(s). Please reassign them before deleting.`
      );
      return;
    }

    if (confirm(`Are you sure you want to permanently delete division "${div.name}" (${div.code || div.id})?`)) {
      const res = deleteDivision(div.id);
      if (res.success) {
        setNotification({ type: "success", message: `Division "${div.name}" deleted.` });
      } else {
        setNotification({ type: "error", message: res.message || "Failed to delete division." });
      }
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-slate-50/50 min-h-screen text-gray-900 pb-24 md:pb-10 animate-in fade-in">
      {/* Toast Notification Banner */}
      {notification && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 shadow-md transition-all ${
            notification.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notification.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span className="text-xs font-bold">{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="p-1 rounded-lg hover:bg-black/5 transition-all text-gray-500 hover:text-gray-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight">
                Division Management
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-extrabold border border-emerald-200">
                Admin
              </span>
            </div>
            <p className="text-xs text-gray-500 font-medium mt-1">
              Add branches, edit division names, configure branch operations, and manage assignments.
            </p>
          </div>
        </div>

        {/* Primary Action: Add Division */}
        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-xs font-black shadow-md shadow-blue-600/25 transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Division</span>
        </button>
      </div>

      {/* 2. Key Metrics Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Divisions */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-gray-400 tracking-wider">
              Total Divisions
            </p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">{totalDivisionsCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        {/* Active Divisions */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-gray-400 tracking-wider">
              Active Divisions
            </p>
            <h3 className="text-2xl font-black text-emerald-600 mt-1">{activeDivisionsCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-gray-400 tracking-wider">
              Assigned Customers
            </p>
            <h3 className="text-2xl font-black text-indigo-600 mt-1">{totalAssignedCustomers}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Total Staff */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-[11px] font-extrabold uppercase text-gray-400 tracking-wider">
              Assigned Staff
            </p>
            <h3 className="text-2xl font-black text-purple-600 mt-1">{totalAssignedEmployees}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. Search and Status Filter */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search division name, code, or description..."
            className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all text-gray-900"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl border border-gray-200/70 self-start sm:self-center">
          {["ALL", "Active", "Inactive"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                statusFilter === status
                  ? "bg-white text-gray-900 shadow-xs border border-gray-200/80"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {status === "ALL" ? "All Divisions" : status}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Division Cards List */}
      {filteredDivisions.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-gray-100 flex items-center justify-center text-gray-400">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-gray-900">No divisions found</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto font-medium">
              {searchTerm || statusFilter !== "ALL"
                ? "No divisions match your search query or status filter. Try clearing the filters."
                : "No divisions configured yet. Click 'Add Division' above to create your first division."}
            </p>
          </div>
          {(searchTerm || statusFilter !== "ALL") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setStatusFilter("ALL");
              }}
              className="px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-xl transition-all inline-flex items-center gap-1.5"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDivisions.map((div) => {
            const divId = div.id || div.code;
            const stats = divisionStats[divId] || { custCount: 0, empCount: 0 };
            const isActive = (div.status || "Active") === "Active";

            return (
              <div
                key={div.id}
                className="bg-white rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between space-y-4 relative group"
              >
                {/* Card Top: Code Badge & Status Toggle */}
                <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <span
                    className={`px-2.5 py-1 rounded-xl text-xs font-black border ring-1 ${getDivisionBadgeColor(
                      div.code || div.id
                    )}`}
                  >
                    {div.code || div.id}
                  </span>

                  <button
                    onClick={() => handleToggleStatus(div.id, div.name)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition-all cursor-pointer ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                        : "bg-rose-50 text-rose-700 border-rose-300 hover:bg-rose-100"
                    }`}
                    title="Click to toggle active status"
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isActive ? "bg-emerald-600 animate-pulse" : "bg-rose-600"
                      }`}
                    />
                    {isActive ? "Active" : "Inactive"}
                  </button>
                </div>

                {/* Card Middle: Division Name & Description */}
                <div className="space-y-1.5">
                  <h3 className="text-base font-black text-gray-900 tracking-tight leading-snug">
                    {div.name}
                  </h3>
                  <p className="text-xs text-gray-500 font-medium line-clamp-2 min-h-[32px]">
                    {div.description || (
                      <span className="italic text-gray-400">No branch description specified</span>
                    )}
                  </p>
                </div>

                {/* Linked Statistics */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
                  <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase">Customers</div>
                      <div className="text-xs font-black text-gray-900">{stats.custCount}</div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-purple-600 shrink-0" />
                    <div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase">Staff</div>
                      <div className="text-xs font-black text-gray-900">{stats.empCount}</div>
                    </div>
                  </div>
                </div>

                {/* Card Bottom: Action Buttons */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => openEditModal(div)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-extrabold transition-all cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit Name / Details</span>
                  </button>

                  <button
                    onClick={() => handleDeleteDivision(div)}
                    className="p-2 rounded-xl text-rose-600 bg-rose-50 hover:bg-rose-100 transition-all cursor-pointer border border-rose-100"
                    title={
                      stats.custCount > 0 || stats.empCount > 0
                        ? "Cannot delete (records assigned)"
                        : "Delete Division"
                    }
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: ADD DIVISION                                                     */}
      {/* ========================================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
                  <Plus className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">Add New Division</h3>
                  <p className="text-xs text-blue-100 font-medium">
                    Configure branch code, division name, and operational status
                  </p>
                </div>
              </div>
              <button
                onClick={closeAddModal}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Division Code */}
                <div>
                  <label className="block text-xs font-black text-gray-700 mb-1.5">
                    Division Code <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={addFormData.code}
                    onChange={(e) =>
                      setAddFormData((prev) => ({
                        ...prev,
                        code: e.target.value.toUpperCase()
                      }))
                    }
                    placeholder="e.g. DIV3"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-mono font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                  />
                  <p className="text-[10px] text-gray-400 mt-1 font-medium">Unique identifier (e.g. DIV3)</p>
                </div>

                {/* Initial Status */}
                <div>
                  <label className="block text-xs font-black text-gray-700 mb-1.5">
                    Operational Status
                  </label>
                  <select
                    value={addFormData.status}
                    onChange={(e) =>
                      setAddFormData((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Division Name */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  Division Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={addFormData.name}
                  onChange={(e) =>
                    setAddFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Division 3 - East Coast Branch"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Branch / Description */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  Branch Description / Location Notes
                </label>
                <textarea
                  rows={3}
                  value={addFormData.description}
                  onChange={(e) =>
                    setAddFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="e.g. Covering East Zone markets, coastal business hub, and surrounding areas..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-medium text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-100 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md shadow-blue-600/20 transition-all cursor-pointer"
                >
                  Create Division
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: EDIT DIVISION (EDIT NAME & DETAILS)                             */}
      {/* ========================================================================= */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
                  <Edit className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">Edit Division</h3>
                  <p className="text-xs text-indigo-100 font-medium">
                    Modify division name, code, description, and status
                  </p>
                </div>
              </div>
              <button
                onClick={closeEditModal}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Division Code */}
                <div>
                  <label className="block text-xs font-black text-gray-700 mb-1.5">
                    Division Code
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.code}
                    onChange={(e) =>
                      setEditFormData((prev) => ({
                        ...prev,
                        code: e.target.value.toUpperCase()
                      }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-mono font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-xs font-black text-gray-700 mb-1.5">
                    Operational Status
                  </label>
                  <select
                    value={editFormData.status}
                    onChange={(e) =>
                      setEditFormData((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Division Name (Key feature user requested!) */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  Division Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) =>
                    setEditFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Division 1 - Urban Branch"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-bold text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Description / Location */}
              <div>
                <label className="block text-xs font-black text-gray-700 mb-1.5">
                  Branch Description / Location Notes
                </label>
                <textarea
                  rows={3}
                  value={editFormData.description}
                  onChange={(e) =>
                    setEditFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Enter branch description or area covered..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-300 text-gray-900 font-medium text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-bold text-xs hover:bg-gray-100 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DivisionsPage;
