import React, { useState } from "react";
import { useCollections } from "../../hooks/useCollections";
import { useAuth } from "../../context/AuthContext";
import CollectionList from "../../components/collection/CollectionList";
import SearchBar from "../../components/common/SearchBar";
import { formatCurrency } from "../../utils/formatters";
import { Calendar, Pencil, X, Save, CheckCircle2 } from "lucide-react";

const MyCollectionsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [dateFilterMode, setDateFilterMode] = useState("ALL"); // ALL, TODAY, YESTERDAY, CUSTOM

  const { isAdmin } = useAuth();

  const getTodayStr = () => new Date().toISOString().split("T")[0];
  const getYesterdayStr = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split("T")[0];
  };

  const { collections, todaysTotal, grandTotal, updateCollection, deleteCollection } =
    useCollections({ searchQuery, selectedDate });

  // Edit Collection State
  const [editingCollection, setEditingCollection] = useState(null);
  const [editAmount, setEditAmount] = useState("");
  const [editPaymentMethod, setEditPaymentMethod] = useState("Cash");
  const [editRemarks, setEditRemarks] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const handleOpenEdit = (col) => {
    setEditingCollection(col);
    setEditAmount(String(col.amount || ""));
    setEditPaymentMethod(col.paymentMethod || "Cash");
    setEditRemarks(col.remarks || col.notes || "");
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingCollection || !editAmount || Number(editAmount) <= 0) {
      alert("Please enter a valid collection amount greater than 0.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await updateCollection(editingCollection.id, {
        amount: Number(editAmount),
        paymentMethod: editPaymentMethod,
        remarks: editRemarks
      });

      if (res && res.success !== false) {
        setToastMessage("Collection amount updated successfully!");
        setTimeout(() => setToastMessage(""), 3500);
      }
      setEditingCollection(null);
    } catch (err) {
      console.error("Failed to update collection:", err);
      alert("Failed to update collection amount. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-extrabold animate-in fade-in slide-in-from-top-3 border border-emerald-500">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            My Collection Records
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Historical log of collections — Click "Edit" on any record to adjust collection amount
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-blue-50 px-4 py-2 rounded-xl border border-blue-200 text-xs">
            <span className="text-gray-600 block font-bold text-[10px]">Today's Total:</span>
            <span className="font-extrabold text-blue-700 text-sm">{formatCurrency(todaysTotal)}</span>
          </div>
          <div className="bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-200 text-xs">
            <span className="text-gray-600 block font-bold text-[10px]">Total Logged:</span>
            <span className="font-extrabold text-indigo-700 text-sm">{formatCurrency(grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* Search & Date Quick Filters */}
      <div className="bg-gray-100 p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search customer or loan..."
          className="md:w-72"
        />

        {/* Date Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold w-full md:w-auto">
          <span className="text-gray-600 hidden sm:inline mr-1">Date Filter:</span>

          {/* All */}
          <button
            onClick={() => {
              setDateFilterMode("ALL");
              setSelectedDate("");
            }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              dateFilterMode === "ALL"
                ? "bg-blue-600 text-white shadow-xs font-extrabold"
                : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-300"
            }`}
          >
            All
          </button>

          {/* Today */}
          <button
            onClick={() => {
              setDateFilterMode("TODAY");
              setSelectedDate(getTodayStr());
            }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              dateFilterMode === "TODAY"
                ? "bg-blue-600 text-white shadow-xs font-extrabold"
                : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-300"
            }`}
          >
            Today
          </button>

          {/* Yesterday */}
          <button
            onClick={() => {
              setDateFilterMode("YESTERDAY");
              setSelectedDate(getYesterdayStr());
            }}
            className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              dateFilterMode === "YESTERDAY"
                ? "bg-blue-600 text-white shadow-xs font-extrabold"
                : "bg-white text-gray-700 hover:bg-gray-200 border border-gray-300"
            }`}
          >
            Yesterday
          </button>

          {/* Custom Date Input */}
          <div
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl border transition-all ${
              dateFilterMode === "CUSTOM"
                ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                : "bg-white text-gray-700 border-gray-300"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setDateFilterMode("CUSTOM");
                setSelectedDate(e.target.value);
              }}
              className="bg-transparent text-xs font-extrabold focus:outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Collection List */}
      <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs">
        <CollectionList
          collections={collections}
          onEdit={handleOpenEdit}
          onDelete={isAdmin ? deleteCollection : undefined}
          isAdmin={isAdmin}
        />
      </div>

      {/* EDIT COLLECTION MODAL */}
      {editingCollection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-300 overflow-hidden my-auto animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-6 py-4 bg-gray-100 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-gray-900 font-extrabold text-base">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <Pencil className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-gray-900 text-sm leading-tight">Edit Collection</h3>
                  <p className="text-[10px] text-gray-500 font-bold">Update collection amount or details</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCollection(null)}
                className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-200 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs font-bold text-gray-800">
              {/* Customer & Loan Info Card */}
              <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-2xl space-y-1.5">
                <div className="flex items-center justify-between text-gray-900">
                  <span className="font-extrabold text-sm text-blue-950">{editingCollection.customerName}</span>
                  <span className="font-mono text-xs font-extrabold bg-blue-200 text-blue-900 px-2 py-0.5 rounded-md">
                    {editingCollection.customerCode || editingCollection.customerId}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-gray-600 font-semibold pt-1 border-t border-blue-200/50">
                  <span>Loan: <strong className="font-mono font-bold text-gray-800">{editingCollection.loanNumber}</strong></span>
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-extrabold uppercase">
                    {editingCollection.division}
                  </span>
                </div>
              </div>

              {/* Amount */}
              <div className="space-y-1.5">
                <label className="block font-extrabold text-gray-700">
                  Collection Amount (₹) <span className="text-rose-600">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  placeholder="Enter collection amount"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-extrabold text-base text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-1.5">
                <label className="block font-extrabold text-gray-700">Payment Method</label>
                <select
                  value={editPaymentMethod}
                  onChange={(e) => setEditPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer text-xs"
                >
                  <option value="Cash">Cash</option>
                  <option value="GPay">GPay</option>
                </select>
              </div>

              {/* Remarks */}
              <div className="space-y-1.5">
                <label className="block font-extrabold text-gray-700">Remarks / Notes</label>
                <input
                  type="text"
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  placeholder="e.g. Adjusted installment amount"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                />
              </div>

              {/* Buttons */}
              <div className="pt-4 flex justify-end gap-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditingCollection(null)}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 transition-all text-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSubmitting ? "Updating..." : "Update Amount"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCollectionsPage;
