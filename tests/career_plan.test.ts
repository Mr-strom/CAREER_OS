import { describe, it, expect, beforeEach } from "vitest";
import { localRepository, calculatePlacementReadiness, initialProfileData } from "../client/src/lib/repository";
import { ValidationCycle } from "../client/src/lib/types";

describe("Career Plan Engine & Truthful Personalization", () => {
  beforeEach(async () => {
    localStorage.clear();
    await localRepository.resetToDefault();
  });

  it("should initialize 5 core career tracks", async () => {
    const data = await localRepository.getDashboardData();
    const tracks = data.tracks || [];

    expect(tracks.length).toBe(5);
    const slugs = tracks.map((t) => t.slug);
    expect(slugs).toContain("academics");
    expect(slugs).toContain("placement_core");
    expect(slugs).toContain("applied_ai");
    expect(slugs).toContain("career_proof");
    expect(slugs).toContain("startup_exploration");
  });

  it("should advance 7-stage validation cycles with Definition of Done checklists", async () => {
    const cycle = await localRepository.createValidationCycle({
      trackId: 2,
      category: "dsa_trees_graphs",
      title: "Binary Trees & BST Search Traversal",
      stage: "learn",
      learnNotes: "Studied DFS pre/in/post-order traversals and level-order BFS.",
      definitionOfDoneJson: JSON.stringify([
        { id: "1", label: "Solve 10 tree problems on LeetCode", completed: true },
        { id: "2", label: "Implement balanced BST verification without hints", completed: false },
      ]),
      status: "in_progress",
      confidenceLevel: "medium",
    });

    expect(cycle.id).toBeDefined();
    expect(cycle.stage).toBe("learn");
    expect(cycle.status).toBe("in_progress");

    // Advance to Stage 2: test_1
    const updated = await localRepository.updateValidationCycle(cycle.id, {
      stage: "test_1",
      test1Score: "85% on timed mock",
      test1Date: new Date().toISOString(),
    });
    expect(updated.stage).toBe("test_1");
    expect(updated.test1Score).toBe("85% on timed mock");

    // Advance to Complete
    const completed = await localRepository.updateValidationCycle(cycle.id, {
      stage: "complete",
      status: "completed",
      evidenceUrl: "https://github.com/Mr-strom/trees-dsa",
    });
    expect(completed.stage).toBe("complete");
    expect(completed.status).toBe("completed");
  });

  it("should create and manage source-backed company research notes without fake promises", async () => {
    const note = await localRepository.createCompanyNote({
      company: "Target India",
      targetRole: "Software Engineer Intern",
      sourceUrl: "https://india.target.com/careers/internships",
      dateChecked: "2026-08-26",
      cgpaEligibilityNotes: "Self-entered note: 7.5+ CGPA preferred, 0 ongoing backlogs at interview time.",
      batchEligibility: "2028 batch",
      confidence: "high",
      applicationStatus: "researching",
      sourceVerified: true,
      notes: "Focus on algorithms, SQL query optimization, and Object-Oriented Design.",
    });

    expect(note.id).toBeDefined();
    expect(note.company).toBe("Target India");
    expect(note.sourceVerified).toBe(true);
    expect(note.sourceUrl).toContain("target.com");

    const notes = await localRepository.getCompanyNotes();
    expect(notes.some((n) => n.id === note.id)).toBe(true);
  });

  it("should support Weekly Reset with Exam / Backlog Week load throttling", async () => {
    const review = await localRepository.saveWeeklyReview({
      weekStart: "2026-08-25",
      weekEnd: "2026-09-01",
      isExamWeek: true,
      isBacklogFocusWeek: true,
      track1Outcome: "Cleared VTU Module 3 & 4 numericals",
      track2Outcome: "Maintained 30m daily LeetCode warm-up",
      hoursPlanned: 10, // Throttled down from 18h due to exam focus
      hoursLogged: 9.5,
      adjustmentNotes: "Reduced placement hours by 50% during mid-sem internal examination week.",
      reflection: "Protected exam SGPA while preventing placement momentum from breaking entirely.",
    });

    expect(review.id).toBeDefined();
    expect(review.isExamWeek).toBe(true);
    expect(review.isBacklogFocusWeek).toBe(true);
    expect(review.hoursPlanned).toBe(10);
  });

  it("should compute a transparent Placement Readiness self-assessment score", async () => {
    const data = await localRepository.getDashboardData();
    const readiness = calculatePlacementReadiness(data);

    expect(readiness.overallPercentage).toBeGreaterThanOrEqual(0);
    expect(readiness.overallPercentage).toBeLessThanOrEqual(100);
    expect(readiness.breakdown.length).toBe(5);
    expect(readiness.recommendations.length).toBeGreaterThan(0);

    // Verify categories
    const categories = readiness.breakdown.map((b) => b.category);
    expect(categories).toContain("Academic Foundation");
    expect(categories).toContain("Placement Core (DSA & System Design)");
    expect(categories).toContain("Applied AI & Engineering");
    expect(categories).toContain("Verified Career Proof");
    expect(categories).toContain("Interview & Resume Prep");
  });

  it("should preserve truthful academic profile details without unverifiable claims", async () => {
    const profile = await localRepository.saveProfile({
      college: "CMR Institute of Technology, Bengaluru (VTU-affiliated)",
      branch: "Artificial Intelligence and Data Science (A.I.D.S.)",
      gradYear: 2028,
      backlogsCount: 1,
      evidenceStatus: "verified-by-user",
    });

    expect(profile.college).toContain("CMR Institute of Technology");
    expect(profile.branch).toContain("Artificial Intelligence and Data Science");
    expect(profile.gradYear).toBe(2028);
    expect(profile.backlogsCount).toBe(1);
    expect(profile.evidenceStatus).toBe("verified-by-user");
  });
});
