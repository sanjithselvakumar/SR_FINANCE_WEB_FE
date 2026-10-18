import React from "react";
import { Trash2, User, Pencil } from "lucide-react";
import { formatCurrency, formatDate } from "../../utils/formatters";

const CollectionCard = ({ collection, onEdit, onDelete, isAdmin = false }) => {
  return (
    <div className="p-4 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-3">
      <div className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
        <span className="font-mono text-xs font-extrabold text-blue-700">
          {collection.receiptNumber}
        </span>
        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 text-[10px] font-extrabold border border-blue-200">
          {collection.division}
        </span>
      </div>

      <div className="space-y-1">
        <h4 className="font-extrabold text-gray-900 text-sm">{collection.customerName}</h4>
        <p className="text-[11px] text-gray-500 font-mono">Loan: {collection.loanNumber}</p>
      </div>

      <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-100 font-bold">
        <div>
          <span className="text-gray-500 text-[10px] block font-semibold">Amount Collected</span>
          <span className="text-base font-extrabold text-gray-900">{formatCurrency(collection.amount)}</span>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-gray-500 block">{formatDate(collection.collectionDate)}</span>
          <span className="text-[10px] text-blue-700 font-extrabold uppercase">{collection.paymentMethod}</span>
        </div>
      </div>

      {collection.remarks && (
        <p className="text-[11px] text-gray-500 italic bg-gray-50 p-2 rounded-lg border border-gray-200">
          "{collection.remarks}"
        </p>
      )}

      <div className="flex items-center justify-between text-[11px] text-gray-500 font-semibold pt-1">
        <span className="flex items-center gap-1">
          <User className="w-3 h-3 text-blue-600" /> {collection.employeeName}
        </span>

        <div className="flex items-center gap-1.5">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(collection)}
              className="px-2.5 py-1 rounded-xl text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-extrabold active:scale-95"
              title="Edit Collection Amount"
            >
              <Pencil className="w-3.5 h-3.5 text-blue-600" />
              <span>Edit</span>
            </button>
          )}

          {isAdmin && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(collection.id)}
              className="p-1 rounded-lg text-rose-700 bg-rose-50 hover:bg-rose-100 transition-all cursor-pointer"
              title="Delete Collection"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CollectionCard;
