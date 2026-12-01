import { lazy, Suspense } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import OfflineBanner from "./components/OfflineBanner";
import LoginPage from "./pages/LoginPage.jsx";
import "./App.css";

const StoreApp = lazy(() => import("./StoreApp.jsx"));

export default function App() {
  const { user, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <main className="page-section">
        Checking session...
      </main>
    );
  }

  if (user || location.pathname === "/register") {
    return (
      <Suspense fallback={<div role="status">Loading SoleMate…</div>}>
        <StoreApp />
      </Suspense>
    );
  }

  if (location.pathname !== "/login") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-shell">
      <OfflineBanner />
      <main>
        <LoginPage />
      </main>
    </div>
  );
}
