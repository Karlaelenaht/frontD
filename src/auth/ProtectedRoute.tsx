import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

const DEV_BYPASS_AUTH = true; // <-- ponlo en true para desactivar la autenticación para desarrollo

export default function ProtectedRoute({ allow }: { allow?: ("user" | "admin")[] }) {
  if (DEV_BYPASS_AUTH) return <Outlet />;

  const { token, role } = useAuth();

  if (!token) return <Navigate to="/login" replace />;

  if (allow && role && !allow.includes(role)) {
    return <Navigate to={role === "admin" ? "/admin" : "/user"} replace />;
  }

  return <Outlet />;
}
