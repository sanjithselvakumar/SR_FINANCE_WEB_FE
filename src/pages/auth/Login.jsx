import React, { useState } from "react";
import logoImg from "../../assets/logo.png";
import LoginForm from "../../components/auth/LoginForm";
import "../../styles/login.css";

const Login = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="sr-login-container">
      {/* 1. Header & Logo Section */}
      <header className="sr-login-header">
        <img src={logoImg} alt="SR FINANCE Logo" className="sr-login-logo" />
        <h1 className="sr-brand-name">SR FINANCE</h1>
        <p className="sr-brand-tagline">GROW YOUR BUSINESS</p>
      </header>

      {/* 2. Login Card Container */}
      <main className="w-full flex flex-col items-center">
        <LoginForm
          identifier={identifier}
          setIdentifier={setIdentifier}
          password={password}
          setPassword={setPassword}
        />
      </main>
    </div>
  );
};

export default Login;
