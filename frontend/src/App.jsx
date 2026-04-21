import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { Login } from "./pages/Login.jsx";
import { Register } from "./pages/Register.jsx";
import { Home } from "./pages/Home.jsx";
import { History } from "./pages/History.jsx";
import { RoomDetails } from "./pages/RoomDetails.jsx";
import { RoomConfig } from "./pages/RoomConfig.jsx";
import { FurniturePage } from "./pages/FurniturePage.jsx";
import { GeneratedLayout } from "./pages/GeneratedLayout.jsx";
import { LayoutSummary } from "./pages/LayoutSummary.jsx";

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-600">
        Loading…
      </div>
    );
  }
  return <Navigate to={user ? "/home" : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        }
      />
      <Route
        path="/room"
        element={
          <ProtectedRoute>
            <RoomDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/configure"
        element={
          <ProtectedRoute>
            <RoomConfig />
          </ProtectedRoute>
        }
      />
      <Route
        path="/furniture"
        element={
          <ProtectedRoute>
            <FurniturePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/layout-preview"
        element={
          <ProtectedRoute>
            <GeneratedLayout />
          </ProtectedRoute>
        }
      />
      <Route
        path="/summary/:id"
        element={
          <ProtectedRoute>
            <LayoutSummary />
          </ProtectedRoute>
        }
      />
      <Route
        path="/summary"
        element={
          <ProtectedRoute>
            <LayoutSummary />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
