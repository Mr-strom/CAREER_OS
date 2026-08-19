export type StoredProfile = {
  fullName: string;
  email: string;
  phone?: string | null;
  location?: string | null;
  headline?: string | null;
  education?: string | null;
  summary?: string | null;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  skillsJson: string;
  projectsJson: string;
};

export type StoredAchievement = {
  type: string;
  title: string;
  organization?: string | null;
  achievedAt?: Date | null;
  description?: string | null;
  impact?: string | null;
  skillsJson: string;
  credentialUrl?: string | null;
};

export function safelyParseList(value: string) {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function buildCareerContext(profile: StoredProfile, records: StoredAchievement[], company: string, role: string) {
  const skills = safelyParseList(profile.skillsJson);
  const projects = safelyParseList(profile.projectsJson);
  const achievementLines = records.map(record => ({
    type: record.type,
    title: record.title,
    organization: record.organization ?? undefined,
    description: record.description ?? undefined,
    impact: record.impact ?? undefined,
    skills: safelyParseList(record.skillsJson),
  }));

  return JSON.stringify({
    candidate: {
      fullName: profile.fullName,
      headline: profile.headline,
      education: profile.education,
      summary: profile.summary,
      location: profile.location,
      githubUrl: profile.githubUrl,
      linkedinUrl: profile.linkedinUrl,
      skills,
      projects,
    },
    selectedTarget: { company, role },
    achievements: achievementLines,
  }, null, 2);
}

export function buildEmailSubject(company: string, role: string, fullName: string) {
  return `Application — ${role} at ${company} | ${fullName}`;
}
