import axios from "axios";

// 1. ENVIRONMENT DETECTION

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";
const API_MODE = import.meta.env.MODE === "production" ? "production" : "local";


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
  withCredentials: true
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
    // 1. Try unified session ID first
    let sessionId = sessionStorage.getItem("sr_finance_session_id");

    // 2. If not present, strictly align with the current user's role
    if (!sessionId) {
      const userJson =
        sessionStorage.getItem("sr_finance_user") ||
        sessionStorage.getItem("sr_finance_admin_user") ||
        sessionStorage.getItem("sr_finance_employee_user");

      let currentRole = null;
      if (userJson) {
        try {
          currentRole = JSON.parse(userJson)?.role?.toUpperCase();
        } catch (e) {}
      }

      if (currentRole === "ADMIN") {
        sessionId = sessionStorage.getItem("sr_finance_admin_session_id");
      } else if (currentRole === "EMPLOYEE") {
        sessionId = sessionStorage.getItem("sr_finance_employee_session_id");
      } else {
        sessionId =
          sessionStorage.getItem("sr_finance_admin_session_id") ||
          sessionStorage.getItem("sr_finance_employee_session_id");
      }
    }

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

const showGlobalError = (message) => {
  // Simple dependency-free non-blocking toast
  const existing = document.getElementById("sr-global-error");
  if (existing) existing.remove();
  
  const toast = document.createElement("div");
  toast.id = "sr-global-error";
  toast.innerText = message;
  Object.assign(toast.style, {
    position: "fixed",
    top: "20px",
    right: "20px",
    backgroundColor: "#ef4444",
    color: "white",
    padding: "16px",
    borderRadius: "8px",
    zIndex: "9999",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
    fontFamily: "sans-serif",
    maxWidth: "350px",
    transition: "opacity 0.3s"
  });
  
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 5000);
};

api.interceptors.response.use(
  (response) => {
    // Check if the server returned HTML (like the InfinityFree JS challenge) instead of JSON
    if (typeof response.data === 'string' && response.data.trim().toLowerCase().startsWith('<!doctype html>')) {
      showGlobalError("Server Configuration Error: The server returned HTML instead of API JSON. If you are on InfinityFree, their security firewall blocks API traffic.");
      return Promise.reject(new Error("InfinityFree HTML Firewall Block"));
    }
    
    // Check for InfinityFree's specific Javascript challenge string
    if (typeof response.data === 'string' && response.data.includes('This site requires Javascript to work')) {
       showGlobalError("Server Configuration Error: API access blocked by host's Javascript challenge (InfinityFree restriction).");
       return Promise.reject(new Error("InfinityFree JS Challenge Block"));
    }

    return response;
  },

  (error) => {
    const status = error.response?.status;
    const config = error.config;

    if (status === 401) {
      sessionStorage.removeItem("sr_finance_session_id");
      sessionStorage.removeItem("sr_finance_admin_session_id");
      sessionStorage.removeItem("sr_finance_employee_session_id");
      sessionStorage.removeItem("sr_finance_user");
      sessionStorage.removeItem("sr_finance_admin_user");
      sessionStorage.removeItem("sr_finance_employee_user");
      showGlobalError("Your session has expired. Please login again.");
      window.location.href = "/login";
    } else if (status === 403) {
      // Do not popup toast for silent background employees check or during role transition
      const isEmployeesGet = (config?.url || "").includes("employees") && (config?.method || "").toLowerCase() === "get";
      if (!isEmployeesGet) {
        showGlobalError(error.response?.data?.message || "Permission Denied: You do not have authorization for this action.");
      }
    } else if (status === 404) {
      showGlobalError("Resource not found. The requested data does not exist.");
    } else if (status === 409) {
      showGlobalError("Conflict: Duplicate record or data conflict detected.");
    } else if (status === 422) {
      showGlobalError("Validation Error: Please check your input and try again.");
    } else if (status === 500) {
      showGlobalError("Internal Server Error: Something went wrong on the server.");
    } else if (error.code === "ERR_NETWORK") {
      showGlobalError("Network Error: Unable to connect to server. Please check your internet connection or backend server status.");
    } else if (error.message && error.message.includes("JSON")) {
      showGlobalError("Server returned an invalid response format.");
    } else {
      // Fallback
      if (status !== undefined) {
         showGlobalError(error.response?.data?.message || "Something went wrong. Please try again.");
      }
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
    const user = res.data.data.user;
    const role = (user?.role || "").toUpperCase();

    // Store unified session and user atomically
    sessionStorage.setItem("sr_finance_session_id", sessId);
    sessionStorage.setItem("sr_finance_user", JSON.stringify(user));

    if (role === "ADMIN") {
      sessionStorage.setItem("sr_finance_admin_session_id", sessId);
      sessionStorage.setItem("sr_finance_admin_user", JSON.stringify(user));
      sessionStorage.removeItem("sr_finance_employee_session_id");
      sessionStorage.removeItem("sr_finance_employee_user");
    } else if (role === "EMPLOYEE") {
      sessionStorage.setItem("sr_finance_employee_session_id", sessId);
      sessionStorage.setItem("sr_finance_employee_user", JSON.stringify(user));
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


// -------------------------
// CHANGE PASSWORD
// -------------------------

export const changePasswordApi = async (payload) => {
  const res = await api.post(
    postEndpoint("change-password"),
    payload
  );

  return res.data;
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

export const updateProfileApi = async (profileData) => {

  const res = await api.post(
    postEndpoint("profile"),
    profileData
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
// DELETE CUSTOMER
// -------------------------

export const deleteCustomerApi = async (
  id,
  customerId
) => {

  const res = await api.post(
    postEndpoint("customers"),
    {
      action: "delete",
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


// -------------------------
// DELETE EMPLOYEE (PERMANENT)
// -------------------------

export const deleteEmployeeApi = async (
  id,
  employeeId
) => {

  const res = await api.post(
    postEndpoint("employees"),
    {
      action: "delete",
      id,
      employeeId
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
// 15. APP / APK MANAGEMENT API
// =========================================================

export const getAppInfoApi = async () => {
  const res = await api.get(getEndpoint("app"));
  return res.data;
};

export const uploadAppApkApi = async (formData, onProgress) => {
  const res = await api.post(postEndpoint("app"), formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    }
  });
  return res.data;
};

export const deleteAppApkApi = async () => {
  const res = await api.post(postEndpoint("app"), {
    action: "delete"
  });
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