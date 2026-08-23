import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";
import {
  getCollectionsByEmployee,
  getCollectionsByDate,
  getCollectionsByEmployeeAndDate
} from "../utils/filters";

export const useCollections = (filters = {}) => {
  const { collections, addCollection, deleteCollection, setCurrentReceipt, setIsReceiptOpen } = useFinance();
  const { currentUser, isAdmin, activeDivisionFilter } = useAuth();

  // Division scoping
  let scoped = collections;
  if (!isAdmin) {
    // Employee can ONLY see their own collections or division collections
    const empId = currentUser?.id;
    const empDiv = currentUser?.division;
    scoped = collections.filter((c) => c.division === empDiv && c.employeeId === empId);
  } else if (activeDivisionFilter !== "ALL") {
    scoped = collections.filter((c) => c.division === activeDivisionFilter);
  }

  // Apply filters: selectedEmployee, selectedDate, searchQuery
  const { selectedEmployee, selectedDate, searchQuery } = filters;

  if (selectedEmployee && selectedEmployee !== "ALL") {
    scoped = getCollectionsByEmployee(scoped, selectedEmployee);
  }

  if (selectedDate) {
    scoped = getCollectionsByDate(scoped, selectedDate);
  }

  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    scoped = scoped.filter(
      (c) =>
        c.receiptNumber.toLowerCase().includes(q) ||
        c.customerName.toLowerCase().includes(q) ||
        c.loanNumber.toLowerCase().includes(q) ||
        c.employeeName.toLowerCase().includes(q)
    );
  }

  const todayStr = new Date().toISOString().split("T")[0];
  const todaysTotal = scoped
    .filter((c) => c.collectionDate === todayStr)
    .reduce((sum, c) => sum + Number(c.amount || 0), 0);

  const grandTotal = scoped.reduce((sum, c) => sum + Number(c.amount || 0), 0);

  return {
    collections: scoped,
    todaysTotal,
    grandTotal,
    addCollection,
    deleteCollection,
    setCurrentReceipt,
    setIsReceiptOpen
  };
};

export default useCollections;
