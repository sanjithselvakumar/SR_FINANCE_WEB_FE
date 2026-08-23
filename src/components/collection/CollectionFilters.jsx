import React from "react";
import { Calendar, User, SlidersHorizontal, RefreshCw } from "lucide-react";
import SearchBar from "../common/SearchBar";

const CollectionFilters = ({
  searchQuery,
  onSearchChange,
  selectedEmployee,
  onEmployeeChange,
  selectedDate,
  onDateChange,
  employees = [],
  isAdmin = true,
  onReset
}) => {
  return (
    <div className="bg-gray-100 p-4 rounded-2xl border border-gray-200 shadow-xs space-y-3">
      <div className="flex flex-col md:flex-row items-center justify-between gap-3">
        <SearchBar
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Filter by receipt, customer, loan..."
          className="md:w-72"
        />

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto text-xs font-bold">
          {/* Date Filter */}
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-gray-300">
            <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="text-gray-700 hidden sm:inline">Date:</span>
            <input
              type="date"
              value={selectedDate || ""}
              onChange={(e) => onDateChange(e.target.value)}
              className="bg-transparent font-extrabold text-gray-900 focus:outline-none cursor-pointer"
            />
          </div>

          {/* Employee Filter (Admin only) */}
          {isAdmin && (
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-gray-300">
              <User className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="text-gray-700 hidden sm:inline">Collector:</span>
              <select
                value={selectedEmployee || "ALL"}
                onChange={(e) => onEmployeeChange(e.target.value)}
                className="bg-transparent font-extrabold text-gray-900 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Staff</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name} ({emp.id})
                  </option>
                ))}
              </select>
            </div>
          )}

          {onReset && (
            <button
              onClick={onReset}
              className="px-3 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold transition-all flex items-center gap-1"
              title="Reset Filters"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CollectionFilters;
