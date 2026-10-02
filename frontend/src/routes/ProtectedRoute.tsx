import { Navigate, Outlet } from "react-router-dom";

import { useAppSelector } from "../redux/hooks";

import {
  selectAuthInitialized,
  selectIsAuthenticated,
} from "../redux/features/auth/authSelectors";

import ZenStoreLoader from "../components/common/ZenStoreLoader";

const ProtectedRoute = () => {
  const isAuthenticated = useAppSelector(
    selectIsAuthenticated
  );

  const isInitialized = useAppSelector(
    selectAuthInitialized
  );

  if (!isInitialized) {
    return <ZenStoreLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;