import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function ProtectedRoute() {
  const { token } = useAuth(); //buat ngmabil token yang sedang di pakai 
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  } //??

  return <Outlet />; //kalo token tersedia outlet ini bertindak sebagai pintu bagi postformpage untuk merender halaman
}