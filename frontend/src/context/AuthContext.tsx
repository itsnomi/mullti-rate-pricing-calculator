import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  login as loginRequest,
  signup as signupRequest,
} from "../api/auth.api";

import type { AuthUser } from "../types";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (
    email: string,
    password: string,
  ) => Promise<void>;
  signup: (
    email: string,
    password: string,
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({
  children,
}: AuthProviderProps) => {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [token, setToken] =
    useState<string | null>(() =>
      localStorage.getItem("token"),
    );

  useEffect(() => {
    const storedUser =
      localStorage.getItem("user");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (
    email: string,
    password: string,
  ) => {
    const result = await loginRequest({
      email,
      password,
    });

    localStorage.setItem(
      "token",
      result.token,
    );

    localStorage.setItem(
      "user",
      JSON.stringify(result.user),
    );

    setToken(result.token);
    setUser(result.user);
  };

  const signup = async (
    email: string,
    password: string,
  ) => {
    const result = await signupRequest({
      email,
      password,
    });

    localStorage.setItem(
      "token",
      result.token,
    );

    localStorage.setItem(
      "user",
      JSON.stringify(result.user),
    );

    setToken(result.token);
    setUser(result.user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider",
    );
  }

  return context;
};