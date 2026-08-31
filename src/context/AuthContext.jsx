import React, { createContext, useContext, useState, useEffect } from "react";
import { loginApi, logoutApi } from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("sr_finance_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [activeDivisionFilter, setActiveDivisionFilter] = useState(() => {
    return localStorage.getItem("sr_finance_active_div") || "ALL";
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("sr_finance_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("sr_finance_user");
      localStorage.removeItem("sr_finance_session_id");
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("sr_finance_active_div", activeDivisionFilter);
  }, [activeDivisionFilter]);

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
      localStorage.removeItem("sr_finance_user");
      localStorage.removeItem("sr_finance_session_id");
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
