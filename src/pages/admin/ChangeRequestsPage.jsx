import React, { useState } from "react";
import { useChangeRequests } from "../../hooks/useChangeRequests";
import ChangeRequestList from "../../components/changeRequest/ChangeRequestList";
import { FileEdit, SlidersHorizontal, CheckCircle2, Clock } from "lucide-react";

const AdminChangeRequestsPage = () => {
  const [statusFilter, setStatusFilter] = useState("pending");
  const { changeRequests, pendingCount, approveChangeRequest, rejectChangeRequest } =
    useChangeRequests(statusFilter);

  const handleApprove = (requestId) => {
    if (confirm("Approve this customer change request and update customer record?")) {
      approveChangeRequest(requestId);
    }
  };

  const handleReject = (requestId) => {
    if (confirm("Reject this change request? Customer record will remain unchanged.")) {
      rejectChangeRequest(requestId);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Customer Change Requests
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Review, approve, or reject employee requests for updating customer phone numbers and addresses
          </p>
        </div>

        {pendingCount > 0 && (
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-extrabold animate-pulse">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>{pendingCount} Pending Approval</span>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="bg-gray-100 p-4 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-bold">
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          <span>Status Filter:</span>
        </div>

        <div className="flex items-center gap-2">
          {["pending", "approved", "rejected", "ALL"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all capitalize ${
                statusFilter === st
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                  : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-300"
              }`}
            >
              {st === "ALL" ? "All Requests" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Change Requests List */}
      <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs">
        <ChangeRequestList
          requests={changeRequests}
          isAdmin={true}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      </div>
    </div>
  );
};

export default AdminChangeRequestsPage;
