# CareerOS Offline-First Conversion Audit

## 1. Executive Summary
This document audits all dependencies on hosted backends, cloud databases, hosted OAuth, cloud asset storage, and server-side LLMs in the original CareerOS codebase, and details the offline-first replacement architecture for the Windows desktop application.

---

## 2. Dependency Audit Matrix

| Category | Hosted Implementation in Original App | Offline Desktop Replacement (Tauri 2) | Security & Privacy Impact |
| :--- | :--- | :--- | :--- |
| **Authentication & Session** | Hosted OAuth via Manus Auth (`server/_core/oauth.ts`, `server/_core/cookies.ts`, `client/src/_core/hooks/useAuth.ts`, `COOKIE_NAME`) | Single-user local profile. No login required. First-run onboarding flow initializes the local profile. | Zero network traffic; no remote sessions or cookies. |
| **Server & RPC Transport** | Node.js Express server (`server/_core/index.ts`) + tRPC client/server (`server/_core/trpc.ts`, `client/src/lib/trpc.ts`, `@trpc/react-query`) | Typed local repository layer (`src/lib/repository.ts` / SQLite bridge). Direct async calls with React Query. | Eliminates network latency, port conflicts, and remote attack surfaces. |
| **Database & Persistence** | MySQL database accessed via Drizzle ORM (`drizzle/schema.ts`, `server/db.ts`, `mysql2`) | Local SQLite database (`careeros.db`) located in Windows AppData with versioned migrations in `src-tauri/migrations/`. | 100% local, private data storage on the user's laptop. |
| **Asset & File Storage** | Cloud AWS S3 / storage proxy (`server/storage.ts`, `server/_core/storageProxy.ts`, `@aws-sdk/client-s3`) | Local vault directory (`vault/`) inside AppData. Metadata in SQLite, binary files stored locally with base64/file URL loading. | Certificates and documents never leave the laptop. |
| **AI / LLM Integration** | Server-side Forge/Manus LLM calls (`server/_core/llm.ts`) using `BUILT_IN_FORGE_API_KEY` & `BUILT_IN_FORGE_API_URL` | Local `AiProvider` architecture. Default: `disabled`. Optional: `ollama-local` talking strictly to `http://127.0.0.1:11434`. Future: optional cloud adapter with OS secure store. | No hardcoded API keys; no data sent to external AI servers by default. |
| **Development & Telemetry** | Manus debug collector (`vitePluginManusDebugCollector`, `debug-collector.js`, `vite-plugin-manus-runtime`) | Removed / cleaned up in desktop configuration. | No telemetry or log forwarding. |

---

## 3. Database Schema Mapping (MySQL -> SQLite)

| Entity | MySQL (Hosted) | SQLite (Offline Desktop) | Key Changes |
| :--- | :--- | :--- | :--- |
| `profile` | `careerProfiles` (linked by `userId`) | `career_profile` (single row id=1) | Removed `userId`, stored directly in local SQLite. |
| `milestones` | `roadmapMilestones` | `roadmap_milestones` | `timestamp` -> `INTEGER` (Unix ms or ISO text), `mysqlEnum` -> `TEXT`. |
| `tasks` | `careerTasks` | `career_tasks` | Added focus metadata (`isTodayFocus`, `focusOrder`, `rescheduledCount`). |
| `applications` | `jobApplications` | `job_applications` | Statuses preserved: `applied`, `test`, `interview`, `offer`, `rejected`. |
| `achievements` | `achievements` | `achievements` | JSON skills stored as text column with validation. |
| `assets` | `careerAssets` (S3 keys & URLs) | `career_assets` (local file paths in vault) | Local file path + relative vault reference. |
| `drafts` | `aiDrafts` | `ai_drafts` | Reviewed state and status preserved locally. |
| `resume_versions` | `resumeVersions` | `resume_versions` | Structured JSON content preserved. |
| `focus_sessions` | *New* | `focus_sessions` | Tracks daily 10-minute focus blocks and weekly reset outcomes. |
| `app_settings` | *New* | `app_settings` | Stores AI provider mode, model name, theme, and backup preferences. |

---

## 4. UI Routes & Feature Preservation

1. **`Today` (Default `/`)**: Calm daily command center showing:
   - 1 Next Focused Move
   - Max 3 prioritized tasks
   - Quick capture input
   - 10-minute focus timer
   - Gentle "Not today" reschedule action
2. **`Roadmap` (`/roadmap`)**: Milestones with progress sliders and linked tasks.
3. **`Calendar` (`/calendar`)**: Interactive month view showing milestones, task due dates, and application deadlines.
4. **`Applications` (`/applications`)**: 5-column Kanban pipeline (Applied, Test, Interview, Offer, Rejected).
5. **`Resume Studio` (`/resume`)**: Tailored resume positioning, structured editor, and offline PDF generation.
6. **`Profile & Proof` (`/profile`)**: Personal info, education, SGPAs, achievements, and local asset vault.
7. **`Weekly Reset` (`/reset`)**: Converts roadmap milestones into 3 key outcomes for the next week.
8. **`Settings` (`/settings`)**:
   - **Data**: Database path, open vault, export/import JSON backup archive, privacy warning.
   - **AI**: Provider mode (`disabled` / `ollama-local`), model name, connection test, status.
