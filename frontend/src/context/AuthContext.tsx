import React, { createContext, useContext, useState, ReactNode } from "react";
import { User, Patient, Prescription } from "../api/client";

type AuthState = {
  user: User | null;
  setUser: (u: User | null) => void;
  patient: Patient | null;
  setPatient: (p: Patient | null) => void;
  lastRx: Prescription | null;
  setLastRx: (r: Prescription | null) => void;
};

const AuthCtx = createContext<AuthState>({
  user: null,
  setUser: () => {},
  patient: null,
  setPatient: () => {},
  lastRx: null,
  setLastRx: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [lastRx, setLastRx] = useState<Prescription | null>(null);
  return (
    <AuthCtx.Provider value={{ user, setUser, patient, setPatient, lastRx, setLastRx }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
