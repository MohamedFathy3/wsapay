/* eslint-disable @typescript-eslint/no-explicit-any */
// src/hooks/useAuth.ts
import { useCallback, useEffect, useState } from "react";
import { authService } from "@/services/auth.service";
import { extractApiError } from "@/lib/api-error";
import { tokenService } from "@/services/token.service";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import type { User } from "@/types/auth.types";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(() => authService.getCurrentUser());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!tokenService.getToken());
  const navigate = useNavigate();

  // ✅ دالة جلب المستخدم - استخدم authService.checkAuth()
  const fetchUser = useCallback(async () => {
    try {
      const userData = await authService.checkAuth();
      if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
        return userData;
      } else {
        tokenService.removeToken();
        setUser(null);
        setIsAuthenticated(false);
        return null;
      }
    } catch (error: any) {
      console.error("Error fetching user:", error);
      throw error;
    }
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        setIsLoading(true);
        const userData = await authService.checkAuth();

        if (userData) {
          setUser(userData);
          setIsAuthenticated(true);
        } else {
          tokenService.removeToken();
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.error("Auth check error:", err);
        tokenService.removeToken();
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await authService.login(email, password);
      setUser(result.user);
      setIsAuthenticated(true);

      return result;
    } catch (err: any) {
      setError(extractApiError(err, "Login failed"));
      setIsAuthenticated(false);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
    navigate({ to: "/" });
  };

  return {
    user,
    isLoading,
    error,
    isAuthenticated,
    login,
    logout,
    refreshUser: fetchUser,
  };
};
