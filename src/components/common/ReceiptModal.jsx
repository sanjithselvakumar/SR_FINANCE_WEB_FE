import React from "react";
import { useFinance } from "../../context/FinanceContext";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import logoImg from "../../assets/logo.png";
import { Printer, X, CheckCircle2 } from "lucide-react";

const ReceiptModal = () => {
  const { currentReceipt, isReceiptOpen, setIsReceiptOpen } = useFinance();

  if (!isReceiptOpen || !currentReceipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8 animate-in zoom-in-95 duration-200">
        {/* Modal Top Bar (Hidden during printing) */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>Collection Saved & Receipt Generated</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>
            <button
              onClick={() => setIsReceiptOpen(false)}
              className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRINTABLE RECEIPT CONTAINER */}
        <div id="printable-receipt" className="p-8 space-y-6 text-slate-800 dark:text-slate-200">
          {/* Receipt Header */}
          <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-5">
            <img
              src={logoImg}
              alt="SR FINANCE Logo"
              className="w-12 h-12 rounded-2xl object-cover mx-auto mb-2 shadow-md ring-2 ring-blue-600/20"
            />
            <h2 className="text-xl font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
              {(currentReceipt.companyDetails?.companyName || "SR FINANCE").replace(/\s*SERVICES\s*/gi, "").trim()}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {currentReceipt.companyDetails?.tagline}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
              {currentReceipt.companyDetails?.address} | Ph: {currentReceipt.companyDetails?.mobile}
            </p>
            <div className="mt-3 inline-block px-4 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold text-xs uppercase tracking-wider">
              OFFICIAL PAYMENT RECEIPT
            </div>
          </div>

          {/* Receipt Meta */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-slate-400 font-medium block">Receipt No:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                {currentReceipt.receiptNumber}
              </span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 font-medium block">Date & Time:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {formatDateTime(currentReceipt.createdAt)}
              </span>
            </div>
          </div>

          {/* Customer & Loan Details */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
              <span className="text-slate-500 font-medium">Customer Name:</span>
              <span className="font-bold text-slate-900 dark:text-white">{currentReceipt.customerName}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
              <span className="text-slate-500 font-medium">Customer ID:</span>
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{currentReceipt.customerId}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
              <span className="text-slate-500 font-medium">Loan Number:</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{currentReceipt.loanNumber}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
              <span className="text-slate-500 font-medium">Payment Mode:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{currentReceipt.paymentMethod}</span>
            </div>
            {currentReceipt.remarks && (
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500 font-medium">Remarks:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300 italic">{currentReceipt.remarks}</span>
              </div>
            )}
          </div>

          {/* Amount Paid Big Highlight */}
          <div className="bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 rounded-2xl p-4 text-center">
            <span className="text-xs text-emerald-700 dark:text-emerald-300 uppercase font-bold tracking-wider block">
              Amount Paid
            </span>
            <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1 block">
              {formatCurrency(currentReceipt.amount)}
            </span>
          </div>

          {/* Signature Block */}
          <div className="pt-6 grid grid-cols-2 gap-4 text-[11px]">
            <div className="text-left">
              <p className="text-slate-400 font-medium">Collected By:</p>
              <p className="font-bold text-slate-800 dark:text-slate-200 mt-1">{currentReceipt.employeeName}</p>
              <p className="text-[10px] text-slate-400">SR Finance Authorized Agent</p>
            </div>
            <div className="text-right">
              <p className="text-slate-400 font-medium">Customer Signature</p>
              <div className="h-8 border-b border-dashed border-slate-300 dark:border-slate-700 mt-2"></div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-6 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3 print:hidden">
          <button
            onClick={() => setIsReceiptOpen(false)}
            className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-300 text-xs hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-xs shadow-md shadow-emerald-600/20 hover:bg-emerald-700 transition-all flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
