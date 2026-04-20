import React, { createContext, useContext, useState, ReactNode } from "react";
import { User } from "../api/mockApi";

type AuthState = {
  user: User | null;
  setUser: (u: User | null) => void;
};

const AuthCtx = createContext<AuthState>({ user: null, setUser: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  return <AuthCtx.Provider value={{ user, setUser }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
