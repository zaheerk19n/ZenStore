// src/components/auth/AuthInitializer.tsx

import { useEffect, useRef } from "react";
import { initializeAuth } from "../../redux/features/auth/authSlice";
import { useAppDispatch } from "../../redux/hooks";

const AuthInitializer = () => {
  const dispatch = useAppDispatch();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;

    started.current = true;
    dispatch(initializeAuth());
  }, [dispatch]);

  return null;
};

export default AuthInitializer;