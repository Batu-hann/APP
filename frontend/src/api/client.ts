// Unified API client. When EXPO_PUBLIC_NODE_API_URL is set, calls real Node backend.
// Otherwise falls back to the in-memory mock. Phase 3 integration layer.
import * as mock from "./mockApi";
import type { Drug, Patient, Prescription, User } from "./mockApi";

const BASE = process.env.EXPO_PUBLIC_NODE_API_URL?.trim();
const useReal = !!BASE;

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(body || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  isReal: useReal,

  login: async (email: string, password: string): Promise<User> =>
    useReal
      ? req<User>("/api/login", { method: "POST", body: JSON.stringify({ email, password }) })
      : mock.mockLoginWithCredentials(email, password),

  inquirePatientByTC: async (tc: string): Promise<Patient> =>
    useReal
      ? req<Patient>(`/api/patients/${encodeURIComponent(tc)}`)
      : mock.mockInquirePatientByTC(tc),

  createPrescription: async (doctor: User, patient: Patient, drugs: Omit<Drug, "id">[]): Promise<Prescription> =>
    useReal
      ? req<Prescription>("/api/prescriptions", {
          method: "POST",
          body: JSON.stringify({ doctorId: doctor.id, patientTC: patient.tc, drugs }),
          headers: doctor.token ? { Authorization: `Bearer ${doctor.token}` } : {},
        })
      : mock.mockCreatePrescription(doctor, patient, drugs),

  getPrescriptionByCode: async (code: string): Promise<Prescription> =>
    useReal
      ? req<Prescription>(`/api/prescriptions/${encodeURIComponent(code)}`)
      : mock.mockGetPrescriptionByCode(code),

  getPatientPrescriptions: async (tc: string): Promise<Prescription[]> =>
    useReal
      ? req<Prescription[]>(`/api/patients/${encodeURIComponent(tc)}/prescriptions`)
      : mock.mockGetPatientPrescriptions(tc),

  processSale: async (code: string): Promise<{ ok: true; total: number; receipt: string }> =>
    useReal
      ? req("/api/payments", { method: "POST", body: JSON.stringify({ code }) })
      : mock.mockProcessSale(code),

  aiChat: async (message: string, activeMeds: string[]): Promise<string> => {
    if (useReal) {
      const r = await req<{ reply: string }>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message, activeMeds }),
      });
      return r.reply;
    }
    return mock.mockAiChat(message, activeMeds);
  },
};

export type { User, Drug, Patient, Prescription } from "./mockApi";
