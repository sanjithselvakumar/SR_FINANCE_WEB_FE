import React from "react";
import EmptyState from "../common/EmptyState";
import { Users, Eye, Phone, Briefcase, Banknote } from "lucide-react";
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
            <th className="p-3.5">Loan Amount</th>
            <th className="p-3.5 text-center pr-5">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-xs font-bold text-gray-800">
          {customers
            .filter(c => !c.status || c.status.toLowerCase() !== "inactive")
            .sort((a, b) => {
              const numA = parseInt(a.customerId || a.id, 10);
              const numB = parseInt(b.customerId || b.id, 10);
              if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
              return String(a.customerId || a.id || "").localeCompare(String(b.customerId || b.id || ""), undefined, { numeric: true });
            })
            .map((cust) => {
            const custLoans = loans?.filter(
              (l) => (String(l.customerId) === String(cust.rawId || cust.id) ||
                      String(l.customerCode) === String(cust.id || cust.customerId))
            ) || [];

            const activeLoans = custLoans.filter(
              (l) => (l.status === "Active" || l.status === "Overdue") && Number(l.remainingBalance || 0) > 0
            );
            const effectiveLoans = activeLoans.length > 0 ? activeLoans : (custLoans.filter(l => l.status === "Active" || l.status === "Overdue").length > 0 ? custLoans.filter(l => l.status === "Active" || l.status === "Overdue") : custLoans);
            const hasLoans = effectiveLoans.length > 0;
            const combinedTotalPayable = effectiveLoans.reduce((sum, l) => sum + Number(l.totalPayable || 0), 0);
            const combinedRemainingBalance = effectiveLoans.reduce((sum, l) => sum + Number(l.remainingBalance || 0), 0);
            const isMultiLoan = activeLoans.length > 1;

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

              {/* Loan Amount */}
              <td className="p-3.5">
                {hasLoans ? (
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-emerald-700">
                        {formatCurrency(combinedTotalPayable)}
                      </span>
                      {isMultiLoan && (
                        <span className="px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[9px] font-black border border-blue-200">
                          {activeLoans.length} Loans
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-500 font-semibold">
                      Bal: <span className={Number(combinedRemainingBalance) === 0 ? "text-emerald-600 font-extrabold" : "text-rose-600 font-extrabold"}>
                        {formatCurrency(combinedRemainingBalance)}
                      </span>
                    </span>
                  </div>
                ) : (
                  <span className="text-[11px] text-gray-400 font-medium italic">No active loan</span>
                )}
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
