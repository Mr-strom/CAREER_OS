export type ResumeProject = { name: string; bullets?: string[]; description?: string };
export type ResumeAchievement = { title: string; bullets?: string[]; description?: string };
export type ResumeExportInput = {
  title?: string;
  professionalSummary?: string;
  skills?: string[];
  projects?: ResumeProject[];
  achievements?: ResumeAchievement[];
};

export function parseResumeList(value?: string) {
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function normalizeResumeExportInput(content: ResumeExportInput | null | undefined, profile?: { headline?: string | null; summary?: string | null; skillsJson?: string | null; projectsJson?: string | null } | null): Required<ResumeExportInput> {
  const source = content ?? {};
  const skills = Array.from(new Set((source.skills?.length ? source.skills : parseResumeList(profile?.skillsJson ?? undefined)).filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0))).slice(0, 20);
  const projects = (source.projects?.length ? source.projects : parseResumeList(profile?.projectsJson ?? undefined)).map((project: any) => ({
    name: String(project?.name || project?.title || "Project"),
    bullets: (Array.isArray(project?.bullets) ? project.bullets : [project?.description]).filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 4),
  })).slice(0, 4);
  const achievements = (source.achievements || []).map((achievement: any) => ({
    title: String(achievement?.title || "Achievement"),
    bullets: (Array.isArray(achievement?.bullets) ? achievement.bullets : [achievement?.description]).filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 3),
  })).slice(0, 5);
  return {
    title: source.title || profile?.headline || "Career candidate",
    professionalSummary: source.professionalSummary || profile?.summary || "",
    skills,
    projects,
    achievements,
  };
}
