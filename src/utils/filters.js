/**
 * Reusable business logic for data filtering by division, employee, customer, and dates.
 */

// Filter customers by division based on user role and assigned division
export const getCustomersByDivision = (customers, targetDivision, currentUser) => {
  if (!customers) return [];
  if (currentUser?.role === "EMPLOYEE") {
    const empDiv = currentUser.division;
    return customers.filter((c) => c.assignedDivision === empDiv);
  }
  if (!targetDivision || targetDivision === "ALL") {
    return customers;
  }
  return customers.filter((c) => c.assignedDivision === targetDivision);
};

// Filter collections by employee ID
export const getCollectionsByEmployee = (collections, employeeId) => {
  if (!collections) return [];
  if (!employeeId || employeeId === "ALL") return collections;
  return collections.filter((c) => c.employeeId === employeeId);
};

// Filter collections by specific date (YYYY-MM-DD)
export const getCollectionsByDate = (collections, dateStr) => {
  if (!collections) return [];
  if (!dateStr) return collections;
  return collections.filter((c) => c.collectionDate === dateStr);
};

// Filter collections by customer ID or Code
export const getCollectionsByCustomer = (collections, customerId, customerCode, customerName) => {
  if (!collections) return [];
  if (!customerId && !customerCode && !customerName) return collections;
  const targetId = String(customerId || "");
  const targetCode = String(customerCode || "");
  const targetName = customerName ? customerName.trim().toLowerCase() : "";

  return collections.filter((c) => {
    const colCustId = String(c.customerId ?? c.customer_id ?? "");
    const colCode = String(c.customerCode ?? c.customer_code ?? "");
    const colName = String(c.customerName ?? c.customer_name ?? "").trim().toLowerCase();

    if (targetId && (colCustId === targetId || colCode === targetId)) return true;
    if (targetCode && (colCustId === targetCode || colCode === targetCode)) return true;
    if (targetName && colName && colName === targetName) return true;
    return false;
  });
};

// Filter collections by employee and date
export const getCollectionsByEmployeeAndDate = (collections, employeeId, dateStr) => {
  let result = collections || [];
  if (employeeId && employeeId !== "ALL") {
    result = result.filter((c) => c.employeeId === employeeId);
  }
  if (dateStr) {
    result = result.filter((c) => c.collectionDate === dateStr);
  }
  return result;
};

// Search customers by query string (name, ID, mobile, aadhaar)
export const searchCustomers = (customers, query) => {
  if (!customers) return [];
  if (!query || !query.trim()) return customers;
  const q = query.toLowerCase().trim();
  return customers.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q) ||
      (c.mobile && c.mobile.includes(q)) ||
      (c.aadhaar && c.aadhaar.includes(q))
  );
};
