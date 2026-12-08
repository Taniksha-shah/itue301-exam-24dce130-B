import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// No token -> back to login ("/").
// Optional requiredRole -> wrong role is sent to /my-parcels.
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  if (!token) return <Navigate to="/" replace />;
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />;
  }
  return children;
}
