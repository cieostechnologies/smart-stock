import { useEffect } from "react";
import useAuthStore from "../../stores/authStore";

const AuthInitializer = ({ children }) => {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    if (!isInitialized) {
      initializeAuth();
    }
  }, [isInitialized, initializeAuth]);

  if (!isInitialized) {
    return (
      <div className="app-loading">
        <div className="loading-spinner" />
        <p>Loading Smart Stock...</p>
      </div>
    );
  }

  return children;
};

export default AuthInitializer;
