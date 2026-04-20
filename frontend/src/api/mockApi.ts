// Mock API + public types. Real backend integration lives in ./client.ts which falls back here.
export type Role = "doctor" | "pharmacist" | "patient";

export type User = {
  id: string;
  name: string;
  tc: string;
  role: Role;
  email: string;
  token?: string;
};

export type Drug = {
  id: string;
  name: string;
  dosage: string;
  quantity: number;
  unitPrice: number;
};

export type Prescription = {
  code: string;
  patientName: string;
  patientTC: string;
  doctorName: string;
  issuedAt: string;
  status: "active" | "passive";
  drugs: Drug[];
};

export type Patient = {
  name: string;
  tc: string;
  age: number;
  gender: "M" | "F";
  allergies: string[];
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const USERS: Record<string, User & { password: string }> = {
  "doctor@demo.com": {
    id: "d-1",
    name: "Dr. Ayşe Yılmaz",
    tc: "11111111111",
    role: "doctor",
    email: "doctor@demo.com",
    password: "1234",
  },
  "pharma@demo.com": {
    id: "p-1",
    name: "Ecz. Mehmet Demir",
    tc: "22222222222",
    role: "pharmacist",
    email: "pharma@demo.com",
    password: "1234",
  },
  "patient@demo.com": {
    id: "pt-1",
    name: "Ali Kaya",
    tc: "33333333333",
    role: "patient",
    email: "patient@demo.com",
    password: "1234",
  },
};

const PATIENTS: Patient[] = [
  { name: "Ali Kaya", tc: "33333333333", age: 34, gender: "M", allergies: ["Penisilin"] },
  { name: "Zeynep Çelik", tc: "44444444444", age: 28, gender: "F", allergies: [] },
  { name: "Hasan Güneş", tc: "55555555555", age: 62, gender: "M", allergies: ["Aspirin"] },
];

const PRESCRIPTIONS: Prescription[] = [
  {
    code: "RX-2026-001",
    patientName: "Ali Kaya",
    patientTC: "33333333333",
    doctorName: "Dr. Ayşe Yılmaz",
    issuedAt: "2026-02-10",
    status: "active",
    drugs: [
      { id: "drg-1", name: "Amoxicillin 500mg", dosage: "1x3, 7 gün", quantity: 21, unitPrice: 45 },
      { id: "drg-2", name: "Paracetamol 500mg", dosage: "1x2, ihtiyaç halinde", quantity: 10, unitPrice: 18 },
    ],
  },
  {
    code: "RX-2026-002",
    patientName: "Ali Kaya",
    patientTC: "33333333333",
    doctorName: "Dr. Ayşe Yılmaz",
    issuedAt: "2026-01-28",
    status: "passive",
    drugs: [
      { id: "drg-3", name: "Ibuprofen 400mg", dosage: "1x2, 5 gün", quantity: 10, unitPrice: 25 },
    ],
  },
];

export const DRUG_CATALOG = [
  "Amoxicillin 500mg",
  "Paracetamol 500mg",
  "Ibuprofen 400mg",
  "Metformin 850mg",
  "Atorvastatin 20mg",
  "Omeprazol 20mg",
  "Loratadin 10mg",
  "Ventolin İnhaler",
];

export async function mockLoginWithCredentials(email: string, password: string): Promise<User> {
  await sleep(500);
  const u = USERS[email.trim().toLowerCase()];
  if (!u || u.password !== password) throw new Error("E-posta veya şifre hatalı.");
  const { password: _pw, ...user } = u;
  return { ...user, token: `mock-jwt-${Date.now()}` };
}

export async function mockInquirePatientByTC(tc: string): Promise<Patient> {
  await sleep(450);
  const p = PATIENTS.find((x) => x.tc === tc.trim());
  if (!p) throw new Error("Bu TC ile hasta bulunamadı.");
  return p;
}

export async function mockCreatePrescription(
  doctor: User,
  patient: Patient,
  drugs: Omit<Drug, "id">[]
): Promise<Prescription> {
  await sleep(700);
  if (drugs.length === 0) throw new Error("En az bir ilaç eklemelisiniz.");
  const code = `RX-2026-${String(PRESCRIPTIONS.length + 1).padStart(3, "0")}`;
  const rx: Prescription = {
    code,
    patientName: patient.name,
    patientTC: patient.tc,
    doctorName: doctor.name,
    issuedAt: new Date().toISOString().slice(0, 10),
    status: "active",
    drugs: drugs.map((d, i) => ({ ...d, id: `drg-${Date.now()}-${i}` })),
  };
  PRESCRIPTIONS.push(rx);
  return rx;
}

export async function mockGetPrescriptionByCode(code: string): Promise<Prescription> {
  await sleep(400);
  const found = PRESCRIPTIONS.find((p) => p.code.toLowerCase() === code.trim().toLowerCase());
  if (!found) throw new Error("Bu kod ile reçete bulunamadı.");
  if (found.status === "passive") throw new Error("Bu reçete zaten işlem görmüş.");
  return found;
}

export async function mockGetPatientPrescriptions(tc: string): Promise<Prescription[]> {
  await sleep(350);
  return PRESCRIPTIONS.filter((p) => p.patientTC === tc);
}

export async function mockProcessSale(code: string): Promise<{ ok: true; total: number; receipt: string }> {
  await sleep(700);
  const p = PRESCRIPTIONS.find((x) => x.code === code);
  if (!p) throw new Error("Reçete bulunamadı.");
  if (p.status === "passive") throw new Error("Reçete zaten işlendi.");
  p.status = "passive";
  const total = p.drugs.reduce((s, d) => s + d.unitPrice * d.quantity, 0);
  return { ok: true, total, receipt: `RCPT-${Date.now()}` };
}

export async function mockAiChat(message: string, activeMeds: string[]): Promise<string> {
  await sleep(800);
  const medsLine =
    activeMeds.length > 0
      ? `Aktif ilaçlarınızı (${activeMeds.join(", ")}) dikkate alarak yanıtlıyorum. `
      : "";
  const lower = message.toLowerCase();
  if (lower.includes("ağrı") || lower.includes("baş"))
    return `${medsLine}Başağrısı için Paracetamol kullanıyorsanız 24 saatte 4 g'ı aşmayın. Bol su için, dinlenin. Şiddetli/sürekli ağrıda hekime başvurun.`;
  if (lower.includes("yan etki"))
    return `${medsLine}Yaygın yan etkiler: mide bulantısı, uyku hali, cilt döküntüsü. Nefes darlığı veya alerji belirtilerinde acile başvurun.`;
  if (lower.includes("ne zaman") || lower.includes("saat"))
    return `${medsLine}Antibiyotikleri eşit aralıklarla (örn. 8 saatte bir), tok karnına alın. Dozu atlamayın, kürü tamamlayın.`;
  if (lower.includes("alkol"))
    return `${medsLine}Reçeteli ilaçlarınızla alkol tüketimi önerilmez; karaciğer ve etkileşim riski vardır.`;
  if (lower.includes("gebe") || lower.includes("hamile"))
    return `${medsLine}Hamilelik durumunda ilaç kullanımı kesinlikle hekim onayı gerektirir. Lütfen doktorunuza danışın.`;
  return `${medsLine}Sorunuzu aldım: "${message}". Tıbbi kararlar için hekiminize danışın. (Phase 3'te gerçek Gemini backend'e bağlanacak.)`;
}
