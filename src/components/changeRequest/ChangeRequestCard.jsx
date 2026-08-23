import React from "react";
import { Check, X, Clock, User, FileEdit } from "lucide-react";
import StatusBadge from "../common/StatusBadge";

const ChangeRequestCard = ({ request, isAdmin = false, onApprove, onReject }) => {
  const isPending = request.status === "pending";

  return (
    <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <div>
          <span className="font-mono text-xs font-extrabold text-blue-700">{request.id}</span>
          <h4 className="font-extrabold text-gray-900 text-sm">{request.customerName}</h4>
          <p className="text-[11px] text-gray-500 font-semibold">Customer ID: {request.customerId}</p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      <div className="space-y-2 text-xs font-semibold">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
          <div>
            <span className="text-gray-500 block text-[10px] uppercase font-bold">Field Changed</span>
            <span className="font-extrabold text-gray-900 uppercase">{request.fieldToChange}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-[10px] uppercase font-bold">Requested By</span>
            <span className="font-bold text-gray-800">{request.requestedByName || request.requestedBy}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-[10px] uppercase font-bold">Old Value</span>
            <span className="font-mono font-bold text-rose-700 line-through">{request.oldValue || "N/A"}</span>
          </div>
          <div>
            <span className="text-gray-500 block text-[10px] uppercase font-bold">New Value</span>
            <span className="font-mono font-extrabold text-emerald-700">{request.newValue}</span>
          </div>
        </div>

        <div>
          <span className="text-gray-500 block text-[10px] uppercase font-bold">Reason</span>
          <p className="text-xs text-gray-800 italic bg-gray-50 p-2.5 rounded-xl border border-gray-200 font-semibold">
            "{request.reason}"
          </p>
        </div>
      </div>

      {isAdmin && isPending && (
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
          <button
            onClick={() => onReject && onReject(request.id)}
            className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold transition-all flex items-center gap-1.5"
          >
            <X className="w-4 h-4" />
            <span>Reject</span>
          </button>
          <button
            onClick={() => onApprove && onApprove(request.id)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Approve</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ChangeRequestCard;
