import axios from "axios";

// 1. ENVIRONMENT DETECTION

const isLocalhost = () => {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  );
};

const getEnvironment = () => {
  // If VITE_API_BASE_URL is explicitly configured,
  // use it as the API base URL.
  if (import.meta.env.VITE_API_BASE_URL) {
    return {
      mode: "custom",
      baseURL: import.meta.env.VITE_API_BASE_URL
    };
  }

  // LOCAL DEVELOPMENT
  if (isLocalhost()) {
    return {
      mode: "local",
      baseURL: "/api/v1"
    };
  }

  // PRODUCTION / INFINITYFREE
  return {
    mode: "production",
    baseURL: "https://srfinance.infinityfree.io/backend/api"
  };
};


const environment = getEnvironment();

const API_MODE = environment.mode;
const API_BASE_URL = environment.baseURL;


// =========================================================
// 3. AXIOS INSTANCE
// =========================================================

const api = axios.create({
  baseURL: API_BASE_URL,

  headers: {
    "Content-Type": "application/json",
    Accept: "application/json"
  },

  timeout: 10000,

  // Required because the application uses
  // session-related authentication.
  withCredentials: false
});


// =========================================================
// 4. HELPER FUNCTIONS
// =========================================================

/*
-----------------------------------------------------------
 GET endpoint
-----------------------------------------------------------

 LOCAL:
   /api/v1/customers

 PRODUCTION:
   /backend/api/get/customers.php
-----------------------------------------------------------
*/

const getEndpoint = (name) => {
  if (API_MODE === "production") {
    return `/get/${name}.php`;
  }

  return `/${name}`;
};


/*
-----------------------------------------------------------
 POST endpoint
-----------------------------------------------------------

 LOCAL:
   /api/v1/customers

 PRODUCTION:
   /backend/api/post/customers.php
-----------------------------------------------------------
*/

const postEndpoint = (name) => {
  if (API_MODE === "production") {
    return `/post/${name}.php`;
  }

  return `/${name}`;
};


// =========================================================
// 5. REQUEST INTERCEPTOR
// =========================================================

