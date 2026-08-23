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

// Filter collections by customer ID
export const getCollectionsByCustomer = (collections, customerId) => {
  if (!collections) return [];
  if (!customerId) return collections;
  return collections.filter((c) => c.customerId === customerId);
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
