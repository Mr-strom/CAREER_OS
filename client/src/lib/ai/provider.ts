import { Achievement, AiProviderMode, CareerProfile, DraftKind } from "../types";

export interface GenerateDraftParams {
  kind: DraftKind;
  company: string;
  role: string;
  profile: CareerProfile;
  achievements: Achievement[];
  model?: string;
}

export interface GenerateDraftResult {
  content: string;
  subject?: string | null;
}

export interface AiStatusResult {
  available: boolean;
  models: string[];
  message: string;
}

export function buildCandidateContext(
  profile: CareerProfile,
  achievements: Achievement[],
  company: string,
  role: string
): string {
  let parsedSkills: string[] = [];
  try {
    parsedSkills = JSON.parse(profile.skillsJson || "[]");
  } catch {
    parsedSkills = [];
  }

  let parsedProjects: any[] = [];
  try {
    parsedProjects = JSON.parse(profile.projectsJson || "[]");
  } catch {
    parsedProjects = [];
  }

  const structuredAchievements = achievements.map((a) => ({
    title: a.title,
    organization: a.organization,
    type: a.type,
    description: a.description,
    impact: a.impact,
  }));

  return JSON.stringify(
    {
      candidate: {
        fullName: profile.fullName,
        headline: profile.headline,
        education: profile.education,
        summary: profile.summary,
        location: profile.location,
        githubUrl: profile.githubUrl,
        linkedinUrl: profile.linkedinUrl,
        skills: parsedSkills,
        projects: parsedProjects,
      },
      targetPosition: {
        company,
        role,
      },
      verifiedAchievements: structuredAchievements,
    },
    null,
    2
  );
}

const SYSTEM_PROMPT = `You are a precise, privacy-conscious career writing assistant running strictly on the user's local machine.
Rules:
1. Accuracy is strictly mandatory over exaggeration.
2. NEVER invent achievements, past employers, test scores, metrics, or technical skills not present in the supplied candidate context.
3. Every generated draft is a preliminary draft for user review.
4. If facts are not provided, focus on the real projects and verified achievements given.`;

export async function checkOllamaAvailability(): Promise<AiStatusResult> {
  // Check if running inside Tauri desktop runtime
  if (typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__) {
    try {
      const { invoke } = await import("@tauri-apps/api/core");
      const status = await invoke<{ available: boolean; models: string[]; error?: string | null }>(
        "check_ollama_status"
      );
      if (status.available) {
        return {
          available: true,
          models: status.models || [],
          message: `Connected to local Ollama via desktop bridge (${(status.models || []).length} model${
            (status.models || []).length === 1 ? "" : "s"
          } found)`,
        };
      } else {
        return {
          available: false,
          models: [],
          message: status.error || "Local Ollama is not running on http://127.0.0.1:11434.",
        };
      }
    } catch (err: any) {
      return {
        available: false,
        models: [],
        message: `Desktop Ollama bridge check error: ${err?.message || String(err)}`,
      };
    }
  }

  // Fallback for non-Tauri dev / test environment
  return {
    available: false,
    models: [],
    message: "Local Ollama desktop bridge active only inside CareerOS desktop application. Offline deterministic template mode active.",
  };
}

export async function generateWithLocalOllama(
  params: GenerateDraftParams,
  modelName = "llama3.2"
): Promise<GenerateDraftResult> {
  const { kind, company, role, profile, achievements } = params;
  const context = buildCandidateContext(profile, achievements, company, role);

  const instructions: Record<DraftKind, string> = {
    email: `Write a concise application email (140–190 words). The very first line MUST start with 'Subject: Application — ${role} at ${company} | ${profile.fullName}'. Ground all claims solely in the candidate context. End with a professional sign-off.`,
    cover_letter: `Write a tailored 3-paragraph cover letter (260–340 words) for ${role} at ${company}. Specifically reference the candidate's actual projects and hackathon/practical achievements. Do not invent unverified qualifications.`,
    resume: `Generate valid JSON only matching this exact structure:
{
  "title": "${profile.headline || role}",
  "professionalSummary": "Concise 3-sentence summary based strictly on candidate data.",
  "skills": ["Skill1", "Skill2"],
  "projects": [{"name": "Project Name", "bullets": ["Action verb + outcome based on context"]}],
  "achievements": [{"title": "Achievement Title", "bullets": ["Concrete impact from context"]}]
}
Do not output markdown code fences if possible, just the raw valid JSON.`,
    achievement: `Write two high-impact, accurate resume bullet points for the selected achievement record connecting it to ${role}. Return plain text bullet points only.`,
  };

  const userPrompt = `${instructions[kind]}\n\nCANDIDATE CONTEXT:\n${context}`;

  let rawText = "";

  if (typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__) {
    const { invoke } = await import("@tauri-apps/api/core");
    rawText = await invoke<string>("generate_ollama", {
      request: {
        model: modelName,
        prompt: userPrompt,
        system: SYSTEM_PROMPT,
      },
    });
  } else {
    // Deterministic fallback when outside desktop runner
    return generateDeterministicDraft(params);
  }

  rawText = (rawText || "").trim();
  if (!rawText) {
    throw new Error("Local model returned an empty response.");
  }

  let subject: string | null = null;
  let content = rawText;

  if (kind === "email") {
    const match = rawText.match(/^Subject:\s*(.+)$/m);
    if (match) {
      subject = match[1].trim();
      content = rawText.replace(/^Subject:\s*.+\n?/m, "").trim();
    } else {
      subject = `Application — ${role} at ${company} | ${profile.fullName}`;
    }
  }

  return { content, subject };
}

