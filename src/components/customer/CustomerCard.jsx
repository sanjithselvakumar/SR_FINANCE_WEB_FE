import React from "react";
import { Phone, Briefcase, Eye } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { formatCurrency } from "../../utils/formatters";

const CustomerCard = ({ customer, onView, onSelect }) => {
  return (
    <div
      onClick={() => onSelect && onSelect(customer)}
      className="p-5 rounded-2xl bg-white border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all space-y-3 cursor-pointer shadow-xs"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={customer.photo}
            alt={customer.name}
            className="w-12 h-12 rounded-xl object-cover ring-2 ring-blue-600 shrink-0"
          />
          <div>
            <h4 className="font-extrabold text-gray-900 text-sm leading-tight">
              {customer.name}
            </h4>
            <span className="font-mono text-[10px] text-blue-700 font-extrabold block">
              {customer.id} &bull; {customer.assignedDivision}
            </span>
          </div>
        </div>
        <StatusBadge status={customer.status} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs text-gray-700 pt-2 border-t border-gray-100 font-semibold">
        <div className="flex items-center gap-1.5 truncate">
          <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="truncate">{customer.mobile}</span>
        </div>
        <div className="flex items-center gap-1.5 truncate">
          <Briefcase className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span className="truncate">{customer.occupation || "N/A"}</span>
        </div>
      </div>

      {onView && (
        <div className="pt-2 flex justify-end">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onView(customer);
            }}
            className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-all flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Details</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default CustomerCard;
