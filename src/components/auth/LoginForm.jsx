import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LoginInput from "./LoginInput";
import { UserRound, LockKeyhole, Eye, EyeOff, AlertCircle } from "lucide-react";

const LoginForm = ({ identifier, setIdentifier, password, setPassword }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!identifier.trim()) {
      setErrorMessage("Please enter your Email or Employee ID.");
      return;
    }
    if (!password) {
      setErrorMessage("Please enter your password.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await login(identifier, password);
      setIsLoading(false);

      if (res && res.success) {
        if (res.user?.role === "ADMIN") {
          navigate("/admin");
        } else {
          navigate("/employee");
        }
      } else {
        setErrorMessage(res?.message || "Invalid credentials. Please try again.");
      }
    } catch (err) {
      setIsLoading(false);
      setErrorMessage("An error occurred during login. Please try again.");
    }
  };

  const togglePasswordVisibility = (e) => {
    e.preventDefault();
    setShowPassword((prev) => !prev);
  };

  return (
    <div className="sr-login-card">
      <h2 className="sr-card-title">
        Welcome Back <span role="img" aria-label="wave">👋</span>
      </h2>

      {errorMessage && (
        <div className="sr-error-alert">
          <AlertCircle size={16} style={{ shrink: 0 }} />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleLogin} noValidate>
        <LoginInput
          id="email-employee-id"
          label="Email / Employee ID"
          type="text"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="Enter email or employee ID"
          leftIcon={UserRound}
          autoComplete="username"
        />

        <LoginInput
          id="password"
          label="Password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter password"
          leftIcon={LockKeyhole}
          autoComplete="current-password"
          rightAction={
            <button
              type="button"
              onClick={togglePasswordVisibility}
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={{ background: "none", border: "none", cursor: "pointer", display: "flex", padding: 0 }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          }
        />

        <button type="submit" disabled={isLoading} className="sr-login-btn">
          {isLoading ? "LOGGING IN..." : "LOGIN"}
        </button>
      </form>
    </div>
  );
};

export default LoginForm;
