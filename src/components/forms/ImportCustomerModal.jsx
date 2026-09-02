import React, { useState } from "react";
import { useFinance } from "../../context/FinanceContext";
import {
  X,
  FileSpreadsheet,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  RefreshCw
} from "lucide-react";
import {
  downloadCustomerImportTemplate,
  parseCustomerExcelFile
} from "../../utils/excelUtils";

const ImportCustomerModal = ({ isOpen, onClose }) => {
  const { addCustomer } = useFinance();

  const [selectedFile, setSelectedFile] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [parseError, setParseError] = useState("");
  const [importSummary, setImportSummary] = useState(null);

  if (!isOpen) return null;

  const handleReset = () => {
    setSelectedFile(null);
    setParsedRows([]);
    setIsParsing(false);
    setIsImporting(false);
    setParseError("");
    setImportSummary(null);
  };

  const handleCloseModal = () => {
    handleReset();
    onClose();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setParseError("");
    setImportSummary(null);
    setIsParsing(true);

    try {
      const results = await parseCustomerExcelFile(file);
      setParsedRows(results);
    } catch (err) {
      setParseError(err.message || "Failed to process the uploaded spreadsheet file.");
      setParsedRows([]);
    } finally {
      setIsParsing(false);
    }
  };

  const validRows = parsedRows.filter((r) => r.isValid);
  const invalidRowsCount = parsedRows.length - validRows.length;

  const runImportOnRows = async (rowsToProcess) => {
    setIsImporting(true);
    setParseError("");
    let successCount = 0;
    let failCount = 0;
    const errorsList = [];
    const failedRowsList = [];

    for (const row of rowsToProcess) {
      try {
        const res = await addCustomer(row.data);
        if (res && res.success) {
          successCount++;
        } else {
          failCount++;
          const msg = res?.message || "Import rejected by server";
          errorsList.push(`Row ${row.rowIndex} (${row.data.name}): ${msg}`);
          failedRowsList.push({ row, errorMsg: msg });
        }
      } catch (err) {
        failCount++;
        const msg = err.message || "Import failed";
        errorsList.push(`Row ${row.rowIndex} (${row.data.name}): ${msg}`);
        failedRowsList.push({ row, errorMsg: msg });
      }
    }

    setIsImporting(false);
    return { successCount, failCount, errorsList, failedRowsList };
  };

  const handleImportCustomers = async () => {
    if (validRows.length === 0) return;

    const result = await runImportOnRows(validRows);

    setImportSummary({
      totalProcessed: validRows.length,
      successCount: result.successCount,
      failCount: result.failCount,
      errorsList: result.errorsList,
      failedRowsList: result.failedRowsList
    });
  };

  const handleRetryFailed = async () => {
    if (!importSummary || !importSummary.failedRowsList || importSummary.failedRowsList.length === 0) return;

    const rowsToRetry = importSummary.failedRowsList.map((f) => f.row);
    const result = await runImportOnRows(rowsToRetry);

    setImportSummary((prev) => ({
      totalProcessed: prev.totalProcessed,
      successCount: prev.successCount + result.successCount,
      failCount: result.failCount,
      errorsList: result.errorsList,
      failedRowsList: result.failedRowsList
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-gray-300 overflow-hidden my-auto max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gray-100 border-b border-gray-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 text-gray-900 font-extrabold text-base">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3>Import Customers from Excel / CSV</h3>
              <p className="text-[11px] text-gray-500 font-medium">
                Admin tool for bulk registering customer records
              </p>
            </div>
          </div>
          <button
            onClick={handleCloseModal}
            className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-200 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">

          {/* Download Template Banner */}
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div>
              <h4 className="font-extrabold text-blue-900 text-sm">Need the Standard Excel Format?</h4>
              <p className="text-blue-700 font-medium text-xs mt-0.5">
                Download our sample template with pre-formatted column headers for smooth importing.
              </p>
            </div>
            <button
              onClick={downloadCustomerImportTemplate}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold shadow-sm transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Template</span>
            </button>
          </div>

          {/* File Upload Zone */}
          {!importSummary && (
            <div className="space-y-2">
              <label className="block font-extrabold text-gray-800 text-xs">
                Select or Drop Customer Excel Sheet (.xlsx, .xls, .csv):
              </label>
              <div className="border-2 border-dashed border-gray-300 hover:border-blue-500 bg-gray-50 hover:bg-blue-50/40 transition-all rounded-2xl p-6 text-center cursor-pointer relative">
                <input
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="flex flex-col items-center justify-center gap-2">
                  <div className="p-3 bg-white rounded-full shadow-xs text-blue-600">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="font-extrabold text-gray-800 text-sm">
                    {selectedFile ? selectedFile.name : "Click to browse or drag Excel file here"}
                  </div>
                  <span className="text-gray-500 font-medium text-[11px]">
                    Supported formats: XLSX, XLS, CSV
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Parse Error Message */}
          {parseError && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>{parseError}</div>
            </div>
          )}

          {/* Parsing Spinner */}
          {isParsing && (
            <div className="p-8 text-center space-y-2">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
              <p className="font-extrabold text-gray-700 text-xs">Parsing Excel spreadsheet data...</p>
            </div>
          )}

          {/* Import Summary Results Screen */}
          {importSummary && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    <h4 className="font-extrabold text-base">Bulk Import Summary</h4>
                  </div>
                  {importSummary.failedRowsList?.length > 0 && (
                    <button
                      type="button"
                      onClick={handleRetryFailed}
                      disabled={isImporting}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs transition-all flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      {isImporting ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Retrying...</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Retry Failed ({importSummary.failedRowsList.length})</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <p className="font-semibold text-xs text-emerald-800">
                  Successfully imported <span className="font-extrabold text-emerald-950">{importSummary.successCount}</span> of {importSummary.totalProcessed} customer records.
                </p>

                {importSummary.failCount > 0 && (
                  <p className="font-extrabold text-rose-700 text-xs mt-1">
                    {importSummary.failCount} record(s) were not imported yet. Click "Retry Failed" to attempt re-adding them.
                  </p>
                )}
              </div>

              {importSummary.errorsList.length > 0 && (
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 space-y-2 max-h-48 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <h5 className="font-extrabold text-rose-700 uppercase tracking-wider text-[10px]">
                      Import Exceptions Log ({importSummary.errorsList.length})
                    </h5>
                    {importSummary.failedRowsList?.length > 0 && (
                      <button
                        type="button"
                        onClick={handleRetryFailed}
                        disabled={isImporting}
                        className="text-xs font-extrabold text-rose-600 hover:text-rose-800 underline flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retry All Failed Rows</span>
                      </button>
                    )}
                  </div>
                  <ul className="space-y-1 font-mono text-[11px] text-gray-700">
                    {importSummary.errorsList.map((err, idx) => (
                      <li key={idx}>&bull; {err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Preview Table */}
          {!isParsing && parsedRows.length > 0 && !importSummary && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-2">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-blue-600" />
                  <h4 className="font-extrabold text-gray-900 text-sm">
                    Spreadsheet Preview ({parsedRows.length} Rows Found)
                  </h4>
                </div>
                <div className="flex items-center gap-2 text-xs font-extrabold">
                  <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-lg">
                    Valid: {validRows.length}
                  </span>
                  {invalidRowsCount > 0 && (
                    <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 rounded-lg">
                      Invalid: {invalidRowsCount}
                    </span>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto max-h-60 rounded-xl border border-gray-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-100 uppercase text-[10px] font-extrabold text-gray-600 sticky top-0 border-b border-gray-200">
                    <tr>
                      <th className="p-2.5 text-center">Row</th>
                      <th className="p-2.5">Customer ID</th>
                      <th className="p-2.5">Name</th>
                      <th className="p-2.5">Phone</th>
                      <th className="p-2.5 text-center">Division</th>
                      <th className="p-2.5">Address</th>
                      <th className="p-2.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-semibold text-gray-800">
                    {parsedRows.map((row) => (
                      <tr
                        key={row.rowIndex}
                        className={row.isValid ? "hover:bg-gray-50" : "bg-rose-50/40 hover:bg-rose-50/80"}
                      >
                        <td className="p-2.5 text-center font-mono text-gray-500">{row.rowIndex}</td>
                        <td className="p-2.5 font-mono font-bold text-blue-700">
                          {row.data.customerId || "—"}
                        </td>
                        <td className="p-2.5 font-extrabold text-gray-900">{row.data.name || "—"}</td>
                        <td className="p-2.5">{row.data.phone || "—"}</td>
                        <td className="p-2.5 text-center">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-extrabold">
                            {row.data.division}
                          </span>
                        </td>
                        <td className="p-2.5 text-gray-600 truncate max-w-xs">{row.data.address || "—"}</td>
                        <td className="p-2.5 text-center">
                          {row.isValid ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 text-[11px] font-extrabold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Ready</span>
                            </span>
                          ) : (
                            <span
                              title={row.errorReason}
                              className="inline-flex items-center gap-1 text-rose-600 text-[11px] font-extrabold"
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>{row.errorReason}</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-gray-100 border-t border-gray-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleCloseModal}
            className="px-5 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-200 transition-all cursor-pointer"
          >
            {importSummary ? "Close" : "Cancel"}
          </button>

          {importSummary ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-200 transition-all cursor-pointer text-xs"
              >
                Import Another File
              </button>
              {importSummary.failedRowsList?.length > 0 && (
                <button
                  type="button"
                  onClick={handleRetryFailed}
                  disabled={isImporting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-700 hover:to-red-800 text-white font-extrabold shadow-md shadow-rose-500/20 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer text-xs"
                >
                  {isImporting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Retrying...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      <span>Retry Failed Records ({importSummary.failedRowsList.length})</span>
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {parsedRows.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 font-bold text-gray-600 hover:bg-gray-200 transition-all cursor-pointer"
                >
                  Clear File
                </button>
              )}
              <button
                type="button"
                onClick={handleImportCustomers}
                disabled={validRows.length === 0 || isImporting}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isImporting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Importing...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Import {validRows.length} Customers</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ImportCustomerModal;
