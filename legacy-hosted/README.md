# Legacy Hosted Code (Inactive / Archived)

This directory (`legacy-hosted/`) contains archived code from the initial web prototype that relied on:
- Node.js Express server
- tRPC transport
- MySQL database with Drizzle ORM
- Cloud AWS S3 storage
- Hosted OAuth cookies

### Active Architecture Notice
**This code is INACTIVE.**
The active runtime for CareerOS is a 100% offline-first desktop application built with:
- **Tauri 2** desktop runtime (Rust)
- **Local SQLite** database (`sqlite:careeros.db`) located in `%APPDATA%/com.careeros.desktop/`
- **Hardened Local Vault** for file attachments (PDF/PNG/JPEG/WebP)
- **React 19 + TypeScript + Vite**
- **Zero remote telemetry or cloud databases**
