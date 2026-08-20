# CareerOS — Offline-First Desktop Application

CareerOS is an intentional, privacy-first Windows desktop command center for roadmap milestones, verified career proof, task execution, application pipelines, structured resumes, and AI-assisted drafting.

---

## 1. Non-Negotiable Privacy & Offline Architecture
- **100% Offline Core**: All profile data, roadmap milestones, tasks, applications, achievements, and documents are persisted in a local SQLite database (`careeros.db`) on your PC.
- **Zero Cloud Telemetry**: No hosted OAuth, cloud accounts, external databases, analytics trackers, or remote storage proxies.
- **Local Document Vault**: Certificates and documents are stored in your local Windows AppData vault (`%APPDATA%\com.careeros.desktop\vault\`).
- **Optional Local AI via Ollama**: AI drafting is **disabled by default**. When enabled, prompt payloads talk exclusively to your local Ollama daemon at `http://127.0.0.1:11434`. No user data or API keys are ever transmitted across the internet.

---

## 2. Prerequisites
1. **Node.js**: v18.0+ or v20+ / v22+ (`node -v`)
2. **Rust & Cargo** (for building the native `.exe`/installer):
   - Install Rust via [rustup.rs](https://rustup.rs/) (select MSVC toolchain).
3. **Local Ollama** (optional, for local AI drafting):
   - Install Ollama from [ollama.com](https://ollama.com).
   - Pull a model: `ollama run llama3.2` or `ollama run mistral`.

---

## 3. Development Commands

```bash
# 1. Install dependencies
npm install --legacy-peer-deps

# 2. Run TypeScript typecheck
npm run check

# 3. Run automated tests (Unit, Local Storage, Normalization, Prompts)
npm test

# 4. Start local Vite dev server (runs at http://127.0.0.1:1420)
npm run dev

# 5. Build production frontend assets
npm run build
```

---

## 4. Windows Desktop Packaging (Tauri 2)

To compile the native Windows executable and installer:

### Packaging Commands
```bash
# Using npm scripts
npm run tauri:build

# Or using npx tauri directly
npx tauri build
```

### Verified Installer Output Artifacts
| Installer Type | Path | File Size |
| :--- | :--- | :--- |
| **NSIS Windows Setup (.exe)** | `src-tauri/target/release/bundle/nsis/CareerOS_1.0.0_x64-setup.exe` | **4.13 MB** (4,334,689 bytes) |
| **Windows Installer Package (.msi)** | `src-tauri/target/release/bundle/msi/CareerOS_1.0.0_x64_en-US.msi` | **5.72 MB** (5,996,544 bytes) |
| **Standalone Executable (.exe)** | `src-tauri/target/release/careeros-desktop.exe` | **15.83 MB** (16,602,112 bytes) |

---

## 5. Local Data Storage & Paths

| Item | Windows Location |
| :--- | :--- |
| **SQLite Database** | `%APPDATA%\com.careeros.desktop\careeros.db` |
| **Document Vault** | `%APPDATA%\com.careeros.desktop\vault\` |
| **Browser Dev Storage** | LocalStorage / IndexedDB (`careeros_local_v1_store`) |

---

## 6. Backup & Restore Procedure

### Export Backup
1. Navigate to **Settings → Data & Local Vault**.
2. Click **Export Backup Archive (.json)**.
3. Save the JSON file to an external drive or secure backup folder.

### Restore Backup
1. Navigate to **Settings → Data & Local Vault**.
2. Click **Restore from Backup (.json)**.
3. Select your `.json` backup archive and confirm the prompt.

> ⚠️ **Warning**: Backup files contain personal candidate details, project notes, and application records in structured JSON. Keep your backups in a secure location.

---

## 7. Local Ollama AI Setup & Customization

1. Start Ollama on your PC:
   ```bash
   ollama serve
   ```
2. Pull your preferred model:
   ```bash
   ollama pull llama3.2
   # or
   ollama pull mistral
   # or
   ollama pull deepseek-r1:8b
   ```
3. Open CareerOS, navigate to **Settings → Local AI (Ollama)**.
4. Select **Local Ollama (127.0.0.1:11434)** and enter your model name.
5. Click **Test Connection** to confirm connectivity.

### How to Disable AI Completely
- In **Settings → Local AI**, select **Disabled (100% Offline / Rule-based templates)**.
- CareerOS will use deterministic, rule-based formatting using only your stored proof, completely bypassing all LLM calls.
