import React, { useState } from "react";
import { useCollections } from "../../hooks/useCollections";
import CollectionList from "../../components/collection/CollectionList";
import SearchBar from "../../components/common/SearchBar";
import { formatCurrency } from "../../utils/formatters";
import { Calendar } from "lucide-react";

const MyCollectionsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [dateFilterMode, setDateFilterMode] = useState("ALL"); // ALL, TODAY, YESTERDAY, CUSTOM

  const getTodayStr = () => new Date().toISOString().split("T")[0];
  const getYesterdayStr = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split("T")[0];
  };

  const { collections, todaysTotal, grandTotal } =
    useCollections({ searchQuery, selectedDate });

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            My Collection Records
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Historical log of all collections recorded by you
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
          isAdmin={false}
        />
      </div>
    </div>
  );
};

export default MyCollectionsPage;
