# E-Reçete Mobile App - PRD

## Overview
React Native (Expo) mobile frontend for an existing Node.js + MySQL E-Prescription and Pharmacy Management backend. Uses Expo Router (file-based routing) + StyleSheet (native design), React Context for auth state.

## Tech Stack
- Frontend: Expo SDK 54, Expo Router, React Native 0.81, TypeScript, StyleSheet
- Backend (external, not in this repo): Node.js + Express + MySQL — assumed endpoints `/api/login`, `/api/prescriptions`, `/api/payments`, `/api/ai/chat`
- State: React Context (AuthContext)
- Phase 1 uses a mock API layer (`src/api/mockApi.ts`) — real backend URL will be wired in Phase 2/3

## Phase 1 - Delivered
- Role-based role selection entry screen (Doctor / Patient / Pharmacist) with mock login
- Stack navigation setup via Expo Router (`app/_layout.tsx`)
- **Pharmacy Sale Screen** (`app/pharmacy.tsx`): code entry → fetch prescription → drug list with line totals → confirmation dialog → mock `/api/payments` call → success receipt
- **AI Health Assistant Chat** (`app/ai-chat.tsx`): chat UI with context bar showing active meds, mock `/api/ai/chat` returning medication-context-aware replies, keyboard handling
- **Patient Home** (`app/patient.tsx`): list of active/passive prescriptions, entry point to AI chat with active meds passed as context
- **Doctor Screen** (`app/doctor.tsx`): placeholder, Phase 2
- Demo seed data: 2 prescriptions for patient TC `33333333333` (`RX-2026-001` active, `RX-2026-002` passed)

## Phase 2 - Planned
- Real authentication (JWT) + login form + role from backend
- Doctor: Inquire patient by TC → Create E-Prescription form → Generate code screen

## Phase 3 - Planned
- Swap mock API with real Node backend URL (axios client)
- Real AI chat via `/api/ai/chat` (Gemini on backend)
- Offline handling, error states, toasts

## Key Design Decisions
- Teal (#0ea5a4) primary color, medical/healthcare theme, clean cards with soft shadows
- File-based routing with Expo Router instead of App.js + React Navigation
- Mock API isolated in one file so swap to real backend is a single import change
