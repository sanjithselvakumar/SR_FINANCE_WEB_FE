import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDate, getStatusBadgeClass } from "../utils/formatters";
import {
  ArrowLeft,
  User,
  Phone,
  Briefcase,
  Receipt,
  Edit,
  FileEdit
} from "lucide-react";
import CustomerFormModal from "../components/forms/CustomerFormModal";
import ChangeRequestFormModal from "../components/changeRequest/ChangeRequestFormModal";

const CustomerDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, collections } = useFinance();
  const { isAdmin } = useAuth();

  const customer = customers.find(
    (c) =>
      String(c.id) === String(id) ||
      String(c.customerId) === String(id) ||
      String(c.rawId) === String(id)
  );
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isChangeRequestOpen, setIsChangeRequestOpen] = useState(false);

  if (!customer) {
    return (
      <div className="p-8 text-center space-y-4 bg-white min-h-screen">
        <h2 className="text-xl font-extrabold text-gray-900">Customer Not Found</h2>
        <button
          onClick={() => navigate(isAdmin ? "/customers" : "/employee/customers")}
          className="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl text-xs"
        >
          Back to Customers
        </button>
      </div>
    );
  }

  const customerCollections = collections.filter((col) => {
    if (!col || !customer) return false;

    const colCustId = String(col.customerId ?? col.customer_id ?? "");
    const colCustCode = String(col.customerCode ?? col.customer_code ?? "");
    const colCustName = String(col.customerName ?? col.customer_name ?? "").trim().toLowerCase();

    const targetId = String(customer.id ?? "");
    const targetRawId = String(customer.rawId ?? "");
    const targetCode = String(customer.customerId ?? customer.customer_id ?? "");
    const targetName = String(customer.name ?? "").trim().toLowerCase();

    // Check if ID matches rawId, string id, or customerId code
    if (colCustId && (colCustId === targetId || colCustId === targetRawId || colCustId === targetCode)) {
      return true;
    }

    // Check if customer code matches
    if (colCustCode && (colCustCode === targetId || colCustCode === targetCode || colCustCode === targetRawId)) {
      return true;
    }

    // Check if customer name matches
    if (colCustName && targetName && colCustName === targetName) {
      return true;
    }

    return false;
  });

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Top Nav Back */}
      <button
        onClick={() => navigate(isAdmin ? "/customers" : "/employee/customers")}
        className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-blue-700 transition-all"
      >
        <ArrowLeft className="w-4 h-4 text-blue-600" />
        <span>Back to Customers</span>
      </button>

      {/* CUSTOMER HEADER CARD */}
      <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
              {customer.name}
            </h1>
            <span
              className={`px-3 py-1 text-xs font-bold rounded-full border ${getStatusBadgeClass(
                customer.status
              )}`}
            >
              {customer.status}
            </span>
          </div>
          <p className="font-mono text-xs font-extrabold text-blue-700 mt-1">
            Customer ID: {customer.id} &bull; Division: {customer.assignedDivision}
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

        {/* Action Button: Edit for Admin vs Request Change for Employee */}
        <div>
          {isAdmin ? (
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white font-extrabold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
            >
              <Edit className="w-4 h-4" />
              <span>Edit Customer Details</span>
            </button>
          ) : (
            <button
              onClick={() => setIsChangeRequestOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 text-center"
            >
              <FileEdit className="w-4 h-4" />
              <span>Request Detail Change</span>
            </button>
          )}
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-2 border-b border-gray-200 text-xs font-bold overflow-x-auto pb-1">
        {[
          { id: "overview", label: "Customer Information", icon: User },
          { id: "collections", label: `Collection History (${customerCollections.length})`, icon: Receipt }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white font-extrabold shadow-md shadow-blue-500/20"
                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900 font-bold"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PERSONAL DETAILS OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact & Identity Card */}
          <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
            <h3 className="font-extrabold text-gray-900 text-base">Personal & Identity Details</h3>
            <div className="space-y-3 text-xs font-bold text-gray-800">
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Customer ID:</span>
                <span className="font-mono text-blue-700 font-extrabold">{customer.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Customer Name:</span>
                <span className="font-extrabold text-gray-900">{customer.name}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Mobile Number:</span>
                <span className="font-extrabold text-gray-900">{customer.mobile}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Alternate Mobile:</span>
                <span className="font-bold text-gray-800">{customer.alternateMobile || "N/A"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Aadhaar Card:</span>
                <span className="font-mono font-extrabold text-gray-900">{customer.aadhaar || "N/A"}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Assigned Division:</span>
                <span className="font-extrabold text-blue-700">{customer.assignedDivision}</span>
              </div>
            </div>
          </div>

          {/* Address & Registration Card */}
          <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
            <h3 className="font-extrabold text-gray-900 text-base">Address & Registration Details</h3>
            <div className="space-y-3 text-xs font-bold text-gray-800">
              <div className="flex justify-between py-2 border-b border-gray-200">
                <span className="text-gray-600">Registration Date:</span>
                <span className="font-bold text-gray-800">{formatDate(customer.createdAt)}</span>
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
      )}

      {/* TAB 2: COLLECTION HISTORY */}
      {activeTab === "collections" && (
        <div className="bg-gray-100 rounded-3xl border border-gray-200 p-6 space-y-4 shadow-xs">
          <h3 className="font-extrabold text-gray-900 text-base">Collection History</h3>
          <div className="overflow-x-auto bg-white rounded-2xl border border-gray-200 p-2">
            <table className="w-full text-left text-xs text-gray-800">
              <thead className="bg-gray-100 uppercase text-[10px] font-extrabold text-gray-700 border-b border-gray-200">
                <tr>
                  <th className="p-3 text-center">Receipt No</th>
                  <th className="p-3 text-center">Date</th>
                  <th className="p-3 text-center">Amount Paid</th>
                  <th className="p-3 text-center">Payment Method</th>
                  <th className="p-3 text-center">Collector</th>
                  <th className="p-3 text-center">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 font-bold">
                {customerCollections.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500 font-semibold">
                      No collections recorded for this customer yet.
                    </td>
                  </tr>
                ) : (
                  customerCollections.map((col, idx) => (
                    <tr key={col.id || col.collectionId || col.receiptNumber || idx}>
                      <td className="p-3 text-center font-mono text-blue-700">
                        {col.receiptNumber || col.receipt_number || col.collectionId || "—"}
                      </td>
                      <td className="p-3 text-center">
                        {formatDate(col.collectionDate || col.collection_date)}
                      </td>
                      <td className="p-3 text-center font-extrabold text-gray-900">
                        {formatCurrency(col.amount)}
                      </td>
                      <td className="p-3 text-center">
                        {col.paymentMethod || col.payment_method || "Cash"}
                      </td>
                      <td className="p-3 text-center text-gray-600">
                        {col.employeeName || col.employee_name || "—"}
                      </td>
                      <td className="p-3 text-center italic text-gray-500">
                        {col.remarks || col.notes || "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Admin Edit Modal */}
      <CustomerFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        customerToEdit={customer}
      />

      {/* Employee Change Request Modal */}
      <ChangeRequestFormModal
        isOpen={isChangeRequestOpen}
        onClose={() => setIsChangeRequestOpen(false)}
        customer={customer}
      />
    </div>
  );
};

export default CustomerDetailPage;
