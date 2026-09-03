import React from "react";
import EmptyState from "../common/EmptyState";
import { Users, Eye, Phone, Briefcase, UserCheck, Banknote } from "lucide-react";
import { useFinance } from "../../context/FinanceContext";
import { formatCurrency } from "../../utils/formatters";

const CustomerList = ({ customers, onViewCustomer, onSelectCustomer }) => {
  const { loans } = useFinance();
  if (!customers || customers.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No Customers Found"
        message="No customer records match your current filter or search criteria."
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-200 shadow-xs bg-white">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-gray-100/80 border-b border-gray-200 text-[11px] font-extrabold text-gray-700 uppercase tracking-wider">
            <th className="p-3.5 pl-5">Customer Info</th>
            <th className="p-3.5">Mobile Number</th>
            <th className="p-3.5">Occupation</th>
            <th className="p-3.5">Division</th>
            <th className="p-3.5">Loan Amount</th>
            <th className="p-3.5">Assigned Employee</th>
            <th className="p-3.5 text-center pr-5">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-xs font-bold text-gray-800">
          {customers.map((cust) => {
            const activeLoan = loans?.find(
              (l) => (l.customerId === cust.rawId || l.customerCode === cust.id || l.customerCode === cust.customerId) && 
                     (l.status === "Active" || l.status === "Overdue")
            );

            return (
            <tr
              key={cust.id}
              onClick={() => onSelectCustomer && onSelectCustomer(cust)}
              className="hover:bg-blue-50/60 transition-colors cursor-pointer"
            >
              {/* Customer Info */}
              <td className="p-3.5 pl-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-extrabold flex items-center justify-center text-sm shadow-xs shrink-0">
                    {cust.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-gray-900 text-xs leading-tight">
                      {cust.name}
                    </h4>
                    <span className="font-mono text-[10px] text-blue-700 font-extrabold block mt-0.5">
                      {cust.id}
                    </span>
                  </div>
                </div>
              </td>

              {/* Mobile Number */}
              <td className="p-3.5">
                <div className="flex items-center gap-1.5 text-gray-900">
                  <Phone className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>{cust.mobile}</span>
                </div>
                {cust.altMobile && (
                  <span className="text-[10px] text-gray-500 font-semibold block pl-5">
                    Alt: {cust.altMobile}
                  </span>
                )}
              </td>

              {/* Occupation */}
              <td className="p-3.5">
                <div className="flex items-center gap-1.5 text-gray-700">
                  <Briefcase className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                  <span>{cust.occupation || "N/A"}</span>
                </div>
              </td>

              {/* Division */}
              <td className="p-3.5">
                <span className="px-2.5 py-1 rounded-lg bg-blue-100 text-blue-800 font-extrabold text-[11px]">
                  {cust.assignedDivision || "DIV1"}
                </span>
              </td>

              {/* Loan Amount */}
              <td className="p-3.5">
                {activeLoan ? (
                  <div className="flex flex-col">
                    <span className="font-extrabold text-emerald-700">{formatCurrency(activeLoan.totalPayable)}</span>
                    <span className="text-[10px] text-gray-500 font-semibold">Bal: <span className="text-rose-600">{formatCurrency(activeLoan.remainingBalance)}</span></span>
                  </div>
                ) : (
                  <span className="text-[11px] text-gray-400 font-medium italic">No active loan</span>
                )}
              </td>

              {/* Assigned Employee */}
              <td className="p-3.5">
                <div className="flex items-center gap-1.5 text-gray-700">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{cust.assignedEmployee || "Unassigned"}</span>
                </div>
              </td>

              {/* Action */}
              <td className="p-3.5 pr-5 text-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onViewCustomer) onViewCustomer(cust);
                    else if (onSelectCustomer) onSelectCustomer(cust);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 font-extrabold hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center gap-1.5 text-xs mx-auto shadow-2xs cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View</span>
                </button>
              </td>
            </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CustomerList;
