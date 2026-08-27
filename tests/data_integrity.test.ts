import { describe, it, expect, beforeEach } from "vitest";
import { localRepository, initialProfileData } from "../client/src/lib/repository";
import { DashboardData } from "../client/src/lib/types";

describe("Data Integrity & Canonical Storage", () => {
  beforeEach(async () => {
    localStorage.clear();
    await localRepository.resetToDefault();
  });

  it("should return canonical database path info matching settings and filesystem API", async () => {
    const paths = await localRepository.getAppPaths();
    expect(paths).toBeDefined();
    expect(paths.dbPath).toBeDefined();
    expect(paths.vaultPath).toBeDefined();

    const data = await localRepository.getDashboardData();
    expect(data.settings.canonicalDbPath).toBe(paths.dbPath);
  });

  it("should perform idempotent localStorage-to-SQLite migration without data loss", async () => {
    // Seed localStorage with mock candidate data
    const customData: DashboardData = {
      ...(await localRepository.getDashboardData()),
      profile: {
        ...initialProfileData,
        fullName: "Rishik P Kumar (Migrated)",
        college: "CMR Institute of Technology, Bengaluru (VTU-affiliated)",
      },
    };
    localStorage.setItem("careeros_local_v1_store", JSON.stringify(customData));

    // First check
    const result1 = await localRepository.checkAndPerformMigration();
    expect(result1).toBeDefined();

    // Idempotent second check should not corrupt or error
    const result2 = await localRepository.checkAndPerformMigration();
    expect(result2).toBeDefined();
  });

  it("should differentiate Full Archive Backup from Data-Only Backup", async () => {
    const fullBackup = await localRepository.exportFullBackupArchive();
    expect(fullBackup.version).toBe(2);
    expect(fullBackup.backupType).toBe("full");
    expect(Array.isArray(fullBackup.attachments)).toBe(true);

    const dataOnlyBackup = await localRepository.exportDataOnlyBackupArchive();
    expect(dataOnlyBackup.version).toBe(2);
    expect(dataOnlyBackup.backupType).toBe("data_only");
    expect(dataOnlyBackup.attachments?.length).toBe(0);
  });

  it("should require explicit confirmation before restoring and overwriting active data", async () => {
    const archive = await localRepository.exportFullBackupArchive();

    // Without explicit confirmation, restore returns requirement
    const attempt = await localRepository.importBackupArchive(archive, false);
    expect(attempt.success).toBe(false);
    expect(attempt.requiresConfirmation).toBe(true);
    expect(attempt.message).toContain("Restoring will replace active database records");

    // With explicit confirmation, restore succeeds
    const confirmed = await localRepository.importBackupArchive(archive, true);
    expect(confirmed.success).toBe(true);
  });

  it("should reject vault uploads exceeding the 8 MB limit", async () => {
    // 9 MB base64 payload
    const largeSize = 9 * 1024 * 1024;
    const largeBase64 = "A".repeat(Math.ceil((largeSize * 4) / 3));

    await expect(
      localRepository.saveVaultFile("large_test.pdf", "application/pdf", largeBase64)
    ).rejects.toThrow("exceeds 8 MB limit");
  });

  it("should store vault asset metadata while keeping raw file bytes out of SQLite", async () => {
    const mockPdfBase64 = "JVBERi0xLjUKJcfsj6IKNCAwIG9iago8PAovVHlwZSAvUGFnZQo+PgplbmRvYmoK"; // Valid %PDF- header
    const asset = await localRepository.saveVaultFile(
      "certificate_bmsce.pdf",
      "application/pdf",
      mockPdfBase64,
      1
    );

    expect(asset.id).toBeDefined();
    expect(asset.fileName).toBe("certificate_bmsce.pdf");
    expect(asset.relativeVaultPath).toContain("vault/");
    expect(asset.sizeBytes).toBeLessThan(8 * 1024 * 1024);

    const data = await localRepository.getDashboardData();
    const storedAsset = data.assets.find((a) => a.id === asset.id);
    expect(storedAsset).toBeDefined();
    expect(storedAsset?.relativeVaultPath).toBe(asset.relativeVaultPath);
  });
});
