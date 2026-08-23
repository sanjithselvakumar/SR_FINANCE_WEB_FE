import React from "react";
import SearchBar from "../common/SearchBar";

const CustomerSearch = ({
  searchQuery,
  onSearchChange,
  divisionFilter,
  onDivisionChange,
  showDivisionFilter = true,
  placeholder = "Search Customer by Name or ID..."
}) => {
  return (
    <div className="bg-gray-100 p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
      <SearchBar
        value={searchQuery}
        onChange={onSearchChange}
        placeholder={placeholder}
        className="sm:w-80"
      />

      {showDivisionFilter && (
        <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
          <span>Division:</span>
          <select
            value={divisionFilter}
            onChange={(e) => onDivisionChange(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs font-extrabold text-gray-900 focus:outline-none"
          >
            <option value="ALL">All Divisions</option>
            <option value="DIV1">Division 1</option>
            <option value="DIV2">Division 2</option>
          </select>
        </div>
      )}
    </div>
  );
};

export default CustomerSearch;
