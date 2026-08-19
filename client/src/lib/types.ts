export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "complete";
export type MilestoneStatus = "not_started" | "in_progress" | "complete";
export type ApplicationStatus = "applied" | "test" | "interview" | "offer" | "rejected";
export type AchievementType = "hackathon_win" | "hackathon_participation" | "certificate" | "project" | "leadership" | "other";
export type DraftKind = "email" | "cover_letter" | "resume" | "achievement";
export type DraftStatus = "draft" | "reviewed" | "archived";
export type AiProviderMode = "disabled" | "ollama-local" | "cloud-optional";

export interface CareerProfile {
  id?: number;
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
  createdAt?: string;
  updatedAt?: string;
}

export interface RoadmapMilestone {
  id: number;
  title: string;
  description?: string | null;
  category: string;
  status: MilestoneStatus;
  progress: number;
  targetDate?: string | null;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CareerTask {
  id: number;
  milestoneId?: number | null;
  title: string;
  description?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string | null;
  completedAt?: string | null;
  isTodayFocus: boolean;
  focusOrder: number;
  rescheduledCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface JobApplication {
  id: number;
  company: string;
  role: string;
  location?: string | null;
  status: ApplicationStatus;
  deadline?: string | null;
  notes?: string | null;
  websiteUrl?: string | null;
  contactName?: string | null;
  contactEmail?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Achievement {
  id: number;
  type: AchievementType;
  title: string;
  organization?: string | null;
  achievedAt?: string | null;
  description?: string | null;
  impact?: string | null;
  skillsJson: string;
  credentialUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CareerAsset {
  id: number;
  achievementId?: number | null;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  relativeVaultPath: string;
  dataBase64?: string;
  createdAt?: string;
}

export interface AiDraft {
  id: number;
  applicationId?: number | null;
  achievementId?: number | null;
  kind: DraftKind;
  company: string;
  role: string;
  subject?: string | null;
  content: string;
  status: DraftStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface ResumeVersion {
  id: number;
  title: string;
  targetCompany?: string | null;
  targetRole?: string | null;
  summary?: string | null;
  contentJson: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FocusSession {
  id: number;
  taskId?: number | null;
  durationSeconds: number;
  completed: boolean;
  notes?: string | null;
  createdAt?: string;
}

export interface WeeklyOutcome {
  id: number;
  weekStart: string;
  outcome1: string;
  outcome2?: string | null;
  outcome3?: string | null;
  reviewedAt?: string | null;
  createdAt?: string;
}

export interface AppSettings {
  aiProvider: AiProviderMode;
  ollamaModel: string;
  theme: "light" | "dark" | "system";
  weeklyHours: number;
  officialCgpa: string;
  onboardingCompleted: boolean;
  personalizeCompleted: boolean;
  learningPreference: string;
  targetRoles: string[];
}

export interface DashboardData {
  profile: CareerProfile | null;
  milestones: RoadmapMilestone[];
  tasks: CareerTask[];
  applications: JobApplication[];
  achievements: Achievement[];
  assets: CareerAsset[];
  drafts: AiDraft[];
  resumeVersions: ResumeVersion[];
  settings: AppSettings;
  weeklyOutcomes: WeeklyOutcome[];
  focusSessions: FocusSession[];
}

export interface BackupArchive {
  version: number;
  exportedAt: string;
  careerosVersion: string;
  data: DashboardData;
}
