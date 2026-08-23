import React, { createContext, useContext, useState, useEffect } from "react";
import { INITIAL_EMPLOYEES } from "../services/mockData";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("sr_finance_user");
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES[0]; // Default to Admin for convenience, or null
  });

  const [activeDivisionFilter, setActiveDivisionFilter] = useState(() => {
    return localStorage.getItem("sr_finance_active_div") || "ALL";
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("sr_finance_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("sr_finance_user");
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("sr_finance_active_div", activeDivisionFilter);
  }, [activeDivisionFilter]);

  const login = (identifier, password) => {
    if (!identifier || !password) {
      return { success: false, message: "Please fill in all required fields." };
    }
    const cleanId = identifier.trim().toLowerCase();
    const employees = JSON.parse(localStorage.getItem("sr_finance_employees")) || INITIAL_EMPLOYEES;
    const user = employees.find(
      (e) =>
        (e.username?.toLowerCase() === cleanId ||
          e.email?.toLowerCase() === cleanId ||
          e.id?.toLowerCase() === cleanId) &&
        e.password === password
    );

    if (user) {
      if (user.status === "Inactive") {
        return { success: false, message: "Account is inactive. Please contact system Administrator." };
      }
      setCurrentUser(user);
      if (user.role === "EMPLOYEE") {
        setActiveDivisionFilter(user.division);
      } else {
        setActiveDivisionFilter("ALL");
      }
      return { success: true, user };
    }
    return { success: false, message: "Invalid email/ID or password." };
  };

  const loginAsDemo = (role, division = "DIV1") => {
    const employees = JSON.parse(localStorage.getItem("sr_finance_employees")) || INITIAL_EMPLOYEES;
    let target;
    if (role === "ADMIN") {
      target = employees.find((e) => e.role === "ADMIN") || INITIAL_EMPLOYEES[0];
    } else {
      target = employees.find((e) => e.role === "EMPLOYEE" && e.division === division) || INITIAL_EMPLOYEES[1];
    }
    setCurrentUser(target);
    setActiveDivisionFilter(target.role === "ADMIN" ? "ALL" : target.division);
    return { success: true, user: target };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem("sr_finance_user");
  };

  const isAdmin = currentUser?.role === "ADMIN";
  const isEmployee = currentUser?.role === "EMPLOYEE";
  const userDivision = currentUser?.division || "ALL";

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        loginAsDemo,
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
