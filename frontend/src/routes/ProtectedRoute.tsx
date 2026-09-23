import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../redux/hooks";
import {
  selectAuthInitialized,
  selectIsAuthenticated,
} from "../redux/features/auth/authSelectors";

const ProtectedRoute = () => {
  const isAuthenticated = useAppSelector(
    selectIsAuthenticated
  );

  const isInitialized = useAppSelector(
    selectAuthInitialized
  );

  if (!isInitialized) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;