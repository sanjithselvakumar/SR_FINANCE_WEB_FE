import * as XLSX from "xlsx";

/**
 * Generic helper to export JSON data to an Excel file (.xlsx)
 */
export const exportDataToExcel = (data, fileName = "Export.xlsx", sheetName = "Sheet1") => {
  if (!data || data.length === 0) {
    alert("No data available to export.");
    return;
  }

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  // Auto-fit column widths
  const colWidths = Object.keys(data[0]).map((key) => {
    const maxLen = Math.max(
      key.length,
      ...data.map((row) => (row[key] !== null && row[key] !== undefined ? String(row[key]).length : 0))
    );
    return { wch: Math.min(Math.max(maxLen + 4, 12), 40) };
  });
  worksheet["!cols"] = colWidths;

  XLSX.writeFile(workbook, fileName);
};

/**
 * Export Customer records to Excel
 */
export const exportCustomersToExcel = (customers, employees = []) => {
  const formattedData = customers.map((c) => {
    let agentName = c.assignedEmployeeName || "";
    if (!agentName && c.assignedEmployeeId) {
      const emp = employees.find(
        (e) => e.id === c.assignedEmployeeId || e.rawId === Number(c.assignedEmployeeId) || e.employeeId === c.assignedEmployeeId
      );
      if (emp) agentName = emp.name;
    }
    if (!agentName) {
      const div = c.assignedDivision || c.division || (c.divisionId ? `DIV${c.divisionId}` : "");
      if (div === "DIV1" || c.divisionId === 1) agentName = "Kavi";
      else if (div === "DIV2" || c.divisionId === 2) agentName = "Subramani";
      else agentName = "Unassigned";
    }

    return {
      "Customer ID": c.customerId || c.id || "",
      "Full Name": c.name || "",
      "Phone Number": c.phone || c.mobile || "",
      "Division": c.assignedDivision || c.division || "DIV1",
      "Assigned Agent": agentName,
      "Address / Area": c.address || "",
      "Occupation": c.occupation || "",
      "Status": c.status || "Active"
    };
  });

  const dateStr = new Date().toISOString().split("T")[0];
  exportDataToExcel(formattedData, `SR_Finance_Customers_${dateStr}.xlsx`, "Customers");
};

/**
 * Export Daily / Filtered Collection records to Excel
 */
export const exportCollectionsToExcel = (collections, dateLabel = "", divisionLabel = "") => {
  const formattedData = collections.map((col) => ({
    "Receipt / Collection ID": col.receiptNumber || col.id || col.collectionId || "",
    "Customer Name": col.customerName || "",
    "Customer ID": col.customerCode || col.customerId || "",
    "Division": col.division || "DIV1",
    "Amount (₹)": Number(col.amount || 0),
    "Payment Mode": col.paymentMethod || "Cash",
    "Collected By": col.employeeName || "",
    "Employee ID": col.employeeCode || col.employeeId || "",
    "Collection Date": col.collectionDate || "",
    "Remarks / Notes": col.remarks || col.notes || ""
  }));

  const dateStr = dateLabel || new Date().toISOString().split("T")[0];
  const divSuffix = divisionLabel ? `_${divisionLabel}` : "";
  exportDataToExcel(formattedData, `SR_Finance_Collections_${dateStr}${divSuffix}.xlsx`, "Collections");
};

/**
 * Export Monthly Customer Collections Summary & Detailed Records to Excel
 */
