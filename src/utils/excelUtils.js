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
      agentName = emp ? emp.name : `Agent #${c.assignedEmployeeId}`;
    }

    return {
      "Customer ID": c.customerId || c.id || "",
      "Full Name": c.name || "",
      "Phone Number": c.phone || c.mobile || "",
      "Division": c.assignedDivision || c.division || "DIV1",
      "Assigned Agent": agentName || "Unassigned",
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
export const exportCollectionsToExcel = (collections, dateLabel = "") => {
  const formattedData = collections.map((col) => ({
    "Collection ID": col.receiptNumber || col.id || col.collectionId || "",
    "Customer Name": col.customerName || "",
    "Customer ID": col.customerId || "",
    "Division": col.division || "DIV1",
    "Amount (₹)": Number(col.amount || 0),
    "Payment Mode": col.paymentMethod || "Cash",
    "Collected By": col.employeeName || "",
    "Employee ID": col.employeeId || "",
    "Collection Date": col.collectionDate || "",
    "Remarks / Notes": col.remarks || col.notes || ""
  }));

  const dateStr = dateLabel || new Date().toISOString().split("T")[0];
  exportDataToExcel(formattedData, `SR_Finance_Daily_Collections_${dateStr}.xlsx`, "Collections");
};

/**
 * Generate and download sample template for Customer import
 */
export const downloadCustomerImportTemplate = () => {
  const sampleData = [
    {
      "Customer ID": "CUS010",
      "Name": "Ramesh Kumar",
      "Phone": "9876543210",
      "Division": "DIV1",
      "Address": "No. 12, Main Street, Area 1",
      "Agent ID": "1"
    },
    {
      "Customer ID": "CUS011",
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

          // Match keys
          const customerId = normalized["customerid"] || normalized["custid"] || normalized["id"] || "";
          const name = normalized["name"] || normalized["fullname"] || normalized["customername"] || "";
          const phone = normalized["phone"] || normalized["phonenumber"] || normalized["mobile"] || normalized["mobile number"] || "";
          const division = normalized["division"] || normalized["divisionid"] || "DIV1";
          const address = normalized["address"] || normalized["addressarea"] || "";
          const agentId = normalized["agentid"] || normalized["employeeid"] || normalized["assignedemployeeid"] || "";

          // Validation
          const errors = [];
          if (!name) errors.push("Missing Customer Name");
          if (!customerId) errors.push("Missing Customer ID");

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
