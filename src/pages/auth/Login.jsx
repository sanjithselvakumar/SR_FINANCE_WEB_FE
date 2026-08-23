import React, { useState } from "react";
import logoImg from "../../assets/logo.png";
import LoginForm from "../../components/auth/LoginForm";
import DemoCredentialButton from "../../components/auth/DemoCredentialButton";
import { ShieldCheck, User } from "lucide-react";
import "../../styles/login.css";

const Login = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const fillAdminCredentials = () => {
    setIdentifier("admin");
    setPassword("password123");
  };

  const fillEmployeeCredentials = () => {
    setIdentifier("emp_div1");
    setPassword("password123");
  };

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

        {/* 3. Quick Demo Credentials Section */}
        <section className="sr-demo-section" aria-label="Demo Credentials Access">
          <div className="sr-demo-title">QUICK DEMO CREDENTIALS:</div>
          <div className="sr-demo-buttons">
            <DemoCredentialButton
              label="Admin Login"
              icon={ShieldCheck}
              onClick={fillAdminCredentials}
            />
            <DemoCredentialButton
              label="Employee Login"
              icon={User}
              onClick={fillEmployeeCredentials}
            />
          </div>
        </section>
      </main>
    </div>
  );
};

export default Login;
