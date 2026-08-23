import axios from "axios";

// Create Axios client configured for REST API communication
const api = axios.create({
  baseURL: "/api/v1", // Simulated PHP REST API backend base URL
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json"
  },
  timeout: 5000
});

// Helper for simulating async server latency
export const simulateApiCall = async (callback, delayMs = 300) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(callback());
    }, delayMs);
  });
};

export default api;
