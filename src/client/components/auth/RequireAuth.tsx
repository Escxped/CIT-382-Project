import { Navigate, Outlet, useLocation } from "react-router-dom";

function hasToken(): boolean {
  const token = localStorage.getItem("token");
  return !!token && token.trim().length > 0;
}

export default function RequireAuth() {
  const location = useLocation();

  if (!hasToken()) {
    // send them to login, and remember where they tried to go
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
