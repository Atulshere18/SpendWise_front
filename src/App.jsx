
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

function ComingSoon({ title }) {
  return (
    <div className="sw-card flex min-h-[350px] flex-col items-center justify-center p-8 text-center">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-sm sw-text-muted">
        This section will be implemented in the next development steps.
      </p>
    </div>
  );
}

const sections = [
  ["transactions", "Transactions"],
  ["accounts", "Accounts"],
  ["budgets", "Budgets"],
  ["recurring", "Recurring Transactions"],
  ["goals", "Savings Goals"],
  ["analytics", "Analytics"],
  ["settings", "Settings"],
];

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Dashboard />} />

              {sections.map(([path, title]) => (
                <Route
                  key={path}
                  path={path}
                  element={<ComingSoon title={title} />}
                />
              ))}
            </Route>
          </Route>

          <Route path="*" element={<ComingSoon title="Page not found" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
