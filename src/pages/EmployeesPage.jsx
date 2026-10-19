import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import {
  Search,
  KeyRound,
  Trash2,
  Edit,
  Users
} from "lucide-react";
import EmployeeFormModal from "../components/forms/EmployeeFormModal";

const EmployeesPage = () => {
  const { employees, resetEmployeePassword, deleteEmployee } = useFinance();
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [employeeToEdit, setEmployeeToEdit] = useState(null);

  const visibleEmployees = employees.filter((emp) => {
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = emp.name?.toLowerCase().includes(q);
      const matchUsername = emp.username?.toLowerCase().includes(q);
      const matchId = emp.id?.toLowerCase().includes(q);
      const matchMobile = emp.mobile?.includes(q);
      return matchName || matchUsername || matchId || matchMobile;
    }
    return true;
  });

  const handleOpenEdit = (emp) => {
    setEmployeeToEdit(emp);
    setIsFormModalOpen(true);
  };

  const handleResetPass = (id, name) => {
    if (confirm(`Reset password for employee ${name} to default ('password123')?`)) {
      resetEmployeePassword(id, "password123");
      alert(`Password for ${name} reset to: password123`);
    }
  };

  const handleDelete = async (id, name) => {
    if (confirm(`Are you sure you want to permanently delete employee "${name}" from the database? This action cannot be undone.`)) {
      const res = await deleteEmployee(id);
      if (res && !res.success) {
        alert(res.message || "Failed to delete employee");
      }
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-slate-50/50 min-h-screen text-gray-900 pb-20 md:pb-8">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight">
            Employee Directory (View Employees)
          </h1>
          <p className="text-xs text-gray-500 font-semibold mt-1">
            Manage staff accounts, division assignments, and access status.
          </p>
        </div>
      </div>

      {/* 2. SEARCH BAR */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search employee name or ID..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold focus:outline-none focus:bg-white focus:ring-2 focus:ring-blue-500"
          />
          <Search className="w-4 h-4 text-blue-600 absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-gray-500">
          <Users className="w-4 h-4 text-blue-600" />
          <span>Total Staff: <strong className="text-gray-900 font-extrabold">{visibleEmployees.length}</strong></span>
        </div>
      </div>

      {/* 3. EMPLOYEE RECORDS (Desktop Table + Mobile Cards) */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-800">
            <thead className="bg-gray-50 uppercase text-[10px] font-extrabold text-gray-600 border-b border-gray-200">
              <tr>
                <th className="p-3.5 text-left">Employee Name</th>
                <th className="p-3.5 text-center">Employee ID</th>
                <th className="p-3.5 text-left">Email</th>
                <th className="p-3.5 text-center">Division</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-semibold">
              {visibleEmployees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-gray-500 font-medium">
                    No employees found.
                  </td>
                </tr>
              ) : (
                visibleEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50 transition-all">
                    <td className="p-3.5 text-left font-extrabold text-gray-900">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={emp.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                          alt={emp.name}
                          className="w-8 h-8 rounded-full object-cover ring-2 ring-blue-600"
                        />
                        <div>
                          <div className="font-extrabold text-gray-900">{emp.name}</div>
                          <div className="text-[10px] text-gray-500 font-mono">@{emp.username}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-3.5 text-center font-mono font-bold text-blue-600">
                      {emp.id}
                    </td>

                    <td className="p-3.5 text-left text-gray-700">
                      {emp.email || `${emp.username}@srfinance.com`}
                    </td>

                    <td className="p-3.5 text-center">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-extrabold border border-blue-200">
                        {emp.division === "ALL" ? "Both Divisions" : emp.division}
                      </span>
                    </td>

                    <td className="p-3.5 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 text-[10px] font-extrabold rounded-md border select-none ${
                          emp.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : "bg-rose-50 text-rose-700 border-rose-300"
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>

                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleResetPass(emp.id, emp.name)}
                          className="p-1.5 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 transition-all"
                          title="Reset Password"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(emp)}
                          className="p-1.5 rounded-lg text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-all"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(emp.id, emp.name)}
                          className="p-1.5 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 transition-all"
                          title="Permanently Delete Employee"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards View */}
        <div className="block md:hidden p-4 space-y-3">
          {visibleEmployees.length === 0 ? (
            <div className="p-8 text-center text-gray-500 font-medium">
              No employees found.
            </div>
          ) : (
            visibleEmployees.map((emp) => (
              <div
                key={emp.id}
                className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={emp.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                      alt={emp.name}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-600"
                    />
                    <div>
                      <h4 className="font-extrabold text-gray-900 text-sm">{emp.name}</h4>
                      <span className="font-mono text-[11px] text-blue-600 font-bold">
                        {emp.id} &bull; {emp.division}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-block px-2 py-0.5 text-[10px] font-extrabold rounded-md border select-none ${
                      emp.status === "Active"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                        : "bg-rose-50 text-rose-700 border-rose-300"
                    }`}
                  >
                    {emp.status}
                  </span>
                </div>

                <div className="text-xs text-gray-600 space-y-1 pt-1 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Email:</span>
                    <span className="font-semibold text-gray-800">{emp.email || `${emp.username}@srfinance.com`}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Phone:</span>
                    <span className="font-bold text-gray-800">{emp.mobile}</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                  <button
                    onClick={() => handleResetPass(emp.id, emp.name)}
                    className="px-2.5 py-1 text-xs font-bold text-amber-700 bg-amber-50 rounded-lg flex items-center gap-1"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Reset Pass</span>
                  </button>
                  <button
                    onClick={() => handleOpenEdit(emp)}
                    className="px-2.5 py-1 text-xs font-bold text-indigo-600 bg-indigo-50 rounded-lg flex items-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDelete(emp.id, emp.name)}
                    className="px-2.5 py-1 text-xs font-bold text-rose-600 bg-rose-50 rounded-lg flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <EmployeeFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        employeeToEdit={employeeToEdit}
      />
    </div>
  );
};

export default EmployeesPage;
