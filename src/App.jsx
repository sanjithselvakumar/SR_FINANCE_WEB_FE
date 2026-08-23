import React from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { FinanceProvider } from "./context/FinanceContext";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <AuthProvider>
      <FinanceProvider>
        <Router>
          <AppRoutes />
        </Router>
      </FinanceProvider>
    </AuthProvider>
  );
}

export default App;
