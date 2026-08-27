use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use tauri::Manager;
use tauri_plugin_sql::{Migration, MigrationKind};

const MAX_VAULT_FILE_BYTES: usize = 8 * 1024 * 1024; // 8 MB ceiling per file
const MAX_TOTAL_RESTORE_BYTES: usize = 100 * 1024 * 1024; // 100 MB max total restore size

#[derive(Serialize, Deserialize, Debug)]
pub struct AppPaths {
    pub data_dir: String,
    pub db_path: String,
    pub vault_path: String,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct DbVerificationResult {
    pub reported_path: String,
    pub exists: bool,
    pub size_bytes: u64,
    pub is_writable: bool,
    pub message: String,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct VaultFileInfo {
    pub relative_path: String,
    pub file_name: String,
    pub size_bytes: u64,
    pub modified_at: Option<String>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct VaultFilePayload {
    pub relative_path: String,
    pub file_name: String,
    pub content_type: String,
    pub size_bytes: usize,
    pub data_base64: String,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct RestoreDetail {
    pub file_name: String,
    pub status: String, // "restored" | "skipped"
    pub reason: Option<String>,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct RestoreVaultResult {
    pub restored_count: usize,
    pub skipped_count: usize,
    pub details: Vec<RestoreDetail>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct OllamaRequest {
    pub model: String,
    pub prompt: String,
    pub system: Option<String>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct OllamaResponse {
    pub response: String,
    pub done: bool,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct OllamaStatusResponse {
    pub available: bool,
    pub models: Vec<String>,
    pub error: Option<String>,
}

fn get_vault_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let app_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to get app data dir: {}", e))?;
    let vault_dir = app_dir.join("vault");
    if !vault_dir.exists() {
        fs::create_dir_all(&vault_dir).map_err(|e| format!("Failed to create vault dir: {}", e))?;
    }
    Ok(vault_dir)
}

fn sanitize_and_resolve_vault_path(vault_dir: &Path, user_rel_path: &str) -> Result<PathBuf, String> {
    let clean = user_rel_path
        .trim()
        .trim_start_matches("vault/")
        .trim_start_matches("vault\\");

    // Reject absolute paths and directory traversal
    let path_obj = Path::new(clean);
    if path_obj.is_absolute() {
        return Err("Absolute file paths are not allowed in vault operations".into());
    }

    for component in path_obj.components() {
        match component {
            std::path::Component::ParentDir => {
                return Err("Directory traversal ('..') is strictly prohibited in vault paths".into());
            }
            std::path::Component::RootDir | std::path::Component::Prefix(_) => {
                return Err("Root and drive prefix paths are not permitted in vault paths".into());
            }
            _ => {}
        }
    }

    let file_name = path_obj.file_name().and_then(|n| n.to_str()).unwrap_or("");
    if file_name.is_empty() {
        return Err("Invalid or empty vault file name".into());
    }

    let resolved = vault_dir.join(file_name);
    Ok(resolved)
}

#[tauri::command]
async fn get_app_paths(app: tauri::AppHandle) -> Result<AppPaths, String> {
    let app_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to get app data dir: {}", e))?;
    let vault_dir = get_vault_dir(&app)?;
    let db_path = app_dir.join("careeros.db");

    Ok(AppPaths {
        data_dir: app_dir.to_string_lossy().to_string(),
        db_path: db_path.to_string_lossy().to_string(),
        vault_path: vault_dir.to_string_lossy().to_string(),
    })
}

#[tauri::command]
async fn verify_database_path(app: tauri::AppHandle) -> Result<DbVerificationResult, String> {
    let app_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to get app data dir: {}", e))?;
    let db_path = app_dir.join("careeros.db");
    let reported_path = db_path.to_string_lossy().to_string();

    let exists = db_path.exists();
    let mut size_bytes = 0;
    let mut is_writable = false;

    if exists {
        if let Ok(metadata) = fs::metadata(&db_path) {
            size_bytes = metadata.len();
            is_writable = !metadata.permissions().readonly();
        }
    }

    let message = if exists {
        format!(
            "Verified physical SQLite database file exists at {} ({} bytes, writable: {})",
            reported_path, size_bytes, is_writable
        )
    } else {
        format!(
            "Canonical database location configured at {}. Database will be initialized on first write.",
            reported_path
        )
    };

    Ok(DbVerificationResult {
        reported_path,
        exists,
        size_bytes,
        is_writable,
        message,
    })
}

#[tauri::command]
async fn open_vault_folder(app: tauri::AppHandle) -> Result<(), String> {
    let vault_dir = get_vault_dir(&app)?;
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(vault_dir.to_string_lossy().to_string())
            .spawn()
            .map_err(|e| format!("Failed to open explorer: {}", e))?;
    }
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(vault_dir.to_string_lossy().to_string())
            .spawn()
            .map_err(|e| format!("Failed to open finder: {}", e))?;
    }
    #[cfg(target_os = "linux")]
    {
        std::process::Command::new("xdg-open")
            .arg(vault_dir.to_string_lossy().to_string())
            .spawn()
            .map_err(|e| format!("Failed to open file manager: {}", e))?;
    }
    Ok(())
}

fn validate_file_bytes(bytes: &[u8], extension: &str, content_type: &str) -> Result<(), String> {
    if bytes.is_empty() {
        return Err("File is empty (0 bytes)".into());
    }
    if bytes.len() > MAX_VAULT_FILE_BYTES {
        return Err(format!(
            "File size ({} bytes) exceeds the 8 MB limit ({} bytes)",
            bytes.len(),
            MAX_VAULT_FILE_BYTES
        ));
    }

    let ext = extension.to_lowercase();
    let mime = content_type.to_lowercase();

    // Verify allowed extensions
    if !matches!(ext.as_str(), "pdf" | "jpg" | "jpeg" | "png" | "webp") {
        return Err(format!(
            "Unsupported file extension '.{}'. Allowed: PDF, JPG, PNG, WebP",
            ext
        ));
    }

    // Verify allowed MIME types
    if !matches!(
        mime.as_str(),
        "application/pdf" | "image/jpeg" | "image/jpg" | "image/png" | "image/webp"
    ) {
        return Err(format!(
            "Unsupported MIME type '{}'. Allowed: application/pdf, image/jpeg, image/png, image/webp",
            mime
        ));
    }

    // Validate magic header bytes
    match ext.as_str() {
        "pdf" => {
            if bytes.len() < 5 || !bytes.starts_with(b"%PDF-") {
                return Err("Invalid PDF format: missing '%PDF-' header signature".into());
            }
        }
        "png" => {
            let png_magic = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];
            if bytes.len() < 8 || &bytes[0..8] != png_magic {
                return Err("Invalid PNG format: header magic bytes do not match PNG specification".into());
            }
        }
        "jpg" | "jpeg" => {
            if bytes.len() < 3 || bytes[0] != 0xFF || bytes[1] != 0xD8 || bytes[2] != 0xFF {
                return Err("Invalid JPEG format: header magic bytes do not match JPEG specification".into());
            }
        }
        "webp" => {
            if bytes.len() < 12 || &bytes[0..4] != b"RIFF" || &bytes[8..12] != b"WEBP" {
                return Err("Invalid WebP format: missing RIFF/WEBP header signature".into());
            }
        }
        _ => return Err("Unsupported file format".into()),
    }

    Ok(())
}

#[tauri::command]
async fn save_vault_file(
    app: tauri::AppHandle,
    file_name: String,
    content_type: String,
    data_base64: String,
) -> Result<String, String> {
    use base64::Engine;
    use std::io::Write;

    let vault_dir = get_vault_dir(&app)?;

    // Extract file extension
    let extension = Path::new(&file_name)
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_lowercase();

    if extension.is_empty() {
        return Err("File name must have an extension (e.g. .pdf, .png)".into());
    }

    // Decode base64
    let decoded = base64::engine::general_purpose::STANDARD
        .decode(&data_base64)
        .map_err(|e| format!("Base64 decode error: {}", e))?;

    // Hardened validation
    validate_file_bytes(&decoded, &extension, &content_type)?;

    // Create collision-safe sanitized file name
    let stem = Path::new(&file_name)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("document");

    let sanitized_stem: String = stem
        .chars()
        .map(|c| if c.is_alphanumeric() || c == '-' || c == '_' { c } else { '_' })
        .take(50)
        .collect();

    let timestamp = chrono::Utc::now().timestamp_millis();
    let unique_filename = format!("{}_{}.{}", timestamp, sanitized_stem, extension);
    let target_path = sanitize_and_resolve_vault_path(&vault_dir, &unique_filename)?;

    let mut file = fs::File::create(&target_path)
        .map_err(|e| format!("Failed to create vault file: {}", e))?;
    file.write_all(&decoded)
        .map_err(|e| format!("Failed to write vault file: {}", e))?;

    Ok(format!("vault/{}", unique_filename))
}

#[tauri::command]
async fn read_vault_file(
    app: tauri::AppHandle,
    relative_path: String,
) -> Result<String, String> {
    use base64::Engine;

    let vault_dir = get_vault_dir(&app)?;
    let full_path = sanitize_and_resolve_vault_path(&vault_dir, &relative_path)?;

    if !full_path.exists() {
        return Err(format!("Vault file not found: {}", relative_path));
    }

    let bytes = fs::read(&full_path)
        .map_err(|e| format!("Failed to read vault file: {}", e))?;

    let encoded = base64::engine::general_purpose::STANDARD.encode(&bytes);
    Ok(encoded)
}

#[tauri::command]
async fn delete_vault_file(
    app: tauri::AppHandle,
    relative_path: String,
) -> Result<(), String> {
    let vault_dir = get_vault_dir(&app)?;
    let full_path = sanitize_and_resolve_vault_path(&vault_dir, &relative_path)?;

    if full_path.exists() {
        fs::remove_file(&full_path)
            .map_err(|e| format!("Failed to delete vault file: {}", e))?;
    }

    Ok(())
}

#[tauri::command]
async fn export_vault_attachments(
    app: tauri::AppHandle,
    allowed_files: Option<Vec<String>>,
) -> Result<Vec<VaultFilePayload>, String> {
    use base64::Engine;

    let vault_dir = get_vault_dir(&app)?;
    let mut results = Vec::new();

    let allowed_set: Option<std::collections::HashSet<String>> = allowed_files.map(|files| {
        files
            .into_iter()
            .map(|f| {
                f.trim()
                    .trim_start_matches("vault/")
                    .trim_start_matches("vault\\")
                    .to_string()
            })
            .collect()
    });

    if let Ok(entries) = fs::read_dir(&vault_dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.is_file() {
                let file_name = path
                    .file_name()
                    .and_then(|n| n.to_str())
                    .unwrap_or("")
                    .to_string();

                if let Some(ref set) = allowed_set {
                    if !set.contains(&file_name) {
                        continue;
                    }
                }

                if let Ok(bytes) = fs::read(&path) {
                    let ext = path.extension().and_then(|e| e.to_str()).unwrap_or("");
                    let content_type = match ext.to_lowercase().as_str() {
                        "pdf" => "application/pdf",
                        "png" => "image/png",
                        "jpg" | "jpeg" => "image/jpeg",
                        "webp" => "image/webp",
                        _ => "application/octet-stream",
                    };

                    let data_base64 = base64::engine::general_purpose::STANDARD.encode(&bytes);
                    results.push(VaultFilePayload {
                        relative_path: format!("vault/{}", file_name),
                        file_name,
                        content_type: content_type.to_string(),
                        size_bytes: bytes.len(),
                        data_base64,
                    });
                }
            }
        }
    }

    Ok(results)
}

#[tauri::command]
async fn restore_vault_attachments(
    app: tauri::AppHandle,
    attachments: Vec<VaultFilePayload>,
) -> Result<RestoreVaultResult, String> {
    use base64::Engine;
    use std::io::Write;

    let vault_dir = get_vault_dir(&app)?;
    let mut restored_count = 0;
    let mut skipped_count = 0;
    let mut details = Vec::new();

    let mut total_bytes: usize = 0;

    for item in attachments {
        let clean_name = Path::new(&item.relative_path)
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or(&item.file_name);

        if clean_name.is_empty() {
            skipped_count += 1;
            details.push(RestoreDetail {
                file_name: item.file_name.clone(),
                status: "skipped".into(),
                reason: Some("Empty or invalid file name".into()),
            });
            continue;
        }

        // Check path safety
        let target_path = match sanitize_and_resolve_vault_path(&vault_dir, clean_name) {
            Ok(p) => p,
            Err(e) => {
                skipped_count += 1;
                details.push(RestoreDetail {
                    file_name: clean_name.to_string(),
                    status: "skipped".into(),
                    reason: Some(format!("Unsafe path: {}", e)),
                });
                continue;
            }
        };

        // Decode base64
        let decoded = match base64::engine::general_purpose::STANDARD.decode(&item.data_base64) {
            Ok(b) => b,
            Err(e) => {
                skipped_count += 1;
                details.push(RestoreDetail {
                    file_name: clean_name.to_string(),
                    status: "skipped".into(),
                    reason: Some(format!("Base64 decode failed: {}", e)),
                });
                continue;
            }
        };

        total_bytes += decoded.len();
        if total_bytes > MAX_TOTAL_RESTORE_BYTES {
            skipped_count += 1;
            details.push(RestoreDetail {
                file_name: clean_name.to_string(),
                status: "skipped".into(),
                reason: Some("Total restore byte ceiling (100 MB) exceeded".into()),
            });
            continue;
        }

        // Validate extension and magic header bytes
        let ext = Path::new(clean_name)
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("")
            .to_lowercase();

        if let Err(val_err) = validate_file_bytes(&decoded, &ext, &item.content_type) {
            skipped_count += 1;
            details.push(RestoreDetail {
                file_name: clean_name.to_string(),
                status: "skipped".into(),
                reason: Some(val_err),
            });
            continue;
        }

        // Write safely to vault
        match fs::File::create(&target_path) {
            Ok(mut f) => {
                if let Err(e) = f.write_all(&decoded) {
                    skipped_count += 1;
                    details.push(RestoreDetail {
                        file_name: clean_name.to_string(),
                        status: "skipped".into(),
                        reason: Some(format!("Write error: {}", e)),
                    });
                } else {
                    restored_count += 1;
                    details.push(RestoreDetail {
                        file_name: clean_name.to_string(),
                        status: "restored".into(),
                        reason: None,
                    });
                }
            }
            Err(e) => {
                skipped_count += 1;
                details.push(RestoreDetail {
                    file_name: clean_name.to_string(),
                    status: "skipped".into(),
                    reason: Some(format!("Failed to create file: {}", e)),
                });
            }
        }
    }

    Ok(RestoreVaultResult {
        restored_count,
        skipped_count,
        details,
    })
}

#[tauri::command]
async fn check_ollama_status() -> Result<OllamaStatusResponse, String> {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(3))
        .build()
        .map_err(|e| format!("Client error: {}", e))?;

    match client.get("http://127.0.0.1:11434/api/tags").send().await {
        Ok(resp) if resp.status().is_success() => {
            #[derive(Deserialize)]
            struct TagItem {
                name: String,
            }
            #[derive(Deserialize)]
            struct TagsResponse {
                models: Option<Vec<TagItem>>,
            }
            if let Ok(data) = resp.json::<TagsResponse>().await {
                let models = data
                    .models
                    .unwrap_or_default()
                    .into_iter()
                    .map(|m| m.name)
                    .collect();
                Ok(OllamaStatusResponse {
                    available: true,
                    models,
                    error: None,
                })
            } else {
                Ok(OllamaStatusResponse {
                    available: true,
                    models: vec![],
                    error: None,
                })
            }
        }
        Ok(resp) => Ok(OllamaStatusResponse {
            available: false,
            models: vec![],
            error: Some(format!("Ollama responded with HTTP {}", resp.status())),
        }),
        Err(e) => Ok(OllamaStatusResponse {
            available: false,
            models: vec![],
            error: Some(format!("Cannot connect to local Ollama at 127.0.0.1:11434: {}", e)),
        }),
    }
}

#[tauri::command]
async fn generate_ollama(request: OllamaRequest) -> Result<String, String> {
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(120))
        .build()
        .map_err(|e| format!("Client error: {}", e))?;

    #[derive(Serialize)]
    struct LocalPromptPayload {
        model: String,
        prompt: String,
        system: Option<String>,
        stream: bool,
    }

    let payload = LocalPromptPayload {
        model: request.model,
        prompt: request.prompt,
        system: request.system,
        stream: false,
    };

    let resp = client
        .post("http://127.0.0.1:11434/api/generate")
        .json(&payload)
        .send()
        .await
        .map_err(|e| format!("Ollama request failed: {}", e))?;

    if !resp.status().is_success() {
        return Err(format!("Ollama returned error status: {}", resp.status()));
    }

    #[derive(Deserialize)]
    struct GenerateResult {
        response: String,
    }

    let data: GenerateResult = resp
        .json()
        .await
        .map_err(|e| format!("Failed to parse Ollama response: {}", e))?;

    Ok(data.response)
}

pub fn run() {
    let migrations = vec![
        Migration {
            version: 1,
            description: "initial_schema",
            sql: include_str!("../migrations/001_initial_schema.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "career_plan_engine",
            sql: include_str!("../migrations/002_career_plan_engine.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "runtime_integrity",
            sql: include_str!("../migrations/003_runtime_integrity.sql"),
            kind: MigrationKind::Up,
        },
    ];

    tauri::Builder::default()
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:careeros.db", migrations)
                .build(),
        )
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            get_app_paths,
            verify_database_path,
            open_vault_folder,
            save_vault_file,
            read_vault_file,
            delete_vault_file,
            export_vault_attachments,
            restore_vault_attachments,
            check_ollama_status,
            generate_ollama
        ])
        .run(tauri::generate_context!())
        .expect("error while running CareerOS desktop application");
}
