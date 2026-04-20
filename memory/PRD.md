# E-Reçete Mobile App - PRD

## Overview
React Native (Expo) mobile frontend for an E-Prescription and Pharmacy Management System. Designed to pair with an existing Node.js + MySQL backend (endpoints: `/api/login`, `/api/prescriptions`, `/api/payments`, `/api/ai/chat`). All 3 phases (MVP → Auth + Doctor flow → Integration layer) are delivered.

## Tech Stack
- Expo SDK 54, Expo Router (file-based routing), React Native 0.81, TypeScript
- Styling: StyleSheet (native), teal (#0ea5a4) medical palette
- State: React Context (`AuthContext` holds user, patient, lastRx)
- API: Unified `api` client (`src/api/client.ts`) — auto-detects `EXPO_PUBLIC_NODE_API_URL`; falls back to in-memory mock

## Phase 1 - Delivered (MVP shell)
- Role selection + mock login, Stack navigation via `_layout.tsx`
- Pharmacy Sale Screen: RX code → drug list → confirm → mock ACID sale
- AI Health Assistant Chat: context-aware (active meds injected)
- Patient Home: active/passive prescriptions + entry to AI chat

## Phase 2 - Delivered (Auth + Doctor flow)
- Real login form (`app/index.tsx`): email + password + validation + error UI + quick-fill demo chips
- Doctor Home (`app/doctor.tsx`): TC inquiry → patient card (name, TC, age, gender, allergies) → "Create RX" CTA
- Create Prescription (`app/doctor-create.tsx`): dynamic drug rows with autocomplete from `DRUG_CATALOG`, dosage, qty, unit price, add/remove
- Generated Code (`app/doctor-generated.tsx`): success confirmation, large RX code, fake visual QR, Share API integration, order summary, total

## Phase 3 - Delivered (Integration layer)
- `src/api/client.ts`: single `api` object exporting `login`, `inquirePatientByTC`, `createPrescription`, `getPrescriptionByCode`, `getPatientPrescriptions`, `processSale`, `aiChat`
- When `EXPO_PUBLIC_NODE_API_URL` env var is set, uses real `fetch` with JWT Authorization header; otherwise silently falls back to mock
- Switch from mock to real backend = set one env var, zero code changes
- AI chat still MOCKED by user choice — backend `/api/ai/chat` will be called automatically when env var is set

## Test Credentials (Mock)
| Email | Password | Role |
|---|---|---|
| doctor@demo.com | 1234 | Doctor (Dr. Ayşe Yılmaz) |
| patient@demo.com | 1234 | Patient (Ali Kaya, TC 33333333333) |
| pharma@demo.com | 1234 | Pharmacist (Ecz. Mehmet Demir) |

Demo patient TCs for doctor inquiry: `33333333333`, `44444444444`, `55555555555`
Demo RX code for pharmacy: `RX-2026-001`

## Smart Business Enhancement
- Drug name autocomplete from `DRUG_CATALOG` speeds up prescription creation for doctors (reduces typing errors, improves conversion to completed RX)
- Share API on generated code screen enables doctors to instantly send RX codes via SMS/WhatsApp → patient engagement & pharmacy revenue capture

## Known Notes
- All AI chat responses are MOCKED (user's explicit choice). Real Gemini backend is wired and will activate when `EXPO_PUBLIC_NODE_API_URL` is provided.
- Authentication uses MOCKED JWT — when real backend is connected, `api.login` will POST to `/api/login` and expect `{ id, name, tc, role, email, token }` response.
- Expo web `"shadow*" deprecated` warnings are cosmetic only (iOS/Android render correctly).
