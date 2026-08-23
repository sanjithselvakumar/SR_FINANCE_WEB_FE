import React from "react";
import { Phone, Mail, KeyRound, Edit, Trash2 } from "lucide-react";
import StatusBadge from "../common/StatusBadge";

const EmployeeCard = ({
  employee,
  onEdit,
  onResetPassword,
  onToggleStatus,
  onDelete
}) => {
  return (
    <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-xs space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src={employee.avatar}
            alt={employee.name}
            className="w-12 h-12 rounded-xl object-cover ring-2 ring-blue-600 shrink-0"
          />
          <div>
            <h4 className="font-extrabold text-gray-900 text-sm leading-tight">
              {employee.name}
            </h4>
            <span className="font-mono text-[10px] text-blue-700 font-extrabold">
              {employee.id} &bull; @{employee.username}
            </span>
          </div>
        </div>

        <button
          onClick={() => onToggleStatus && onToggleStatus(employee.id)}
          className="cursor-pointer"
          title="Click to toggle active status"
        >
          <StatusBadge status={employee.status} />
        </button>
      </div>

      <div className="space-y-1 text-xs text-gray-700 font-semibold pt-2 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Role:</span>
          <span className="font-extrabold text-blue-800 uppercase">{employee.role}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-500">Assigned Division:</span>
          <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 text-[10px] font-extrabold border border-blue-200">
            {employee.division === "ALL" ? "Both Divisions" : employee.division}
          </span>
        </div>
        <div className="flex items-center gap-1.5 pt-1">
          <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span>{employee.mobile}</span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-gray-100">
        <button
          onClick={() => onResetPassword && onResetPassword(employee.id, employee.name)}
          className="p-1.5 rounded-lg text-amber-800 bg-amber-50 hover:bg-amber-100 transition-all text-xs font-bold flex items-center gap-1"
          title="Reset Password"
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Reset Pass</span>
        </button>

        <button
          onClick={() => onEdit && onEdit(employee)}
          className="p-1.5 rounded-lg text-blue-800 bg-blue-50 hover:bg-blue-100 transition-all text-xs font-bold flex items-center gap-1"
          title="Edit Employee"
        >
          <Edit className="w-3.5 h-3.5" />
          <span>Edit</span>
        </button>

        <button
          onClick={() => onDelete && onDelete(employee.id, employee.name)}
          className="p-1.5 rounded-lg text-rose-800 bg-rose-50 hover:bg-rose-100 transition-all text-xs font-bold"
          title="Delete Employee"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default EmployeeCard;
