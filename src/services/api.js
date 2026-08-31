import axios from "axios";

// Create Axios client configured for REST API communication
const api = axios.create({
  baseURL: "/api/v1",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json"
  },
  timeout: 10000
});

// Interceptor to inject session ID into headers
api.interceptors.request.use(
  (config) => {
    const sessionId = localStorage.getItem("sr_finance_session_id");
    if (sessionId) {
      config.headers["X-Session-ID"] = sessionId;
      config.headers["Authorization"] = `Bearer ${sessionId}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status !== 401 && status !== 502 && status !== 503 && error.code !== "ERR_NETWORK") {
      console.warn("API Error:", error.response?.data || error.message);
    }
    return Promise.reject(error);
  }
);

// --- AUTH API ---
export const loginApi = async (identifier, password) => {
  const res = await api.post("/login", { identifier, password });
  if (res.data?.success && res.data?.data?.sessionId) {
    localStorage.setItem("sr_finance_session_id", res.data.data.sessionId);
  }
  return res.data;
};

export const logoutApi = async () => {
  try {
    await api.post("/logout");
  } catch (err) {
    // Ignore logout network errors
  } finally {
    localStorage.removeItem("sr_finance_session_id");
  }
};

// --- CUSTOMERS API ---
export const getCustomersApi = async (params = {}) => {
  const res = await api.get("/customers", { params });
  return res.data;
};

export const createCustomerApi = async (customerData) => {
  const res = await api.post("/customers", customerData);
  return res.data;
};

export const updateCustomerApi = async (customerData) => {
  const res = await api.post("/customers", { action: "update", ...customerData });
  return res.data;
};

export const deleteCustomerApi = async (id, customerId) => {
  const res = await api.post("/customers", { action: "deactivate", id, customerId });
  return res.data;
};



// --- COLLECTIONS API ---
export const getCollectionsApi = async (params = {}) => {
  const res = await api.get("/collections", { params });
  return res.data;
};

export const createCollectionApi = async (collectionData) => {
  const res = await api.post("/collections", collectionData);
  return res.data;
};

export const updateCollectionApi = async (collectionData) => {
  const res = await api.post("/collections", { action: "update", ...collectionData });
  return res.data;
};

export const deleteCollectionApi = async (id, collectionId) => {
  const res = await api.post("/collections", { action: "delete", id, collectionId });
  return res.data;
};

// --- EMPLOYEES API ---
export const getEmployeesApi = async (params = {}) => {
  const res = await api.get("/employees", { params });
  return res.data;
};

export const createEmployeeApi = async (employeeData) => {
  const res = await api.post("/employees", employeeData);
  return res.data;
};

export const updateEmployeeApi = async (employeeData) => {
  const res = await api.post("/employees", { action: "update", ...employeeData });
  return res.data;
};

// --- LOANS API ---
export const getLoansApi = async (params = {}) => {
  const res = await api.get("/loans", { params });
  return res.data;
};

export const createLoanApi = async (loanData) => {
  const res = await api.post("/loans", loanData);
  return res.data;
};

// --- CHANGE REQUESTS API ---
export const getChangeRequestsApi = async (params = {}) => {
  const res = await api.get("/change-requests", { params });
  return res.data;
};

export const createChangeRequestApi = async (requestData) => {
  const res = await api.post("/change-requests", requestData);
  return res.data;
};

export const approveChangeRequestApi = async (requestId) => {
  const res = await api.post("/approve-request", { requestId });
  return res.data;
};

export const rejectChangeRequestApi = async (requestId) => {
  const res = await api.post("/reject-request", { requestId });
  return res.data;
};

// --- DASHBOARD API ---
export const getDashboardApi = async (params = {}) => {
  const res = await api.get("/dashboard", { params });
  return res.data;
};

export default api;
