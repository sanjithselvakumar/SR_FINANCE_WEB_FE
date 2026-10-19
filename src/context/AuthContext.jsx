import React, { createContext, useContext, useState, useEffect } from "react";
import { loginApi, logoutApi, getProfileApi } from "../services/api";

export const DEFAULT_USER_AVATAR = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    let user = null;
    const genericSaved = sessionStorage.getItem("sr_finance_user");
    if (genericSaved) {
      try {
        user = JSON.parse(genericSaved);
      } catch (e) {}
    }
    if (!user) {
      const adminSaved = sessionStorage.getItem("sr_finance_admin_user");
      if (adminSaved) {
        try {
          user = JSON.parse(adminSaved);
        } catch (e) {}
      } else {
        const empSaved = sessionStorage.getItem("sr_finance_employee_user");
        if (empSaved) {
          try {
            user = JSON.parse(empSaved);
          } catch (e) {}
        }
      }
    }
    if (user) {
      const customAvatar = localStorage.getItem("sr_finance_user_avatar");
      user.avatar = customAvatar || user.avatar || DEFAULT_USER_AVATAR;
    }
    return user;
  });

  const [activeDivisionFilter, setActiveDivisionFilter] = useState(() => {
    return (
      sessionStorage.getItem("sr_finance_admin_active_div") ||
      sessionStorage.getItem("sr_finance_active_div") ||
      "ALL"
    );
  });

  // Verify and synchronize profile with active backend session on refresh/mount
  useEffect(() => {
    let isMounted = true;
    const syncProfileWithBackend = async () => {
      const sessId =
        sessionStorage.getItem("sr_finance_session_id") ||
        sessionStorage.getItem("sr_finance_admin_session_id") ||
        sessionStorage.getItem("sr_finance_employee_session_id");

      if (!sessId) return;

      try {
        const res = await getProfileApi();
        if (isMounted && res && res.success && res.data) {
          const backendUser = res.data;
          const normalizedRole = (backendUser.role || "").toUpperCase();
          const normalizedUser = {
            ...backendUser,
            role: normalizedRole,
            division: backendUser.divisionId ? `DIV${backendUser.divisionId}` : (backendUser.division || "ALL")
          };

          const customAvatar = localStorage.getItem("sr_finance_user_avatar");
          normalizedUser.avatar = customAvatar || normalizedUser.avatar || DEFAULT_USER_AVATAR;

          setCurrentUser((prev) => {
            if (!prev || prev.id !== normalizedUser.id || prev.role !== normalizedUser.role) {
              return normalizedUser;
            }
            return prev;
          });

          sessionStorage.setItem("sr_finance_user", JSON.stringify(normalizedUser));
          sessionStorage.setItem("sr_finance_session_id", sessId);

          if (normalizedRole === "ADMIN") {
            sessionStorage.setItem("sr_finance_admin_user", JSON.stringify(normalizedUser));
            sessionStorage.setItem("sr_finance_admin_session_id", sessId);
            sessionStorage.removeItem("sr_finance_employee_session_id");
            sessionStorage.removeItem("sr_finance_employee_user");
          } else {
            sessionStorage.setItem("sr_finance_employee_user", JSON.stringify(normalizedUser));
            sessionStorage.setItem("sr_finance_employee_session_id", sessId);
            sessionStorage.removeItem("sr_finance_admin_session_id");
            sessionStorage.removeItem("sr_finance_admin_user");
          }
        }
      } catch (err) {
        // Interceptor handles 401 if expired
      }
    };

    syncProfileWithBackend();
    return () => {
      isMounted = false;
    };
  }, []);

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
        const customAvatar = localStorage.getItem("sr_finance_user_avatar");
        user.avatar = customAvatar || user.avatar || DEFAULT_USER_AVATAR;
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

  const updateCurrentUser = (fieldsToUpdate) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...fieldsToUpdate };
      if (fieldsToUpdate.avatar) {
        localStorage.setItem("sr_finance_user_avatar", fieldsToUpdate.avatar);
      } else if (fieldsToUpdate.avatar === null || fieldsToUpdate.avatar === "") {
        localStorage.removeItem("sr_finance_user_avatar");
        updated.avatar = DEFAULT_USER_AVATAR;
      }
      return updated;
    });
  };

  const isAdmin = currentUser?.role === "ADMIN";
  const isEmployee = currentUser?.role === "EMPLOYEE";
  const userDivision = currentUser?.division || "ALL";

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        updateCurrentUser,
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
