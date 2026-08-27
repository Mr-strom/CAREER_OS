import { describe, it, expect, beforeEach } from "vitest";
import { localRepository, initialStore } from "../client/src/lib/repository";
import { BackupArchive, DashboardData } from "../client/src/lib/types";

describe("SQLite Full Round-Trip Integrity Test (All 15 Entities)", () => {
  beforeEach(async () => {
    localStorage.clear();
    await localRepository.resetToDefault();
  });

  it("should preserve all 15 entity collections and settings across export -> wipe -> restore", async () => {
    // 1. Create a rich populated dataset
    const populatedData: DashboardData = {
      profile: {
        id: 1,
        fullName: "Rishik P Kumar",
        email: "rishik.kumar.dev@gmail.com",
        phone: "+91 98765 43210",
        location: "Bengaluru, Karnataka, India",
        headline: "B.E. AI & Data Science (CMRIT 2028) · Backend & AI Applications Builder",
        education: "CMR Institute of Technology, Bengaluru (VTU-affiliated) · B.E. in Artificial Intelligence and Data Science (2024–2028)\nSGPAs: Sem 1: 7.35 | Sem 2: 7.90 | Sem 3: 7.10 | Sem 4: 7.50 (1 Ongoing Backlog to Clear)",
        summary: "A.I.D.S. undergraduate at CMRIT Bengaluru focused on core Data Structures & Algorithms, backend systems, and applied AI tooling.",
        githubUrl: "https://github.com/Mr-strom",
        linkedinUrl: "https://linkedin.com/in/rishik-kumar",
        college: "CMR Institute of Technology, Bengaluru (VTU-affiliated)",
        branch: "Artificial Intelligence and Data Science (A.I.D.S.)",
        gradYear: 2028,
        sgpasJson: JSON.stringify([
          { sem: 1, sgpa: 7.35, verified: true },
          { sem: 2, sgpa: 7.90, verified: true },
          { sem: 3, sgpa: 7.10, verified: true },
          { sem: 4, sgpa: 7.50, verified: true },
        ]),
        backlogsCount: 1,
        directionsJson: JSON.stringify([
          "Software Engineering",
          "Backend & Full-Stack",
          "AI Applications",
          "Data & ML Exploration",
          "Startup Building",
        ]),
        weekdayHours: 4.0,
        weekendHours: 4.0,
        learningStyle: "Short English videos and build-first practice",
        evidenceStatus: "verified-by-user",
        verifiedItemsJson: JSON.stringify({
          college: true,
          sgpas: true,
          github: true,
          athernexWin: true,
          etHackathon: false,
          karnatakaDatathon: false,
          rvceHackathon: false,
        }),
        skillsJson: JSON.stringify(["Python", "TypeScript", "SQL", "SQLite", "React", "Docker", "FastAPI"]),
        projectsJson: JSON.stringify([
          {
            name: "CareerOS Desktop",
            description: "Offline-first Windows desktop command center with local SQLite persistence.",
            bullets: ["Zero remote telemetry.", "Strictly typed SQLite storage engine."],
          },
        ]),
        createdAt: "2026-08-25T10:00:00.000Z",
        updatedAt: "2026-08-27T10:00:00.000Z",
      },
      settings: {
        aiProvider: "disabled",
        ollamaModel: "llama3.2",
        theme: "light",
        weeklyHours: 20,
        officialCgpa: "7.46",
        onboardingCompleted: true,
        personalizeCompleted: true,
        learningPreference: "Short English videos and build-first practice",
        targetRoles: ["Software Engineer", "Backend Developer", "AI Engineer"],
        storageMode: "sqlite",
        canonicalDbPath: "sqlite:careeros.db",
      },
      tracks: [
        {
          id: 1,
          slug: "academics",
          name: "Academics (VTU Curriculum & Backlog Clearance)",
          description: "Master semester syllabus and clear backlog.",
          targetWeeklyHours: 4.0,
          sortOrder: 1,
        },
        {
          id: 2,
          slug: "placement_core",
          name: "Placement Core (DSA, SQL, System Design)",
          description: "DSA and problem solving.",
          targetWeeklyHours: 6.0,
          sortOrder: 2,
        },
      ],
      cycles: [
        {
          id: 101,
          trackId: 2,
          category: "dsa_arrays_strings",
          title: "Sliding Window & Hash Map Optimization",
          stage: "complete",
          learnNotes: "Fixed and dynamic window pattern templates.",
          test1Score: "90%",
          test1Date: "2026-08-20T00:00:00.000Z",
          reviewNotes: "Addressed off-by-one window expansion mistakes.",
          test2Score: "100%",
          test2Date: "2026-08-22T00:00:00.000Z",
          evidenceSummary: "Solved 12 LeetCode questions cleanly.",
          evidenceUrl: "https://github.com/Mr-strom/leetcode-dsa",
          definitionOfDoneJson: JSON.stringify([
            { id: "1", label: "Solve 10+ sliding window questions", completed: true },
            { id: "2", label: "Push solutions to GitHub", completed: true },
          ]),
          reviewDate: "2026-08-23T00:00:00.000Z",
          status: "completed",
          confidenceLevel: "high",
        },
      ],
      resources: [
        {
          id: 201,
          cycleId: 101,
          category: "dsa_arrays_strings",
          title: "Two Pointers Visualizations",
          url: "https://neetcode.io",
          type: "video",
          estimatedMinutes: 20,
          completed: true,
          notes: "Essential window shrink condition notes.",
        },
      ],
      milestones: [
        {
          id: 301,
          title: "Master Sliding Window & Linked List Core",
          description: "Core interview readiness track.",
          category: "Placement",
          status: "in_progress",
          progress: 60,
          targetDate: "2026-09-30T00:00:00.000Z",
          sortOrder: 1,
        },
      ],
      tasks: [
        {
          id: 401,
          milestoneId: 301,
          title: "Solve LeetCode 209 (Minimum Size Subarray Sum)",
          description: "Use dynamic two pointer sliding window.",
          priority: "high",
          status: "complete",
          dueDate: "2026-08-27T00:00:00.000Z",
          completedAt: "2026-08-27T09:00:00.000Z",
          isTodayFocus: true,
          focusOrder: 1,
          rescheduledCount: 0,
        },
      ],
      applications: [
        {
          id: 501,
          company: "Amadeus",
          role: "Software Engineering Intern",
          location: "Bengaluru",
          status: "applied",
          deadline: "2026-09-15T00:00:00.000Z",
          notes: "Applied via college placement referral.",
          websiteUrl: "https://amadeus.com",
          contactName: "Campus Recruitment Team",
          contactEmail: "campus@amadeus.com",
        },
      ],
      achievements: [
        {
          id: 601,
          type: "hackathon_win",
          title: "AtherNex BMSCE Hackathon Winner",
          organization: "BMSCE",
          achievedAt: "2024-11-15T00:00:00.000Z",
          description: "Built EV battery telemetry system in 24 hours.",
          impact: "1st place win out of 45 teams.",
          skillsJson: JSON.stringify(["Python", "Streamlit", "IoT Telemetry"]),
          evidenceState: "verified-by-user",
          verifiedByUser: true,
          githubRepoUrl: "https://github.com/Mr-strom/athernex-prototype",
          includedInResume: true,
          includedInAi: true,
        },
      ],
      assets: [
        {
          id: 701,
          achievementId: 601,
          fileName: "athernex_winner_certificate.pdf",
          contentType: "application/pdf",
          sizeBytes: 15420,
          relativeVaultPath: "vault/1724750000_athernex_winner_certificate.pdf",
          createdAt: "2026-08-26T12:00:00.000Z",
        },
      ],
      drafts: [
        {
          id: 801,
          applicationId: 501,
          achievementId: 601,
          kind: "email",
          company: "Amadeus",
          role: "Software Engineering Intern",
          subject: "Application — Software Engineering Intern at Amadeus | Rishik P Kumar",
          content: "Dear Amadeus Campus Recruitment Team, I am writing to express my interest...",
          status: "reviewed",
        },
      ],
      resumeVersions: [
        {
          id: 901,
          title: "Backend & Systems Focus Resume",
          targetCompany: "Amadeus",
          targetRole: "Software Engineering Intern",
          summary: "A.I.D.S. undergraduate at CMRIT Bengaluru specializing in Python, SQL, and backend systems.",
          contentJson: JSON.stringify({
            title: "Backend & Systems Focus Resume",
            skills: ["Python", "SQL", "SQLite", "FastAPI"],
            projects: [{ name: "CareerOS Desktop", bullets: ["Offline-first system."] }],
          }),
        },
      ],
      companyNotes: [
        {
          id: 1001,
          company: "Amadeus",
          targetRole: "Software Engineering Intern",
          sourceUrl: "https://amadeus.com/careers",
          dateChecked: "2026-08-26",
          cgpaEligibilityNotes: "Placement cell circular: 7.0+ CGPA required, 0 active backlogs at date of joining.",
          batchEligibility: "2028 batch",
          confidence: "high",
          applicationStatus: "applied",
          sourceVerified: true,
          notes: "Assessment tests C++/Java fundamentals and core SQL optimization.",
        },
      ],
      weeklyOutcomes: [
        {
          id: 1101,
          weekStart: "2026-08-25",
          outcome1: "Solve 15 LeetCode sliding window questions",
          outcome2: "Master Module 3 numericals for backlog subject",
          outcome3: "Complete offline backup integration test",
          reviewedAt: "2026-08-27T10:00:00.000Z",
        },
      ],
      weeklyReviews: [
        {
          id: 1201,
          weekStart: "2026-08-18",
          weekEnd: "2026-08-25",
          isExamWeek: false,
          isBacklogFocusWeek: true,
          track1Id: 1,
          track1Outcome: "Finished 2 units of backlog curriculum",
          track2Id: 2,
          track2Outcome: "Completed sliding window module",
          track3Id: null,
          track3Outcome: null,
          hoursPlanned: 18,
          hoursLogged: 17.5,
          adjustmentNotes: "Maintained steady 2-hour morning deep focus blocks.",
          reflection: "Problem-solving speed improved significantly.",
        },
      ],
      focusSessions: [
        {
          id: 1301,
          taskId: 401,
          durationSeconds: 600,
          completed: true,
          notes: "Deep focus on LeetCode sliding window boundary conditions.",
          createdAt: "2026-08-27T08:50:00.000Z",
        },
      ],
    };

    // 2. Export Full Archive
    const backupArchive: BackupArchive = {
      version: 2,
      backupType: "full",
      careerosVersion: "1.0.0-offline-desktop",
      exportedAt: new Date().toISOString(),
      data: populatedData,
      attachments: [
        {
          file_name: "athernex_winner_certificate.pdf",
          content_type: "application/pdf",
          relative_path: "vault/1724750000_athernex_winner_certificate.pdf",
          data_base64: "JVBERi0xLjUKJcfsj6IKNCAwIG9iago8PAovVHlwZSAvUGFnZQo+PgplbmRvYmoK",
        },
      ],
    };

    // 3. Wipe and Reset Database to Initial Default
    await localRepository.resetToDefault();
    const wiped = await localRepository.getDashboardData();
    expect(wiped.tasks.length).not.toBe(populatedData.tasks.length);

    // 4. Restore from Backup Archive
    const restoreResult = await localRepository.importBackupArchive(backupArchive, true);
    expect(restoreResult.success).toBe(true);

    // 5. Fetch Restored Data and Deep Compare All Entities
    const restored = await localRepository.getDashboardData();

    // Profile & SGPAs
    expect(restored.profile?.fullName).toBe(populatedData.profile?.fullName);
    expect(restored.profile?.college).toBe(populatedData.profile?.college);
    expect(restored.profile?.branch).toBe(populatedData.profile?.branch);
    expect(restored.profile?.gradYear).toBe(2028);
    expect(restored.profile?.backlogsCount).toBe(1);
    expect(restored.profile?.evidenceStatus).toBe("verified-by-user");
    expect(restored.profile?.verifiedItemsJson).toBe(populatedData.profile?.verifiedItemsJson);
    expect(restored.profile?.sgpasJson).toBe(populatedData.profile?.sgpasJson);

    // Settings
    expect(restored.settings.officialCgpa).toBe("7.46");
    expect(restored.settings.onboardingCompleted).toBe(true);
    expect(restored.settings.weeklyHours).toBe(20);

    // Tracks (Entity 3)
    expect(restored.tracks.length).toBe(populatedData.tracks.length);
    expect(restored.tracks[0].slug).toBe("academics");

    // Validation Cycles (Entity 4)
    expect(restored.cycles.length).toBe(populatedData.cycles.length);
    expect(restored.cycles[0].id).toBe(101);
    expect(restored.cycles[0].stage).toBe("complete");
    expect(restored.cycles[0].test1Score).toBe("90%");

    // Learning Resources (Entity 5)
    expect(restored.resources.length).toBe(populatedData.resources.length);
    expect(restored.resources[0].id).toBe(201);
    expect(restored.resources[0].completed).toBe(true);

    // Milestones (Entity 6)
    expect(restored.milestones.length).toBe(populatedData.milestones.length);
    expect(restored.milestones[0].id).toBe(301);
    expect(restored.milestones[0].progress).toBe(60);

    // Tasks (Entity 7)
    expect(restored.tasks.length).toBe(populatedData.tasks.length);
    expect(restored.tasks[0].id).toBe(401);
    expect(restored.tasks[0].status).toBe("complete");

    // Job Applications (Entity 8)
    expect(restored.applications.length).toBe(populatedData.applications.length);
    expect(restored.applications[0].id).toBe(501);
    expect(restored.applications[0].company).toBe("Amadeus");

    // Achievements (Entity 9)
    expect(restored.achievements.length).toBe(populatedData.achievements.length);
    expect(restored.achievements[0].id).toBe(601);
    expect(restored.achievements[0].verifiedByUser).toBe(true);
    expect(restored.achievements[0].evidenceState).toBe("verified-by-user");

    // Assets (Entity 10)
    expect(restored.assets.length).toBe(populatedData.assets.length);
    expect(restored.assets[0].id).toBe(701);
    expect(restored.assets[0].fileName).toBe("athernex_winner_certificate.pdf");

    // Drafts (Entity 11)
    expect(restored.drafts.length).toBe(populatedData.drafts.length);
    expect(restored.drafts[0].id).toBe(801);
    expect(restored.drafts[0].subject).toContain("Amadeus");

    // Resume Versions (Entity 12)
    expect(restored.resumeVersions.length).toBe(populatedData.resumeVersions.length);
    expect(restored.resumeVersions[0].id).toBe(901);
    expect(restored.resumeVersions[0].targetCompany).toBe("Amadeus");

    // Company Notes (Entity 13)
    expect(restored.companyNotes.length).toBe(populatedData.companyNotes.length);
    expect(restored.companyNotes[0].id).toBe(1001);
    expect(restored.companyNotes[0].sourceVerified).toBe(true);

    // Weekly Outcomes (Entity 14)
    expect(restored.weeklyOutcomes.length).toBe(populatedData.weeklyOutcomes.length);
    expect(restored.weeklyOutcomes[0].id).toBe(1101);

    // Weekly Reviews (Entity 15)
    expect(restored.weeklyReviews.length).toBe(populatedData.weeklyReviews.length);
    expect(restored.weeklyReviews[0].id).toBe(1201);
    expect(restored.weeklyReviews[0].isBacklogFocusWeek).toBe(true);

    // Focus Sessions (Entity 16)
    expect(restored.focusSessions.length).toBe(populatedData.focusSessions.length);
    expect(restored.focusSessions[0].id).toBe(1301);
    expect(restored.focusSessions[0].completed).toBe(true);
  });
});
