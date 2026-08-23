import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/formatters";
import {
  FolderOpen,
  Upload,
  Search,
  CheckCircle2,
  Eye,
  FileText,
  Plus,
  Image as ImageIcon,
  ShieldCheck
} from "lucide-react";

const DocumentsPage = () => {
  const { documents, addDocument, customers } = useFinance();
  const { isAdmin } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [docTypeFilter, setDocTypeFilter] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDocData, setNewDocData] = useState({
    customerId: "",
    docType: "Aadhaar Card",
    fileName: "",
    url: ""
  });

  const visibleDocs = documents.filter((doc) => {
    if (docTypeFilter !== "ALL" && doc.docType !== docTypeFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        doc.customerName.toLowerCase().includes(q) ||
        doc.docType.toLowerCase().includes(q) ||
        doc.fileName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === newDocData.customerId);
    if (!cust) {
      alert("Please select a valid customer.");
      return;
    }

    addDocument({
      ...newDocData,
      customerName: cust.name,
      fileName: newDocData.fileName || `${newDocData.docType.toLowerCase().replace(/\s+/g, "_")}_${cust.id}.pdf`,
      url: newDocData.url || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400"
    });

    setIsModalOpen(false);
    setNewDocData({ customerId: "", docType: "Aadhaar Card", fileName: "", url: "" });
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Customer KYC & Legal Document Vault
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Store Customer Photo, Aadhaar, PAN, Loan Agreement, and Signature records
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
        >
          <Upload className="w-4 h-4" />
          <span>Upload New Document</span>
        </button>
      </div>

      {/* Filter and Search Bar in Grey Card */}
      <div className="bg-gray-100 p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by customer name or file type..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-gray-300 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Search className="w-4 h-4 text-blue-600 absolute left-3.5 top-2.5" />
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
          <FolderOpen className="w-4 h-4 text-blue-600" />
          <span>Document Type:</span>
          <select
            value={docTypeFilter}
            onChange={(e) => setDocTypeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white border border-gray-300 text-xs font-extrabold text-gray-900 focus:outline-none"
          >
            <option value="ALL">All Documents</option>
            <option value="Aadhaar Card">Aadhaar Card</option>
            <option value="PAN Card">PAN Card</option>
            <option value="Loan Agreement">Loan Agreement</option>
            <option value="Guarantor ID & Signature">Signature / Guarantor</option>
          </select>
        </div>
      </div>

      {/* DOCUMENT GALLERY GRID IN GREY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {visibleDocs.map((doc) => (
          <div
            key={doc.id}
            className="bg-gray-100 rounded-3xl border border-gray-200 p-4 space-y-3 shadow-xs hover:shadow-md transition-all group"
          >
            <div className="h-40 rounded-2xl bg-white overflow-hidden relative border border-gray-200">
              <img
                src={doc.url}
                alt={doc.docType}
                className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
              />
              <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full bg-blue-600 text-white font-extrabold text-[10px] shadow-sm">
                {doc.status}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-extrabold text-blue-700 uppercase tracking-wider block text-center">
                {doc.docType}
              </span>
              <h4 className="font-extrabold text-gray-900 text-xs mt-0.5 text-center">{doc.customerName}</h4>
              <p className="text-[10px] text-gray-500 font-bold truncate mt-0.5 text-center">{doc.fileName}</p>
            </div>

            <div className="pt-2 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-600 font-bold">
              <span>Uploaded: {formatDate(doc.uploadedDate)}</span>
              <a
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                className="p-1 px-2.5 rounded-lg bg-blue-600 text-white font-extrabold hover:bg-blue-700 transition-all flex items-center gap-1 text-center"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* UPLOAD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-300 p-6 space-y-4">
            <h3 className="font-extrabold text-gray-900 text-base text-center">
              Upload Customer Document
            </h3>

            <form onSubmit={handleUploadSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1 text-gray-800 text-center">
                  Select Customer *
                </label>
                <select
                  value={newDocData.customerId}
                  onChange={(e) => setNewDocData({ ...newDocData, customerId: e.target.value })}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-center focus:outline-none"
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-gray-800 text-center">Document Type</label>
                <select
                  value={newDocData.docType}
                  onChange={(e) => setNewDocData({ ...newDocData, docType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 font-bold text-center focus:outline-none"
                >
                  <option value="Aadhaar Card">Customer Photo</option>
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="PAN Card">PAN Card</option>
                  <option value="Loan Agreement">Loan Agreement Document</option>
                  <option value="Guarantor ID & Signature">Signature / Guarantor Proof</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1 text-gray-800 text-center">File Name</label>
                <input
                  type="text"
                  value={newDocData.fileName}
                  onChange={(e) => setNewDocData({ ...newDocData, fileName: e.target.value })}
                  placeholder="e.g. aadhaar_suresh.pdf"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 text-center focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold mb-1 text-gray-800 text-center">Document Image/File URL</label>
                <input
                  type="url"
                  value={newDocData.url}
                  onChange={(e) => setNewDocData({ ...newDocData, url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-300 text-center focus:outline-none"
                />
              </div>

              <div className="pt-4 flex justify-center gap-2 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-bold text-gray-700 hover:bg-gray-100 text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 text-white font-extrabold shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-900 text-center"
                >
                  Upload & Verify
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentsPage;
