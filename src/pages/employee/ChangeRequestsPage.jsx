import React, { useState } from "react";
import { useChangeRequests } from "../../hooks/useChangeRequests";
import ChangeRequestList from "../../components/changeRequest/ChangeRequestList";
import { FileEdit, Clock } from "lucide-react";

const EmployeeChangeRequestsPage = () => {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const { changeRequests, pendingCount } = useChangeRequests(statusFilter);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            My Submitted Change Requests
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Track status of customer detail change requests submitted to Admin
          </p>
        </div>

        {pendingCount > 0 && (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-extrabold">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>{pendingCount} Pending Review</span>
          </div>
        )}
      </div>

      {/* Status Filter */}
      <div className="bg-gray-100 p-4 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between gap-4">
        <span className="text-xs font-bold text-gray-700">Filter by Status:</span>
        <div className="flex items-center gap-2">
          {["ALL", "pending", "approved", "rejected"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all capitalize ${
                statusFilter === st
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                  : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-300"
              }`}
            >
              {st === "ALL" ? "All" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Change Requests List */}
      <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs">
        <ChangeRequestList requests={changeRequests} isAdmin={false} />
      </div>
    </div>
  );
};

export default EmployeeChangeRequestsPage;
