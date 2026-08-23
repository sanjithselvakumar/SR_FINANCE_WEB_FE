import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency, formatDate } from "../../utils/formatters";
import StatusBadge from "../common/StatusBadge";
import ChangeRequestFormModal from "../changeRequest/ChangeRequestFormModal";
import { Phone, MapPin, Briefcase, FileEdit, Edit } from "lucide-react";

const CustomerDetails = ({ customer, onEdit }) => {
  const { isAdmin } = useAuth();
  const [isChangeRequestOpen, setIsChangeRequestOpen] = useState(false);

  if (!customer) return null;

  return (
    <div className="space-y-6">
      {/* Top Banner Card */}
      <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src={customer.photo}
            alt={customer.name}
            className="w-20 h-20 rounded-2xl object-cover ring-4 ring-blue-600 shadow-md"
          />
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                {customer.name}
              </h1>
              <StatusBadge status={customer.status} />
            </div>
            <p className="font-mono text-xs font-extrabold text-blue-700 mt-1">
              ID: {customer.id} &bull; Division: {customer.assignedDivision}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-700 font-bold mt-2">
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-blue-600" /> {customer.mobile}
              </span>
              <span className="flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-blue-600" /> {customer.occupation || "N/A"}
              </span>
            </div>
          </div>
        </div>

        {/* Action Button: Edit for Admin vs Request Change for Employee */}
        <div>
          {isAdmin ? (
            <button
              onClick={() => onEdit && onEdit(customer)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white font-extrabold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Customer</span>
            </button>
          ) : (
            <button
              onClick={() => setIsChangeRequestOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 text-center"
            >
              <FileEdit className="w-4 h-4" />
              <span>Request Change</span>
            </button>
          )}
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
          <h3 className="font-extrabold text-gray-900 text-base">Personal & Identity Information</h3>
          <div className="space-y-3 text-xs font-bold text-gray-800">
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Mobile:</span>
              <span className="font-extrabold text-gray-900">{customer.mobile}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Alternate Mobile:</span>
              <span>{customer.alternateMobile || "N/A"}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Aadhaar Card:</span>
              <span className="font-mono">{customer.aadhaar}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">PAN Card:</span>
              <span className="font-mono uppercase">{customer.pan}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Monthly Income:</span>
              <span className="font-extrabold text-blue-700">{formatCurrency(customer.monthlyIncome)}</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
          <h3 className="font-extrabold text-gray-900 text-base">Address & Guarantor Details</h3>
          <div className="space-y-3 text-xs font-bold text-gray-800">
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Guarantor Name:</span>
              <span>{customer.guarantor || "N/A"}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Guarantor Mobile:</span>
              <span>{customer.guarantorMobile || "N/A"}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Joined Date:</span>
              <span>{formatDate(customer.createdAt)}</span>
            </div>
            <div className="py-2">
              <span className="text-gray-600 block mb-1">Residential Address:</span>
              <p className="font-bold text-gray-900 bg-white p-3 rounded-xl border border-gray-200">
                {customer.address}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Change Request Modal for Employee */}
      <ChangeRequestFormModal
        isOpen={isChangeRequestOpen}
        onClose={() => setIsChangeRequestOpen(false)}
        customer={customer}
      />
    </div>
  );
};

export default CustomerDetails;
