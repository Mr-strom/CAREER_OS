import { describe, expect, it } from "vitest";
import { buildCareerContext, buildEmailSubject, safelyParseList } from "./careerUtils";
import { normalizeResumeExportInput } from "../shared/resumeContent";

describe("career drafting utilities", () => {
  const profile = {
    fullName: "Rishik Kumar",
    email: "rishik@example.com",
    headline: "AI & Data Science student",
    education: "CMRIT",
    summary: "Hackathon builder",
    skillsJson: '["Python","SQL"]',
    projectsJson: '[{"name":"Route tool"}]',
  };

  it("keeps generation context limited to the selected target and stored candidate data", () => {
    const context = buildCareerContext(profile, [{ type: "hackathon_win", title: "AtherNex winner", skillsJson: '["Python"]' }], "Acme", "Backend Intern");
    expect(context).toContain('"company": "Acme"');
    expect(context).toContain('"role": "Backend Intern"');
    expect(context).toContain("AtherNex winner");
    expect(context).toContain("Python");
  });

  it("returns an empty list for malformed structured profile values", () => {
    expect(safelyParseList("not-json")).toEqual([]);
  });

  it("creates a clear email subject from the selected role and company", () => {
    expect(buildEmailSubject("Acme", "Backend Intern", "Rishik Kumar")).toBe("Application — Backend Intern at Acme | Rishik Kumar");
  });

  it("normalizes safe PDF resume input from verified profile evidence", () => {
    const output = normalizeResumeExportInput({ skills: ["Python", "Python", "SQL"], projects: [{ name: "ClimaSense", description: "Weather comparison app" }] }, { headline: "Builder", summary: "Student developer", skillsJson: "[]", projectsJson: "[]" });
    expect(output.skills).toEqual(["Python", "SQL"]);
    expect(output.projects[0]).toEqual({ name: "ClimaSense", bullets: ["Weather comparison app"] });
    expect(output.professionalSummary).toBe("Student developer");
  });
});