export const exportMonthlyCollectionsToExcel = (
  monthlyCustomerSummaries,
  detailedCollections,
  monthLabel = "",
  divisionLabel = "",
  checklistRows = [],
  daysList = []
) => {
  if (
    (!monthlyCustomerSummaries || monthlyCustomerSummaries.length === 0) &&
    (!checklistRows || checklistRows.length === 0)
  ) {
    alert("No monthly collection data available to export.");
    return;
  }

  const workbook = XLSX.utils.book_new();

  // Sheet 1: 30-Day Monthly Checklist Sheet (Register style matrix)
  if (checklistRows && checklistRows.length > 0) {
    const matrixData = checklistRows.map((r, idx) => {
      const rowObj = {
        "S.No": idx + 1,
        "Customer ID": r.customerId || "",
        "Customer Name": r.customerName || "",
        "Total Loan Amount (₹)": Number(r.totalLoanAmount || 0),
        "Balance Loan Amount (₹)": Number(r.balanceLoanAmount || 0),
      };

      // Days 1..30 or 1..31
      (daysList || []).forEach((d) => {
        rowObj[`Day ${d}`] = r.dayCollections[d]?.amount || 0;
      });

      rowObj["This Month Total (₹)"] = Number(r.thisMonthTotal || 0);
      return rowObj;
    });

    const matrixSheet = XLSX.utils.json_to_sheet(matrixData);
    XLSX.utils.book_append_sheet(workbook, matrixSheet, "30-Day Checklist");
  }

  // Sheet 2: Customer-wise Monthly Summary
  if (monthlyCustomerSummaries && monthlyCustomerSummaries.length > 0) {
    const summaryData = monthlyCustomerSummaries.map((item, idx) => ({
      "S.No": idx + 1,
      "Customer Name": item.customerName || "",
      "Customer ID": item.customerCode || item.customerId || "",
      "Division": item.division || "DIV1",
      "Total Collected (₹)": Number(item.totalAmount || 0),
      "Payments Count": Number(item.count || 0),
      "Payment Modes": item.paymentModes || "Cash",
      "Last Paid Date": item.lastPaymentDate || "",
      "Phone Number": item.phone || item.mobile || ""
    }));
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Customer Summary");
  }

  // Sheet 3: All Individual Collections for the month
  if (detailedCollections && detailedCollections.length > 0) {
    const detailData = detailedCollections.map((col, idx) => ({
      "S.No": idx + 1,
      "Collection Date": col.collectionDate || "",
      "Receipt Number": col.receiptNumber || col.id || col.collectionId || "",
      "Customer Name": col.customerName || "",
      "Customer ID": col.customerCode || col.customerId || "",
      "Division": col.division || "DIV1",
      "Amount (₹)": Number(col.amount || 0),
      "Payment Mode": col.paymentMethod || "Cash",
      "Collected By": col.employeeName || "",
      "Employee ID": col.employeeCode || col.employeeId || "",
      "Remarks / Notes": col.remarks || col.notes || ""
    }));
    const detailSheet = XLSX.utils.json_to_sheet(detailData);
    XLSX.utils.book_append_sheet(workbook, detailSheet, "Transactions Log");
  }

  const divSuffix = divisionLabel ? `_${divisionLabel}` : "";
  const filename = `SR_Finance_Monthly_Collections_${monthLabel || "Month"}${divSuffix}.xlsx`;
  XLSX.writeFile(workbook, filename);
};

/**
 * Generate and download sample template for Customer import
 */
export const downloadCustomerImportTemplate = () => {
  const sampleData = [
    {
      "Customer ID": "101",
      "Name": "Ramesh Kumar",
      "Phone": "9876543210",
      "Division": "DIV1",
      "Address": "No. 12, Main Street, Area 1",
      "Agent ID": "1"
    },
    {
      "Customer ID": "102",
      "Name": "Priya Sharma",
      "Phone": "9812345678",
      "Division": "DIV2",
      "Address": "Block B, Tech Park Road",
      "Agent ID": "2"
    }
  ];

  exportDataToExcel(sampleData, "Customer_Import_Template.xlsx", "Template");
};

/**
 * Parse uploaded Excel/CSV file for Customer import
 */
export const parseCustomerExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        const jsonRows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

        if (!jsonRows || jsonRows.length === 0) {
          reject(new Error("The uploaded Excel sheet contains no data rows."));
          return;
        }

        // Map and validate rows
        const parsedResults = jsonRows.map((row, index) => {
          // Normalize object keys (lower case & stripped spaces)
          const normalized = {};
          Object.keys(row).forEach((k) => {
            const cleanKey = k.toString().trim().toLowerCase().replace(/[^a-z0-9]/g, "");
            normalized[cleanKey] = row[k]?.toString().trim() || "";
          });

          // Match keys (strictly numeric customer ID)
          const rawCustId = normalized["customerid"] || normalized["custid"] || normalized["id"] || "";
          const customerId = rawCustId.toString().replace(/\D/g, "");
          const name = normalized["name"] || normalized["fullname"] || normalized["customername"] || "";
          const phone = normalized["phone"] || normalized["phonenumber"] || normalized["mobile"] || normalized["mobile number"] || "";
          const division = normalized["division"] || normalized["divisionid"] || "DIV1";
          const address = normalized["address"] || normalized["addressarea"] || "";
          const agentId = normalized["agentid"] || normalized["employeeid"] || normalized["assignedemployeeid"] || "";

          // Validation
          const errors = [];
          if (!name) errors.push("Missing Customer Name");

          const normalizedDivision = division.toString().toUpperCase().includes("2") ? "DIV2" : "DIV1";

          return {
            rowIndex: index + 2, // Excel 1-indexed header is row 1
            isValid: errors.length === 0,
            errorReason: errors.join(", "),
            data: {
              customerId,
              name,
              phone,
              mobile: phone,
              division: normalizedDivision,
              assignedDivision: normalizedDivision,
              address,
              assignedEmployeeId: agentId ? String(agentId) : null
            }
          };
        });

        resolve(parsedResults);
      } catch (err) {
        reject(new Error("Failed to parse Excel file. Please ensure it is a valid .xlsx, .xls, or .csv file."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Error reading file from disk."));
    };

    reader.readAsArrayBuffer(file);
  });
};
