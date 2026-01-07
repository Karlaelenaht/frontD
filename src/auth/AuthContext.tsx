import React, { createContext, useContext, useMemo, useState } from "react";
import * as AuthAPI from "../api/auth";

type Role = "user" | "admin" | null;

type AuthState = {
  token: string | null;
  role: Role;
  login: (curp: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [role, setRole] = useState<Role>((localStorage.getItem("role") as Role) ?? null);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken(null);
    setRole(null);
  };

  const login = async (curp: string, password: string) => {
    const res = await AuthAPI.login(curp, password);
    localStorage.setItem("token", res.token);
    const r = (res.role ?? "user") as Role; // si backend no manda rol, por default user
    localStorage.setItem("role", r ?? "user");
    setToken(res.token);
    setRole(r);
  };

  const value = useMemo(() => ({ token, role, login, logout }), [token, role]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
