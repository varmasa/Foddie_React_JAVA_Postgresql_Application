
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  authService,
  getToken,
  removeToken,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      return null;
    }

    const profile = await authService.getProfile();
    setUser(profile.user || profile);
    return profile.user || profile;
  }, []);

  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      if (!getToken()) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const profile = await authService.getProfile();

        if (active) {
          setUser(profile.user || profile);
        }
      } catch (error) {
        removeToken();

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  const login = async (credentials) => {
    const data = await authService.login(credentials);

    try {
      const profile = await authService.getProfile();
      setUser(profile.user || profile);
    } catch (error) {
      // Fall back to the user object returned by the login API.
      if (data.user) {
        setUser(data.user);
      } else {
        removeToken();
        throw error;
      }
    }

    return data;
  };

  const register = async (userData) => {
    return authService.register(userData);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      removeToken();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        refreshProfile,
      }}
    >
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
