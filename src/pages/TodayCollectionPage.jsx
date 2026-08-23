import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency, formatDate } from "../utils/formatters";
import { CalendarCheck, Printer, CheckCircle2, Search, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

const TodayCollectionPage = () => {
  const { collections, setCurrentReceipt, setIsReceiptOpen, settings } = useFinance();
  const { currentUser, userDivision } = useAuth();
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().split("T")[0];

  const todayCollections = collections.filter(
    (c) => c.division === userDivision && c.collectionDate === todayStr
  );

  const totalCollectedToday = todayCollections.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Today's Field Collections ({formatDate(todayStr)})
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Registered payments for your shift in <span className="font-extrabold text-blue-700">{userDivision}</span>
          </p>
        </div>

        <button
          onClick={() => navigate("/collections")}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Collection</span>
        </button>
      </div>

      {/* Metric summary IN GREY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-600 font-extrabold block">Total Amount Collected Today</span>
            <h2 className="text-3xl font-extrabold text-blue-800 mt-1">
              {formatCurrency(totalCollectedToday)}
            </h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 text-blue-700 flex items-center justify-center">
            <CalendarCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-600 font-extrabold block">Total Receipts Issued</span>
            <h2 className="text-3xl font-extrabold text-gray-900 mt-1">
              {todayCollections.length}
            </h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 text-indigo-700 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* TODAY'S RECEIPTS TABLE IN GREY CARD */}
      <div className="bg-gray-100 rounded-3xl border border-gray-200 shadow-xs overflow-hidden p-2">
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-extrabold text-gray-900 text-base">Receipts Register</h3>
        </div>

        <div className="overflow-x-auto bg-white rounded-2xl border border-gray-200">
          <table className="w-full text-left text-xs text-gray-800">
            <thead className="bg-gray-100 uppercase text-[10px] font-extrabold text-gray-700 border-b border-gray-200">
              <tr>
                <th className="p-3 text-center">Receipt No</th>
                <th className="p-3 text-center">Customer Name</th>
                <th className="p-3 text-center">Loan No</th>
                <th className="p-3 text-center">Amount</th>
                <th className="p-3 text-center">Payment Mode</th>
                <th className="p-3 text-center">Remarks</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 font-bold">
              {todayCollections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-gray-500 font-semibold">
                    No collections recorded yet today. Click "Add New Collection" to start!
                  </td>
                </tr>
              ) : (
                todayCollections.map((col) => (
                  <tr key={col.id} className="hover:bg-gray-50">
                    <td className="p-3 text-center font-mono font-extrabold text-blue-700">
                      {col.receiptNumber}
                    </td>
                    <td className="p-3 text-center font-extrabold text-gray-900">{col.customerName}</td>
                    <td className="p-3 text-center font-mono text-gray-600">{col.loanNumber}</td>
                    <td className="p-3 text-center font-extrabold text-gray-900">
                      {formatCurrency(col.amount)}
                    </td>
                    <td className="p-3 text-center">{col.paymentMethod}</td>
                    <td className="p-3 text-center italic text-gray-500">{col.remarks}</td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => {
                          setCurrentReceipt({ ...col, companyDetails: settings });
                          setIsReceiptOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-extrabold hover:bg-blue-700 transition-all inline-flex items-center justify-center gap-1.5 text-xs text-center"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TodayCollectionPage;
