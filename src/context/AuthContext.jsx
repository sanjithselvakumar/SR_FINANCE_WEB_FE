import React, { createContext, useContext, useState, useEffect } from "react";
import { INITIAL_EMPLOYEES } from "../services/mockData";
import { loginApi, logoutApi } from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("sr_finance_user");
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES[0];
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

  const login = async (identifier, password) => {
    if (!identifier || !password) {
      return { success: false, message: "Please fill in all required fields." };
    }
    const cleanId = identifier.trim().toLowerCase();

    try {
      const res = await loginApi(identifier, password);
      if (res.success && res.data?.user) {
        const user = res.data.user;
        user.role = (user.role || "").toUpperCase();
        user.division = user.divisionId ? `DIV${user.divisionId}` : "ALL";
        setCurrentUser(user);
        if (user.role === "EMPLOYEE") {
          setActiveDivisionFilter(user.division);
        } else {
          setActiveDivisionFilter("ALL");
        }
        return { success: true, user };
      }
      if (res.message) {
        return { success: false, message: res.message };
      }
    } catch (error) {
      // API call failed - proceed to local/static demo fallback
    }

    // Static Admin Login Fallback
    if (cleanId === "admin@gmail.com" && password === "admin123") {
      const adminUser = {
        id: "EMP1001",
        employeeId: "ADMIN001",
        name: "SR Finance Admin",
        mobile: "+91 98111 22334",
        email: "admin@gmail.com",
        username: "admin@gmail.com",
        password: "admin123",
        role: "ADMIN",
        division: "ALL",
        status: "Active",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
      };
      setCurrentUser(adminUser);
      setActiveDivisionFilter("ALL");
      return { success: true, user: adminUser };
    }

    // Fallback local lookup for demo mode
    const employees = JSON.parse(localStorage.getItem("sr_finance_employees")) || INITIAL_EMPLOYEES;
    const localUser = employees.find(
      (e) =>
        (e.username?.toLowerCase() === cleanId ||
          e.email?.toLowerCase() === cleanId ||
          e.id?.toLowerCase() === cleanId ||
          e.employeeId?.toLowerCase() === cleanId) &&
        e.password === password
    );

    if (localUser) {
      if (localUser.status === "Inactive") {
        return { success: false, message: "Account is inactive. Please contact system Administrator." };
      }
      localUser.role = (localUser.role || "").toUpperCase();
      setCurrentUser(localUser);
      setActiveDivisionFilter(localUser.role === "EMPLOYEE" ? localUser.division : "ALL");
      return { success: true, user: localUser };
    }

    return {
      success: false,
      message: "Invalid credentials or network error."
    };
  };

  const loginAsDemo = (role, division = "DIV1") => {
    const employees = JSON.parse(localStorage.getItem("sr_finance_employees")) || INITIAL_EMPLOYEES;
    let target;
    if (role === "ADMIN") {
      target = employees.find((e) => e.role === "ADMIN") || INITIAL_EMPLOYEES[0];
    } else {
      target = employees.find((e) => e.role === "EMPLOYEE" && e.division === division) || INITIAL_EMPLOYEES[1];
    }
    target.role = (target.role || "").toUpperCase();
    setCurrentUser(target);
    setActiveDivisionFilter(target.role === "ADMIN" ? "ALL" : target.division);
    return { success: true, user: target };
  };

  const logout = async () => {
    await logoutApi();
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
