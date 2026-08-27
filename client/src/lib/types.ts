export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "complete";
export type MilestoneStatus = "not_started" | "in_progress" | "complete";
export type ApplicationStatus = "applied" | "test" | "interview" | "offer" | "rejected";
export type AchievementType =
  | "hackathon_win"
  | "hackathon_participation"
  | "certificate"
  | "project"
  | "leadership"
  | "other";
export type DraftKind = "email" | "cover_letter" | "resume" | "achievement";
export type DraftStatus = "draft" | "reviewed" | "archived";
export type AiProviderMode = "disabled" | "ollama-local" | "cloud-optional";
export type EvidenceState = "unverified" | "verified-by-user" | "certificate-attached" | "github-linked";

export interface SgpaEntry {
  sem: number;
  sgpa: number;
  verified: boolean;
}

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
  college?: string | null;
  branch?: string | null;
  gradYear?: number | null;
  sgpasJson?: string | null;
  backlogsCount?: number | null;
  directionsJson?: string | null;
  weekdayHours?: number | null;
  weekendHours?: number | null;
  learningStyle?: string | null;
  evidenceStatus?: EvidenceState | string | null;
  verifiedItemsJson?: string | null;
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
  evidenceState?: EvidenceState;
  verifiedByUser?: boolean;
  githubRepoUrl?: string | null;
  includedInResume?: boolean;
  includedInAi?: boolean;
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

// ----------------------------------------------------
// Career Plan Engine Entities (Phase 3)
// ----------------------------------------------------

export type CareerTrackSlug =
  | "academics"
  | "placement_core"
  | "applied_ai"
  | "career_proof"
  | "startup_exploration";

export interface CareerTrack {
  id: number;
  slug: CareerTrackSlug | string;
  name: string;
  description?: string | null;
  targetWeeklyHours: number;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export type ValidationCycleStage =
  | "learn"
  | "test_1"
  | "review"
  | "test_2"
  | "evidence"
  | "definition_of_done"
  | "complete";

export type ValidationCycleCategory =
  | "python"
  | "dsa_arrays_strings"
  | "dsa_linked_lists"
  | "dsa_trees_graphs"
  | "dsa_dp"
  | "sql_databases"
  | "ml_fundamentals"
  | "deep_learning_basics"
  | "backend_api"
  | "system_design"
  | "resume"
  | "interview_prep";

export interface DefinitionOfDoneItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface ValidationCycle {
  id: number;
  trackId?: number | null;
  category: ValidationCycleCategory | string;
  title: string;
  stage: ValidationCycleStage;
  learnNotes?: string | null;
  test1Score?: string | null;
  test1Date?: string | null;
  reviewNotes?: string | null;
  test2Score?: string | null;
  test2Date?: string | null;
  evidenceSummary?: string | null;
  evidenceUrl?: string | null;
  definitionOfDoneJson: string;
  reviewDate?: string | null;
  status: "not_started" | "in_progress" | "completed" | "review_pending";
  confidenceLevel: "low" | "medium" | "high";
  createdAt?: string;
  updatedAt?: string;
}

export interface LearningResource {
  id: number;
  cycleId?: number | null;
  category: string;
  title: string;
  url: string;
  type: "video" | "article" | "interactive_practice" | "documentation" | "repo";
  estimatedMinutes: number;
  completed: boolean;
  notes?: string | null;
  createdAt?: string;
}

export interface CompanyResearchNote {
  id: number;
  company: string;
  targetRole: string;
  sourceUrl?: string | null;
  dateChecked: string;
  cgpaEligibilityNotes?: string | null;
  batchEligibility?: string | null;
  confidence: "low" | "medium" | "high";
  applicationStatus: "researching" | "applied" | "test" | "interview" | "offer" | "rejected" | "archived";
  sourceVerified: boolean;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface WeeklyReview {
  id: number;
  weekStart: string;
  weekEnd: string;
  isExamWeek: boolean;
  isBacklogFocusWeek: boolean;
  track1Id?: number | null;
  track1Outcome?: string | null;
  track2Id?: number | null;
  track2Outcome?: string | null;
  track3Id?: number | null;
  track3Outcome?: string | null;
  hoursPlanned: number;
  hoursLogged: number;
  adjustmentNotes?: string | null;
  reflection?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlacementReadinessScore {
  overallPercentage: number;
  academicScore: number;
  dsaScore: number;
  appliedAiScore: number;
  careerProofScore: number;
  interviewPrepScore: number;
  breakdown: {
    category: string;
    score: number;
    maxScore: number;
    description: string;
    status: "strong" | "on_track" | "needs_focus";
  }[];
  recommendations: string[];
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
  canonicalDbPath?: string;
  storageMode?: "sqlite" | "local_storage_fallback";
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
  // Plan Engine additions
  tracks?: CareerTrack[];
  cycles?: ValidationCycle[];
  resources?: LearningResource[];
  companyNotes?: CompanyResearchNote[];
  weeklyReviews?: WeeklyReview[];
}

export interface VaultAttachmentPayload {
  relativePath: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  dataBase64: string;
}

export interface RestoreDetail {
  fileName: string;
  status: "restored" | "skipped";
  reason?: string | null;
}

export interface RestoreVaultResult {
  restoredCount: number;
  skippedCount: number;
  details: RestoreDetail[];
}

export interface DbVerificationResult {
  reportedPath: string;
  exists: boolean;
  sizeBytes: number;
  isWritable: boolean;
  message: string;
}

export interface BackupArchive {
  version: number;
  backupType?: "full" | "data_only";
  careerosVersion: string;
  exportedAt: string;
  data: DashboardData;
  attachments?: VaultAttachmentPayload[];
}