// Fallback deterministic rule-based template builder when AI is disabled
export function generateDeterministicDraft(params: GenerateDraftParams): GenerateDraftResult {
  const { kind, company, role, profile, achievements } = params;
  let skills: string[] = [];
  try {
    skills = JSON.parse(profile.skillsJson || "[]");
  } catch {}

  let projects: any[] = [];
  try {
    projects = JSON.parse(profile.projectsJson || "[]");
  } catch {}

  const topSkills = skills.slice(0, 5).join(", ");
  const topProject = projects[0]?.name || "applied software projects";
  const win = achievements.find((a) => a.type === "hackathon_win")?.title || achievements[0]?.title || "hands-on hackathon builds";

  if (kind === "email") {
    const subject = `Application — ${role} at ${company} | ${profile.fullName}`;
    const content = `Dear Hiring Team at ${company},

I am writing to express my strong interest in the ${role} position at ${company}. As a student in Artificial Intelligence and Data Science at CMR Institute of Technology, I focus on building reliable backend and software solutions.

My background includes hands-on experience with ${topSkills || "modern software engineering"}, demonstrated through projects like ${topProject} and competitive hackathon execution such as ${win}.

I would welcome the opportunity to discuss how my technical skills and disciplined execution can contribute to ${company}'s engineering goals.

Thank you for your time and consideration.

Sincerely,
${profile.fullName}
${profile.phone ? `${profile.phone} | ` : ""}${profile.email}
${profile.githubUrl || ""}`;
    return { content, subject };
  }

  if (kind === "cover_letter") {
    const content = `Dear Hiring Manager,

I am writing to apply for the ${role} position at ${company}. With a rigorous academic foundation in Artificial Intelligence and Data Science at CMR Institute of Technology (VTU affiliated) and active hands-on development in ${topSkills || "full-stack technologies"}, I am eager to bring my problem-solving ability and build-first mindset to your team.

Throughout my coursework and independent projects, I have focused on translating theory into resilient systems. Notably, my work on ${topProject} and recognition at ${win} demonstrate my ability to collaborate under pressure, architect clean solutions, and deliver tangible results.

${company}'s reputation for engineering excellence aligns with my commitment to continuous learning and high code quality. I look forward to the opportunity to speak with you further regarding how my background and verified project experience fit your team.

Warm regards,

${profile.fullName}
${profile.email}`;
    return { content, subject: null };
  }

  if (kind === "resume") {
    const resumeObj = {
      title: profile.headline || `${role} Candidate`,
      professionalSummary: profile.summary || `Dedicated engineering candidate with demonstrated proof of work in ${topSkills}.`,
      skills: skills.length ? skills : ["Python", "TypeScript", "SQL", "React", "Git"],
      projects: projects.map((p) => ({
        name: p.name || "Project",
        bullets: p.bullets || [p.description || "Designed and implemented software functionality."],
      })),
      achievements: achievements.map((a) => ({
        title: a.title,
        bullets: [a.description || a.impact || "Demonstrated verified technical execution."].filter(Boolean),
      })),
    };
    return {
      content: JSON.stringify(resumeObj, null, 2),
      subject: null,
    };
  }

  // Achievement phrasing
  const content = `• Developed and delivered core features for ${achievements[0]?.title || "project"}, applying ${topSkills} under tight deadlines.
• Demonstrated measurable outcome through ${achievements[0]?.impact || "demonstrated technical implementation"}.`;
  return { content, subject: null };
}
