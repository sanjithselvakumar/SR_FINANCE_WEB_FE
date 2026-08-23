import React, { useState } from "react";
import { useCollections } from "../../hooks/useCollections";
import CollectionList from "../../components/collection/CollectionList";
import SearchBar from "../../components/common/SearchBar";
import { Receipt, CalendarCheck } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";

const MyCollectionsPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const { collections, todaysTotal, grandTotal, setCurrentReceipt, setIsReceiptOpen } =
    useCollections({ searchQuery });

  const handlePrint = (col) => {
    setCurrentReceipt(col);
    setIsReceiptOpen(true);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            My Collection Records
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Historical log of all payment receipts recorded by you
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

      <div className="bg-gray-100 p-4 rounded-2xl border border-gray-200 shadow-xs">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search receipt, customer name or loan number..."
          className="md:w-80"
        />
      </div>

      <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs">
        <CollectionList
          collections={collections}
          onPrint={handlePrint}
          isAdmin={false}
        />
      </div>
    </div>
  );
};

export default MyCollectionsPage;
