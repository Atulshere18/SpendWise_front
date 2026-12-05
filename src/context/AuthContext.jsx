
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { authService } from "../services/authService";
import { setAccessToken } from "../services/api";

const AuthContext = createContext(null);

// Share one refresh request across StrictMode effect executions.
let sessionRefreshPromise = null;

const refreshSession = () => {
  if (!sessionRefreshPromise) {
    sessionRefreshPromise = authService
      .refresh()
      .finally(() => {
        sessionRefreshPromise = null;
      });
  }

  return sessionRefreshPromise;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const applyAuth = useCallback((data) => {
    setAccessToken(data.accessToken);
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    applyAuth(data);
    return data.user;
  }, [applyAuth]);

  const register = useCallback(async (payload) => {
    const data = await authService.register(payload);
    applyAuth(data);
    return data.user;
  }, [applyAuth]);

  useEffect(() => {
    let mounted = true;

    const initializeSession = async () => {
      try {
        const data = await refreshSession();

        if (mounted) {
          applyAuth(data);
        }
      } catch (error) {
        if (mounted) {
          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    initializeSession();

    return () => {
      mounted = false;
    };
  }, [applyAuth]);

  useEffect(() => {
    const handleSessionExpired = () => {
      setAccessToken(null);
      setUser(null);
    };

    window.addEventListener(
      "spendwise:session-expired",
      handleSessionExpired
    );

    return () => {
      window.removeEventListener(
        "spendwise:session-expired",
        handleSessionExpired
      );
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
