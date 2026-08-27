import { describe, it, expect, beforeEach } from "vitest";
import { localRepository, initialProfileData } from "../client/src/lib/repository";
import { normalizeResumeExportInput } from "../shared/resumeContent";
import {
  buildCandidateContext,
  generateDeterministicDraft,
  checkOllamaAvailability,
} from "../client/src/lib/ai/provider";

describe("CareerOS Offline Repository", () => {
  beforeEach(async () => {
    localStorage.clear();
    await localRepository.resetToDefault();
  });

  it("should initialize default profile with Rishik P Kumar's credentials", async () => {
    const data = await localRepository.getDashboardData();
    expect(data.profile).toBeDefined();
    expect(data.profile?.fullName).toBe("Rishik P Kumar");
    expect(data.profile?.education).toContain("CMR Institute of Technology");
    expect(data.profile?.education).toContain("7.35");
    expect(data.profile?.headline).toContain("B.E. AI & Data Science");
  });

  it("should create, update, and toggle Today focus on tasks", async () => {
    const newTask = await localRepository.createTask({
      title: "Solve Dynamic Programming 1D array questions",
      priority: "high",
      status: "todo",
      isTodayFocus: false,
      focusOrder: 0,
      rescheduledCount: 0,
    });
    expect(newTask.id).toBeDefined();
    expect(newTask.status).toBe("todo");

    const updated = await localRepository.updateTask(newTask.id, {
      status: "complete",
    });
    expect(updated.status).toBe("complete");
    expect(updated.completedAt).toBeDefined();
  });

  it("should reschedule a task with gentle 'Not today' action without penalty", async () => {
    const tasks = await localRepository.getTasks();
    const task = tasks[0];
    const initialReschedules = task.rescheduledCount || 0;

    const rescheduled = await localRepository.rescheduleTask(task.id);
    expect(rescheduled.isTodayFocus).toBe(false);
    expect(rescheduled.rescheduledCount).toBe(initialReschedules + 1);
    expect(rescheduled.dueDate).toBeDefined();
  });

  it("should enforce maximum 3 tasks in Today focus", async () => {
    const tasks = await localRepository.getTasks();
    const nonFocus = tasks.filter((t) => !t.isTodayFocus);
    if (nonFocus.length > 0) {
      const currentToday = tasks.filter((t) => t.isTodayFocus).length;
      if (currentToday >= 3) {
        await expect(localRepository.toggleTodayFocus(nonFocus[0].id)).rejects.toThrow(
          "Maximum 3 tasks can be in Today's focus"
        );
      }
    }
  });

  it("should log 10-minute focus sessions", async () => {
    const session = await localRepository.logFocusSession({
      taskId: 1,
      durationSeconds: 600,
      completed: true,
      notes: "Deep focus on graph traversal",
    });
    expect(session.id).toBeDefined();
    expect(session.durationSeconds).toBe(600);
    const data = await localRepository.getDashboardData();
    expect(data.focusSessions.length).toBeGreaterThan(0);
  });

  it("should export and import backup archives cleanly", async () => {
    const archive = await localRepository.exportFullBackupArchive();
    expect(archive.version).toBe(2);
    expect(archive.careerosVersion).toContain("offline");
    expect(archive.data.profile?.fullName).toBe("Rishik P Kumar");

    // Modify profile locally
    await localRepository.saveProfile({ fullName: "Updated Test Name" });
    const modified = await localRepository.getDashboardData();
    expect(modified.profile?.fullName).toBe("Updated Test Name");

    // Restore from archive with confirmation
    await localRepository.importBackupArchive(archive, true);
    const restored = await localRepository.getDashboardData();
    expect(restored.profile?.fullName).toBe("Rishik P Kumar");
  });
});

describe("Resume Normalization & PDF Compilation", () => {
  it("should normalize resume data safely without hallucination", () => {
    const profile = initialProfileData;
    const normalized = normalizeResumeExportInput(null, profile);
    expect(normalized.title).toBe(profile.headline);
    expect(normalized.skills.length).toBeGreaterThan(0);
    expect(normalized.projects.length).toBeGreaterThan(0);
  });
});

describe("AI Context & Prompt Construction", () => {
  it("should build strictly accurate candidate context without fabricated facts", () => {
    const profile = initialProfileData;
    const achievements = [
      {
        id: 1,
        type: "hackathon_win" as const,
        title: "AtherNex BMSCE Hackathon Winner",
        organization: "BMSCE",
        skillsJson: '["Python", "Streamlit"]',
        verifiedByUser: true,
        evidenceState: "verified-by-user" as const,
      },
    ];

    const contextJson = buildCandidateContext(profile, achievements, "Amadeus", "Software Engineer");
    const parsed = JSON.parse(contextJson);

    expect(parsed.candidate.fullName).toBe("Rishik P Kumar");
    expect(parsed.targetPosition.company).toBe("Amadeus");
    expect(parsed.targetPosition.role).toBe("Software Engineer");
    expect(parsed.verifiedAchievements[0].title).toBe("AtherNex BMSCE Hackathon Winner");
  });

  it("should generate deterministic offline email drafts with clear Subject lines", () => {
    const profile = initialProfileData;
    const draft = generateDeterministicDraft({
      kind: "email",
      company: "Google",
      role: "Backend Intern",
      profile,
      achievements: [],
    });

    expect(draft.subject).toContain("Application — Backend Intern at Google | Rishik P Kumar");
    expect(draft.content).toContain("Google");
    expect(draft.content).toContain("CMR Institute of Technology");
  });

  it("should handle Ollama unavailability gracefully when offline", async () => {
    const status = await checkOllamaAvailability();
    expect(typeof status.available).toBe("boolean");
    expect(status.message).toBeDefined();
  });
});
