import { useFinance } from "../context/FinanceContext";
import { useAuth } from "../context/AuthContext";

export const useChangeRequests = (statusFilter = "ALL") => {
  const { changeRequests, addChangeRequest, approveChangeRequest, rejectChangeRequest } = useFinance();
  const { currentUser, isAdmin } = useAuth();

  let scoped = changeRequests;

  // Employees only see their submitted change requests
  if (!isAdmin && currentUser) {
    scoped = changeRequests.filter((cr) => cr.requestedBy === currentUser.id);
  }

  // Filter by status if specified
  if (statusFilter && statusFilter !== "ALL") {
    scoped = scoped.filter((cr) => cr.status === statusFilter);
  }

  const pendingCount = scoped.filter((cr) => cr.status === "pending").length;

  return {
    changeRequests: scoped,
    pendingCount,
    addChangeRequest,
    approveChangeRequest,
    rejectChangeRequest
  };
};

export default useChangeRequests;
