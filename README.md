<div align="center">

# CareerOS

**A privacy-first, offline-first desktop career management & career planning workspace**

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Tauri](https://img.shields.io/badge/Tauri-2.x-24C8DB?style=flat-square&logo=tauri&logoColor=white)](https://tauri.app/)
[![SQLite](https://img.shields.io/badge/SQLite-Local_Native-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)

CareerOS is your personal career command center — a native Windows desktop application that keeps **all your data local, private, and durable**. Zero cloud accounts. Zero remote telemetry. 100% offline-first.

</div>

---

## ✨ Modules & Features

| Module | Description |
|---|---|
| ⚡ **Daily Today Focus** | Max 3 tasks, 1 Next Focused Move, 10-min timer, 1-click gentle rescheduling, no punitive streak counters |
| 🧭 **Career Plan Engine** | 5 Career Tracks, 7-Stage Validation Cycles (Learn → Test 1 → Review → Test 2 → Evidence → DoD → Review Date) |
| 📊 **Placement Readiness** | Transparent self-assessment readiness score based on verified evidence and completed cycles |
| 🏢 **Company Intelligence** | Source-backed, user-entered company requirements and cutoff notes with verification flags |
| 🗺️ **Roadmap & Milestones** | Visual milestone planner with progress sliders and linked tasks |
| 📅 **Calendar** | Unified month view of tasks, roadmap targets, and application deadlines |
| 📋 **Application Pipeline** | 5-Column Kanban: Applied → Test → Interview → Offer → Rejected |
| 🏆 **Verified Proof** | Hackathon wins, participation records, certificates, and GitHub links with explicit verification badges |
| 📄 **Resume Studio** | Dynamic resumes tailored to company & role with direct client-side PDF compilation |
| 🤖 **AI Drafting (Offline)** | Deterministic templates by default; optional local Ollama at `http://127.0.0.1:11434` |
| 🔒 **Hardened Vault** | Local file storage for PDF/PNG/JPEG/WebP (8 MB limit, magic byte validation, bytes out of SQLite) |
| 💾 **Dual Backups** | Full Archive Backup (Data + Vault Attachments) vs Data-Only JSON Export with confirmation safeguards |

---

## 🔐 Privacy & Local Data Architecture

CareerOS is designed with a **strict offline-first, least-privilege architecture**:

- **Canonical SQLite Storage** — All profile data, validation cycles, tasks, applications, and metadata live in local SQLite (`sqlite:careeros.db`) located in `%APPDATA%\com.careeros.desktop\careeros.db`.
- **Zero Cloud Telemetry** — Zero external analytics, tracking pixels, hosted auth, or remote databases.
- **Hardened Document Vault** — Certificates and assets are stored in `%APPDATA%\com.careeros.desktop\vault\`. Bytes remain outside SQLite, with size (<8 MB), MIME type, extension, and magic header byte verification.
- **Local AI Only** — When enabled, requests go exclusively to your local [Ollama](https://ollama.com) instance at `127.0.0.1:11434`. Disabled by default; zero hallucinations on unverified metrics.
- **Legacy Hosted Code Archived** — The original web prototype code is archived under `legacy-hosted/` and is completely inactive.

---

## 🏗️ Active Tech Stack

```
┌─────────────────────────────────────────────────────────┐
│                    Tauri 2 (Rust)                       │  ← Native Windows Desktop Shell
│  ┌───────────────────────────────────────────────────┐  │
│  │             React 19 + TypeScript                 │  │  ← Polished Navy/Brass/Parchment UI
│  │              Vite + TailwindCSS 4                 │  │
│  │  ┌─────────────────────────────────────────────┐  │  │
│  │  │   Typed SQLite Repository                   │  │  │  ← @tauri-apps/plugin-sql
│  │  │   Hardened Document Vault (Rust Commands)   │  │  │  ← Scoped local attachments
│  │  │   @react-pdf/renderer                       │  │  │  ← Client-side PDF export
│  │  │   Deterministic / Local Ollama Provider     │  │  │  ← Zero remote dependencies
│  │  └─────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

1. **Node.js**: v18+ or v20+ / v22+
2. **Rust & Cargo**: stable (MSVC toolchain on Windows, required for desktop packaging)
3. **Local Ollama** (Optional, for offline LLM rewriting)

### Development Commands

```bash
# 1. Run TypeScript check
npm run check

# 2. Run automated tests (Unit, SQLite Repository, Vault, Career Plan, AI)
npm test

# 3. Start local development server
npm run dev

# 4. Launch desktop development app
npm run tauri:dev
```

### Desktop Packaging

```bash
# Build native Windows installer (.msi / .exe)
npm run tauri:build
```
