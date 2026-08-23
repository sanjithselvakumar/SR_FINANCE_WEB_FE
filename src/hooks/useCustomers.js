import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import { getCustomersByDivision, searchCustomers } from "../utils/filters";

export const useCustomers = (searchQuery = "", divisionFilter = "ALL") => {
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useFinance();
  const { currentUser, isAdmin, activeDivisionFilter } = useAuth();

  // 1. Enforce Division scoping rule
  const targetDivision = isAdmin ? activeDivisionFilter : currentUser?.division;
  let scoped = getCustomersByDivision(customers, targetDivision, currentUser);

  // 2. Secondary manual division filter if provided by admin view
  if (isAdmin && divisionFilter && divisionFilter !== "ALL") {
    scoped = scoped.filter((c) => c.assignedDivision === divisionFilter);
  }

  // 3. Search filtering
  const filteredCustomers = searchCustomers(scoped, searchQuery);

  return {
    customers: filteredCustomers,
    allScopedCustomers: scoped,
    totalCount: scoped.length,
    addCustomer,
    updateCustomer,
    deleteCustomer
  };
};

export default useCustomers;
