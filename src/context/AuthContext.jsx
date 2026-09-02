import React, { createContext, useContext, useState, useEffect } from "react";
import { loginApi, logoutApi } from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const adminSaved = sessionStorage.getItem("sr_finance_admin_user");
    if (adminSaved) return JSON.parse(adminSaved);

    const empSaved = sessionStorage.getItem("sr_finance_employee_user");
    if (empSaved) return JSON.parse(empSaved);

    const genericSaved = sessionStorage.getItem("sr_finance_user");
    return genericSaved ? JSON.parse(genericSaved) : null;
  });

  const [activeDivisionFilter, setActiveDivisionFilter] = useState(() => {
    return (
      sessionStorage.getItem("sr_finance_admin_active_div") ||
      sessionStorage.getItem("sr_finance_active_div") ||
      "ALL"
    );
  });

  useEffect(() => {
    if (currentUser) {
      const userJson = JSON.stringify(currentUser);
      sessionStorage.setItem("sr_finance_user", userJson);

      if (currentUser.role === "ADMIN") {
        sessionStorage.setItem("sr_finance_admin_user", userJson);
        sessionStorage.removeItem("sr_finance_employee_user");
      } else if (currentUser.role === "EMPLOYEE") {
        sessionStorage.setItem("sr_finance_employee_user", userJson);
        sessionStorage.removeItem("sr_finance_admin_user");
      }
    } else {
      sessionStorage.removeItem("sr_finance_user");
      sessionStorage.removeItem("sr_finance_admin_user");
      sessionStorage.removeItem("sr_finance_employee_user");
      sessionStorage.removeItem("sr_finance_session_id");
      sessionStorage.removeItem("sr_finance_admin_session_id");
      sessionStorage.removeItem("sr_finance_employee_session_id");
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser?.role === "ADMIN") {
      sessionStorage.setItem("sr_finance_admin_active_div", activeDivisionFilter);
    }
    sessionStorage.setItem("sr_finance_active_div", activeDivisionFilter);
  }, [activeDivisionFilter, currentUser]);

  const login = async (identifier, password) => {
    if (!identifier || !password) {
      return { success: false, message: "Please fill in all required fields." };
    }

    try {
      const res = await loginApi(identifier, password);
      if (res.success && res.data?.user) {
        const user = res.data.user;
        user.role = (user.role || "").toUpperCase();
        user.division = user.divisionId ? `DIV${user.divisionId}` : (user.division || "ALL");
        setCurrentUser(user);
        if (user.role === "EMPLOYEE") {
          setActiveDivisionFilter(user.division);
        } else {
          setActiveDivisionFilter("ALL");
        }
        return { success: true, user };
      }
      return { success: false, message: res.message || "Invalid credentials." };
    } catch (error) {
      const errMsg = error.response?.data?.message || error.message || "Network or connection error. Please try again.";
      return { success: false, message: errMsg };
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch (err) {
      // Ignore logout network errors
    } finally {
      setCurrentUser(null);
      sessionStorage.removeItem("sr_finance_user");
      sessionStorage.removeItem("sr_finance_admin_user");
      sessionStorage.removeItem("sr_finance_employee_user");
      sessionStorage.removeItem("sr_finance_session_id");
      sessionStorage.removeItem("sr_finance_admin_session_id");
      sessionStorage.removeItem("sr_finance_employee_session_id");
    }
  };

  const isAdmin = currentUser?.role === "ADMIN";
  const isEmployee = currentUser?.role === "EMPLOYEE";
  const userDivision = currentUser?.division || "ALL";

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        logout,
        isAdmin,
        isEmployee,
        userDivision,
        activeDivisionFilter,
        setActiveDivisionFilter
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
