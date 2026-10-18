import React, { useState } from "react";
import { useFinance } from "../context/FinanceContext";
import {
  Building,
  Sliders,
  Percent,
  Database,
  MessageSquare,
  Save,
  Download,
  CheckCircle2
} from "lucide-react";

const SettingsPage = () => {
  const { settings, updateSettings, exportDatabaseBackup } = useFinance();

  const [formData, setFormData] = useState({
    companyName: settings.companyName || "",
    tagline: settings.tagline || "",
    mobile: settings.mobile || "",
    email: settings.email || "",
    address: settings.address || "",
    div1Name: settings.divisions?.[0]?.name || "Division 1 - Urban Branch",
    div2Name: settings.divisions?.[1]?.name || "Division 2 - Metro Branch",
    defaultInterestRate: settings.defaultInterestRate || 12,
    receiptPrefix: settings.receiptPrefix || "SRF-REC-",
    smsAlertsEnabled: settings.smsAlertsEnabled ?? true,
    smsApiKey: settings.smsApiKey || ""
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings({
      companyName: formData.companyName,
      companyLogo: settings.companyLogo,
      tagline: formData.tagline,
      mobile: formData.mobile,
      email: formData.email,
      address: formData.address,
      divisions: (settings.divisions || []).length > 2
        ? [
            { ...(settings.divisions[0] || {}), id: "DIV1", name: formData.div1Name },
            { ...(settings.divisions[1] || {}), id: "DIV2", name: formData.div2Name },
            ...settings.divisions.slice(2)
          ]
        : [
            { ...(settings.divisions?.[0] || {}), id: "DIV1", name: formData.div1Name },
            { ...(settings.divisions?.[1] || {}), id: "DIV2", name: formData.div2Name }
          ],
      defaultInterestRate: Number(formData.defaultInterestRate),
      receiptPrefix: formData.receiptPrefix,
      smsAlertsEnabled: formData.smsAlertsEnabled,
      smsApiKey: formData.smsApiKey,
      lastUpdated: new Date().toISOString()
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-5xl mx-auto bg-white min-h-screen text-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            System Configurations & Settings
          </h1>
          <p className="text-xs text-gray-600 font-semibold mt-1">
            Configure company identity, divisions, default interest rates, receipt numbering, and database backups
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 font-extrabold text-xs border border-blue-200">
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
            <span>Settings Saved!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-xs text-gray-800 font-bold">
        {/* 1. COMPANY DETAILS IN GREY CARD */}
        <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
            <Building className="w-5 h-5 text-blue-600" />
            <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">
              Company Identity & Branding
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold mb-1 text-gray-700">Company Name</label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-extrabold text-gray-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">Company Tagline</label>
              <input
                type="text"
                name="tagline"
                value={formData.tagline}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">Contact Phone</label>
              <input
                type="text"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">Support Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1 text-gray-700">Corporate Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 focus:outline-none"
            />
          </div>
        </div>

        {/* 2. FINANCE DIVISIONS & INTEREST SETTINGS IN GREY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Divisions */}
          <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
              <Sliders className="w-5 h-5 text-blue-600" />
              <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">
                Finance Divisions
              </h3>
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">Division 1 Name</label>
              <input
                type="text"
                name="div1Name"
                value={formData.div1Name}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">Division 2 Name</label>
              <input
                type="text"
                name="div2Name"
                value={formData.div2Name}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-bold focus:outline-none"
              />
            </div>
          </div>

          {/* Interest & Receipts */}
          <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
              <Percent className="w-5 h-5 text-blue-600" />
              <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">
                Interest & Receipt Prefix
              </h3>
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">
                Default Loan Interest Rate (%)
              </label>
              <input
                type="number"
                name="defaultInterestRate"
                value={formData.defaultInterestRate}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-extrabold text-blue-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">
                Official Receipt Number Prefix
              </label>
              <input
                type="text"
                name="receiptPrefix"
                value={formData.receiptPrefix}
                onChange={handleChange}
                placeholder="SRF-REC-"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-mono font-extrabold focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 3. DATABASE BACKUP & SMS GATEWAY IN GREY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Backup */}
          <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
              <Database className="w-5 h-5 text-blue-600" />
              <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">
                Database Backup & Export
              </h3>
            </div>
            <p className="text-gray-600 text-xs font-semibold">
              Generate full offline JSON backup containing all customers, loan ledgers, receipts, and staff activity log.
            </p>
            <button
              type="button"
              onClick={exportDatabaseBackup}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-800 text-white font-extrabold text-xs shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-900 transition-all flex items-center justify-center gap-2 text-center"
            >
              <Download className="w-4 h-4 text-white" />
              <span>Download Complete Backup JSON</span>
            </button>
          </div>

          {/* SMS Settings */}
          <div className="bg-gray-100 p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
              <MessageSquare className="w-5 h-5 text-blue-600" />
              <h3 className="font-extrabold text-gray-900 text-sm uppercase tracking-wider">
                Automated SMS Notifications
              </h3>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-800">Enable Payment Receipt SMS</span>
              <input
                type="checkbox"
                name="smsAlertsEnabled"
                checked={formData.smsAlertsEnabled}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-gray-700">SMS Gateway API Key</label>
              <input
                type="password"
                name="smsApiKey"
                value={formData.smsApiKey}
                onChange={handleChange}
                placeholder="SRF_SMS_SECURE_KEY..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-300 font-mono text-xs focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Save Button Bar */}
        <div className="flex justify-center md:justify-end pt-4 border-t border-gray-200">
          <button
            type="submit"
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-800 hover:from-blue-700 hover:to-indigo-900 text-white font-extrabold text-xs shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 text-center"
          >
            <Save className="w-4 h-4" />
            <span>Save System Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
