import { useEffect } from 'react';
import { useAuthStore } from '../store';

export const useAuth = () => {
  const { user, isAuthenticated, isLoading, error, login, logout, checkAuth, clearError } =
    useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    clearError,
  };
};