api.interceptors.request.use(
  (config) => {
    const sessionId =
      sessionStorage.getItem("sr_finance_admin_session_id") ||
      sessionStorage.getItem("sr_finance_employee_session_id") ||
      sessionStorage.getItem("sr_finance_session_id");

    if (sessionId) {
      config.headers["X-Session-ID"] = sessionId;
      config.headers["Authorization"] = `Bearer ${sessionId}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);


// =========================================================
// 6. RESPONSE INTERCEPTOR
// =========================================================

api.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    const status = error.response?.status;

    // Authentication expired
    if (status === 401) {
      sessionStorage.removeItem("sr_finance_session_id");
      sessionStorage.removeItem("sr_finance_admin_session_id");
      sessionStorage.removeItem("sr_finance_employee_session_id");
      sessionStorage.removeItem("sr_finance_user");
      sessionStorage.removeItem("sr_finance_admin_user");
      sessionStorage.removeItem("sr_finance_employee_user");
    }

    // Don't spam console for common network errors.
    if (
      status !== 401 &&
      status !== 404 &&
      status !== 502 &&
      status !== 503 &&
      error.code !== "ERR_NETWORK"
    ) {
      console.warn(
        "API Error:",
        error.response?.data ||
        error.message
      );
    }

    return Promise.reject(error);
  }
);


// =========================================================
// 7. AUTH API
// =========================================================


// -------------------------
// LOGIN
// -------------------------

export const loginApi = async (
  identifier,
  password
) => {

  const res = await api.post(
    postEndpoint("login"),
    {
      identifier,
      password
    }
  );

  if (
    res.data?.success &&
    res.data?.data?.sessionId
  ) {
    const sessId = res.data.data.sessionId;
    const role = (res.data.data.user?.role || "").toUpperCase();

    sessionStorage.setItem("sr_finance_session_id", sessId);

    if (role === "ADMIN") {
      sessionStorage.setItem("sr_finance_admin_session_id", sessId);
      sessionStorage.removeItem("sr_finance_employee_session_id");
      sessionStorage.removeItem("sr_finance_employee_user");
    } else if (role === "EMPLOYEE") {
      sessionStorage.setItem("sr_finance_employee_session_id", sessId);
      sessionStorage.removeItem("sr_finance_admin_session_id");
      sessionStorage.removeItem("sr_finance_admin_user");
    }
  }

  return res.data;
};


// -------------------------
// LOGOUT
// -------------------------

export const logoutApi = async () => {

  try {
    await api.post(
      postEndpoint("logout")
    );
  } catch (err) {
    // Ignore logout API errors.
  } finally {
    sessionStorage.removeItem("sr_finance_session_id");
    sessionStorage.removeItem("sr_finance_admin_session_id");
    sessionStorage.removeItem("sr_finance_employee_session_id");
    sessionStorage.removeItem("sr_finance_user");
    sessionStorage.removeItem("sr_finance_admin_user");
    sessionStorage.removeItem("sr_finance_employee_user");
  }
};


// =========================================================
// 8. PROFILE API
// =========================================================

export const getProfileApi = async () => {

  const res = await api.get(
    getEndpoint("profile")
  );

  return res.data;
};


// =========================================================
// 9. CUSTOMERS API
// =========================================================


// -------------------------
// GET CUSTOMERS
// -------------------------

export const getCustomersApi = async (
  params = {}
) => {

  const res = await api.get(
    getEndpoint("customers"),
    {
      params
    }
  );

  return res.data;
};


// -------------------------
// CREATE CUSTOMER
// -------------------------

export const createCustomerApi = async (
  customerData
) => {

  const res = await api.post(
    postEndpoint("customers"),
    customerData
  );

  return res.data;
};


// -------------------------
// UPDATE CUSTOMER
// -------------------------

export const updateCustomerApi = async (
  customerData
) => {

  const res = await api.post(
    postEndpoint("customers"),
    {
      action: "update",
      ...customerData
    }
  );

  return res.data;
};


// -------------------------
// DELETE / DEACTIVATE CUSTOMER
// -------------------------

export const deleteCustomerApi = async (
  id,
  customerId
) => {

  const res = await api.post(
    postEndpoint("customers"),
    {
      action: "deactivate",
      id,
      customerId
    }
  );

  return res.data;
};


// =========================================================
// 10. COLLECTIONS API
// =========================================================


// -------------------------
// GET COLLECTIONS
// -------------------------

export const getCollectionsApi = async (
  params = {}
) => {

  const res = await api.get(
    getEndpoint("collections"),
    {
      params
    }
  );

  return res.data;
};


// -------------------------
// CREATE COLLECTION
// -------------------------

export const createCollectionApi = async (
  collectionData
) => {

  const res = await api.post(
    postEndpoint("collections"),
    collectionData
  );

  return res.data;
};


// -------------------------
// UPDATE COLLECTION
// -------------------------

export const updateCollectionApi = async (
  collectionData
) => {

  const res = await api.post(
    postEndpoint("collections"),
    {
      action: "update",
      ...collectionData
    }
  );

  return res.data;
};


// -------------------------
// DELETE COLLECTION
// -------------------------

export const deleteCollectionApi = async (
  id,
  collectionId
) => {

  const res = await api.post(
    postEndpoint("collections"),
    {
      action: "delete",
      id,
      collectionId
    }
  );

  return res.data;
};


// =========================================================
// 11. EMPLOYEES API
// =========================================================


// -------------------------
// GET EMPLOYEES
// -------------------------

export const getEmployeesApi = async (
  params = {}
) => {

  const res = await api.get(
    getEndpoint("employees"),
    {
      params
    }
  );

  return res.data;
};


// -------------------------
// CREATE EMPLOYEE
// -------------------------

export const createEmployeeApi = async (
  employeeData
) => {

  const res = await api.post(
    postEndpoint("employees"),
    employeeData
  );

  return res.data;
};


// -------------------------
// UPDATE EMPLOYEE
// -------------------------

export const updateEmployeeApi = async (
  employeeData
) => {

  const res = await api.post(
    postEndpoint("employees"),
    {
      action: "update",
      ...employeeData
    }
  );

  return res.data;
};


// =========================================================
// 12. LOANS API
// =========================================================


// -------------------------
// GET LOANS
// -------------------------

export const getLoansApi = async (
  params = {}
) => {

  const res = await api.get(
    getEndpoint("loans"),
    {
      params
    }
  );

  return res.data;
};


// -------------------------
// CREATE LOAN
// -------------------------

export const createLoanApi = async (
  loanData
) => {

  const res = await api.post(
    postEndpoint("loans"),
    loanData
  );

  return res.data;
};


// =========================================================
// 13. CHANGE REQUESTS API
// =========================================================


// -------------------------
// GET CHANGE REQUESTS
// -------------------------

export const getChangeRequestsApi = async (
  params = {}
) => {

  const res = await api.get(
    getEndpoint("change_requests"),
    {
      params
    }
  );

  return res.data;
};


// -------------------------
// CREATE CHANGE REQUEST
// -------------------------

export const createChangeRequestApi = async (
  requestData
) => {

  const res = await api.post(
    postEndpoint("change_requests"),
    requestData
  );

  return res.data;
};


// -------------------------
// APPROVE CHANGE REQUEST
// -------------------------

export const approveChangeRequestApi = async (
  requestId
) => {

  const res = await api.post(
    postEndpoint("approve_request"),
    {
      requestId
    }
  );

  return res.data;
};


// -------------------------
// REJECT CHANGE REQUEST
// -------------------------

export const rejectChangeRequestApi = async (
  requestId
) => {

  const res = await api.post(
    postEndpoint("reject_request"),
    {
      requestId
    }
  );

  return res.data;
};


// =========================================================
// 14. DASHBOARD API
// =========================================================

export const getDashboardApi = async (
  params = {}
) => {

  const res = await api.get(
    getEndpoint("dashboard"),
    {
      params
    }
  );

  return res.data;
};


// =========================================================
// 15. DEBUG INFORMATION
// =========================================================
//
// This is useful during development.
//
// It does NOT expose your database password.
// =========================================================

if (import.meta.env.DEV) {

  console.log(
    "SR FINANCE API Mode:",
    API_MODE
  );

  console.log(
    "SR FINANCE API Base URL:",
    API_BASE_URL
  );
}


// =========================================================
// 16. DEFAULT AXIOS INSTANCE
// =========================================================

export default api;