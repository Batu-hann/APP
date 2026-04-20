// Mock API layer simulating the existing Node.js backend
// Real endpoints assumed: /api/login, /api/prescriptions, /api/payments, /api/ai/chat
// Replace EXPO_PUBLIC_NODE_API_URL in .env and swap these with real fetch calls later.

export type Role = "doctor" | "pharmacist" | "patient";

export type User = {
  id: string;
  name: string;
  tc: string;
  role: Role;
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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Demo seeded users
export const DEMO_USERS: Record<Role, User> = {
  doctor: { id: "d-1", name: "Dr. Ayşe Yılmaz", tc: "11111111111", role: "doctor" },
  pharmacist: { id: "p-1", name: "Ecz. Mehmet Demir", tc: "22222222222", role: "pharmacist" },
  patient: { id: "pt-1", name: "Ali Kaya", tc: "33333333333", role: "patient" },
};

// Demo seeded prescriptions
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

export async function mockLogin(role: Role): Promise<User> {
  await sleep(400);
  return DEMO_USERS[role];
}

export async function mockGetPrescriptionByCode(code: string): Promise<Prescription> {
  await sleep(500);
  const found = PRESCRIPTIONS.find((p) => p.code.toLowerCase() === code.trim().toLowerCase());
  if (!found) throw new Error("Bu kod ile reçete bulunamadı.");
  if (found.status === "passive") throw new Error("Bu reçete zaten işlem görmüş.");
  return found;
}

export async function mockGetPatientPrescriptions(tc: string): Promise<Prescription[]> {
  await sleep(400);
  return PRESCRIPTIONS.filter((p) => p.patientTC === tc);
}

export async function mockProcessSale(code: string): Promise<{ ok: true; total: number; receipt: string }> {
  await sleep(800);
  const p = PRESCRIPTIONS.find((x) => x.code === code);
  if (!p) throw new Error("Reçete bulunamadı.");
  if (p.status === "passive") throw new Error("Reçete zaten işlendi.");
  p.status = "passive"; // simulate inventory deduction + ACID tx
  const total = p.drugs.reduce((s, d) => s + d.unitPrice * d.quantity, 0);
  return { ok: true, total, receipt: `RCPT-${Date.now()}` };
}

// Context-aware AI mock: response takes patient's active meds into account
export async function mockAiChat(
  message: string,
  activeMeds: string[]
): Promise<string> {
  await sleep(900);
  const medsLine =
    activeMeds.length > 0
      ? `Aktif ilaçlarınızı (${activeMeds.join(", ")}) dikkate alarak yanıtlıyorum. `
      : "";
  const lower = message.toLowerCase();

  if (lower.includes("ağrı") || lower.includes("baş"))
    return `${medsLine}Başağrısı için Paracetamol kullanıyorsanız, 24 saat içinde 4 gramı aşmayın. Bol su için ve dinlenin. Şiddetli/ sürekli ağrıda hekime başvurun.`;
  if (lower.includes("yan etki") || lower.includes("side"))
    return `${medsLine}Yaygın yan etkiler: mide bulantısı, uyku hali, cilt döküntüsü. Nefes darlığı veya alerji belirtisi oluşursa acil servise gidin.`;
  if (lower.includes("ne zaman") || lower.includes("saat"))
    return `${medsLine}Antibiyotiği eşit aralıklarla (örn. 8 saatte bir) ve yemekle birlikte alın. Dozu atlamayın.`;
  if (lower.includes("alkol"))
    return `${medsLine}Reçeteli ilaçlarınızla alkol tüketimi önerilmez; etkileşim riski vardır.`;
  return `${medsLine}Sorunuzu aldım: "${message}". Bu bir MVP mock yanıttır; gerçek entegrasyonda backendteki /api/ai/chat Gemini AI ile bağlanacaktır. Lütfen tıbbi kararlar için hekiminize danışın.`;
}
