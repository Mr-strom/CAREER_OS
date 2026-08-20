use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::Manager;
use tauri_plugin_sql::{Migration, MigrationKind};

#[derive(Serialize, Deserialize, Debug)]
pub struct AppPaths {
    pub data_dir: String,
    pub db_path: String,
    pub vault_path: String,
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
async fn open_vault_folder(app: tauri::AppHandle) -> Result<(), String> {
    let vault_dir = get_vault_dir(&app)?;
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(vault_dir.to_string_lossy().to_string())
            .spawn()
            .map_err(|e| format!("Failed to open explorer: {}", e))?;
    }
    Ok(())
}

#[tauri::command]
async fn save_vault_file(
    app: tauri::AppHandle,
    file_name: String,
    data_base64: String,
) -> Result<String, String> {
    use base64::Engine;
    use std::io::Write;
    let vault_dir = get_vault_dir(&app)?;
    let sanitized_name = file_name
        .chars()
        .map(|c| if c.is_alphanumeric() || c == '.' || c == '-' || c == '_' { c } else { '_' })
        .collect::<String>();
    let unique_name = format!("{}_{}", chrono::Utc::now().timestamp_millis(), sanitized_name);
    let target_path = vault_dir.join(&unique_name);

    let decoded = base64::engine::general_purpose::STANDARD
        .decode(&data_base64)
        .map_err(|e| format!("Base64 decode error: {}", e))?;
    let mut file = fs::File::create(&target_path).map_err(|e| format!("Failed to create file: {}", e))?;
    file.write_all(&decoded).map_err(|e| format!("Failed to write file: {}", e))?;

    Ok(format!("vault/{}", unique_name))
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
    ];

    tauri::Builder::default()
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:careeros.db", migrations)
                .build(),
        )
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            get_app_paths,
            open_vault_folder,
            save_vault_file,
            check_ollama_status,
            generate_ollama
        ])
        .run(tauri::generate_context!())
        .expect("error while running CareerOS desktop application");
}
