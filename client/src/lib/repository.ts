import {
  Achievement,
  AppSettings,
  BackupArchive,
  CareerAsset,
  CareerProfile,
  CareerTask,
  CareerTrack,
  CompanyResearchNote,
  DashboardData,
  FocusSession,
  JobApplication,
  LearningResource,
  PlacementReadinessScore,
  RoadmapMilestone,
  ValidationCycle,
  VaultAttachmentPayload,
  WeeklyOutcome,
  WeeklyReview,
  ResumeVersion,
  AiDraft,
} from "./types";

const STORAGE_KEY = "careeros_local_v1_store";
const MIGRATION_FLAG_KEY = "careeros_migrated_to_sqlite";

export const initialProfileData: CareerProfile = {
  fullName: "Rishik P Kumar",
  email: "",
  phone: null,
  location: "Bengaluru, Karnataka, India",
  headline: "B.E. AI & Data Science (CMRIT/VTU) · Backend & AI Applications Builder",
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
  education:
    "B.E. in Artificial Intelligence & Data Science, CMR Institute of Technology, Bengaluru (VTU affiliated) · Expected Graduation: 2028\nSemester SGPAs: Sem 1: 7.35 | Sem 2: 7.90 | Sem 3: 7.10 | Sem 4: 7.50 · Active focus on clearing 1 ongoing backlog",
  summary:
    "Engineering student with a build-first approach and a preference for short, practical learning. Experienced with Python, TypeScript, SQL, React, Streamlit, and developing real-world AI applications. Hackathon winner passionate about scalable backend architectures, practical ML tooling, and parallel startup ventures.",
  githubUrl: "https://github.com/Mr-strom",
  linkedinUrl: null,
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
  skillsJson: JSON.stringify([
    "Python",
    "TypeScript",
    "JavaScript",
    "SQL",
    "SQLite",
    "React",
    "Node.js",
    "FastAPI",
    "Streamlit",
    "Git",
    "Docker",
    "Data Structures & Algorithms",
  ]),
  projectsJson: JSON.stringify([
    {
      name: "CareerOS Desktop",
      description:
        "Offline-first, private Windows desktop command center built with Tauri 2, React, TypeScript, and SQLite.",
      bullets: [
        "Architected an offline-first desktop application with local SQLite persistence and zero telemetry.",
        "Built a structured resume studio with direct client-side PDF compilation.",
      ],
    },
    {
      name: "ClimaSense",
      description:
        "Real-time weather analytics comparison platform built with Python, Streamlit, Matplotlib, and OpenWeather API.",
      bullets: [
        "Developed interactive multi-city meteorological comparison dashboards.",
        "Integrated live REST APIs with cached caching layers.",
      ],
    },
    {
      name: "Personal Expense & Financial Tracker",
      description:
        "Interactive Streamlit and Python application for personal spending analytics and budgeting.",
      bullets: [
        "Designed categorized budget breakdown visualizations.",
        "Implemented local transaction persistence and monthly trend forecasting.",
      ],
    },
  ]),
};

export const initialCareerTracks: CareerTrack[] = [
  {
    id: 1,
    slug: "academics",
    name: "Academics (VTU Curriculum & Backlog Clearance)",
    description: "Master semester syllabus, clear ongoing backlog, and maintain strong target SGPA.",
    targetWeeklyHours: 4.0,
    sortOrder: 1,
  },
  {
    id: 2,
    slug: "placement_core",
    name: "Placement Core (DSA, SQL, System Design)",
    description: "Build rigorous coding test problem solving and core CS subject foundations.",
    targetWeeklyHours: 5.0,
    sortOrder: 2,
  },
  {
    id: 3,
    slug: "applied_ai",
    name: "Applied AI & Modern Tooling",
    description: "Hands-on machine learning, deep learning basics, local LLM tooling, and end-to-end agents.",
    targetWeeklyHours: 4.0,
    sortOrder: 3,
  },
  {
    id: 4,
    slug: "career_proof",
    name: "Career Proof (Hackathons & GitHub Repos)",
    description: "Verifiable project proof, public open source code, and hackathon execution evidence.",
    targetWeeklyHours: 3.0,
    sortOrder: 4,
  },
  {
    id: 5,
    slug: "startup_exploration",
    name: "Startup Exploration & Parallel Building",
    description: "Rapid MVP prototyping, developer utilities, and user discovery.",
    targetWeeklyHours: 2.0,
    sortOrder: 5,
  },
];

export const initialValidationCycles: ValidationCycle[] = [
  {
    id: 1,
    trackId: 2,
    category: "dsa_arrays_strings",
    title: "Sliding Window & Two-Pointer Patterns",
    stage: "test_1",
    learnNotes: "Reviewed fixed vs dynamic window length patterns on LeetCode/NeetCode.",
    test1Score: "3/3 solved under 45m",
    test1Date: new Date(Date.now() - 3 * 86400000).toISOString(),
    reviewNotes: "Edge case identified: handling empty arrays and duplicates in sub-strings.",
    test2Score: null,
    test2Date: null,
    evidenceSummary: "Solved 12 LeetCode problems documented in GitHub repo Mr-strom/dsa-vault",
    evidenceUrl: "https://github.com/Mr-strom",
    definitionOfDoneJson: JSON.stringify([
      { id: "1", label: "Solve 10+ standard questions without viewing solutions", completed: true },
      { id: "2", label: "Explain time/space complexity tradeoffs out loud", completed: true },
      { id: "3", label: "Implement from scratch in TypeScript/Python without hints", completed: false },
      { id: "4", label: "Push clean code with comments to GitHub", completed: true },
    ]),
    reviewDate: new Date(Date.now() + 7 * 86400000).toISOString(),
    status: "in_progress",
    confidenceLevel: "high",
  },
  {
    id: 2,
    trackId: 1,
    category: "academics",
    title: "Backlog Subject: Module 3 Numerical Mastery",
    stage: "review",
    learnNotes: "Solved 4 previous VTU question paper numericals and derivations.",
    test1Score: "75% on self-timed quiz",
    test1Date: new Date(Date.now() - 5 * 86400000).toISOString(),
    reviewNotes: "Focus needed on boundary condition derivations in question 4b.",
    test2Score: null,
    test2Date: null,
    evidenceSummary: "Handwritten formula cheat-sheet created and verified against VTU syllabus",
    evidenceUrl: null,
    definitionOfDoneJson: JSON.stringify([
      { id: "1", label: "Complete all 5 module question banks", completed: true },
      { id: "2", label: "Solve 3 previous year VTU question papers", completed: false },
      { id: "3", label: "Achieve 85%+ on timed mock exam", completed: false },
    ]),
    reviewDate: new Date(Date.now() + 10 * 86400000).toISOString(),
    status: "in_progress",
    confidenceLevel: "medium",
  },
  {
    id: 3,
    trackId: 3,
    category: "applied_ai",
    title: "Local LLM Tool Calling & Structured JSON Schemas",
    stage: "evidence",
    learnNotes: "Built zero-telemetry local Ollama desktop bridge with JSON schema validation.",
    test1Score: "Pass (Deterministic prompt outputs)",
    test1Date: new Date(Date.now() - 2 * 86400000).toISOString(),
    reviewNotes: "Eliminated prompt hallucination by grounding strictly in candidate context.",
    test2Score: "100% test pass rate",
    test2Date: new Date().toISOString(),
    evidenceSummary: "Working Tauri 2 + Rust + Ollama offline pipeline in CareerOS desktop codebase",
    evidenceUrl: "https://github.com/Mr-strom",
    definitionOfDoneJson: JSON.stringify([
      { id: "1", label: "Enforce JSON output without markdown backticks", completed: true },
      { id: "2", label: "Implement timeout and error recovery on local port 11434", completed: true },
      { id: "3", label: "Write automated Vitest tests for offline fallback", completed: true },
    ]),
    reviewDate: new Date(Date.now() + 14 * 86400000).toISOString(),
    status: "completed",
    confidenceLevel: "high",
  },
];

export const initialLearningResources: LearningResource[] = [
  {
    id: 1,
    cycleId: 1,
    category: "dsa_arrays_strings",
    title: "NeetCode: Two Pointers & Sliding Window Visualizations",
    url: "https://neetcode.io/practice",
    type: "video",
    estimatedMinutes: 20,
    completed: true,
    notes: "Concise English breakdown of dynamic window edge cases.",
  },
  {
    id: 2,
    cycleId: 1,
    category: "dsa_trees_graphs",
    title: "Graph Algorithms for Technical Interviews (BFS/DFS & Dijkstra)",
    url: "https://www.youtube.com",
    type: "video",
    estimatedMinutes: 30,
    completed: false,
    notes: "Focused on adjacency list representations and cycle detection.",
  },
  {
    id: 3,
    cycleId: 3,
    category: "applied_ai",
    title: "Ollama Local Modelfiles & Structured JSON Output Docs",
    url: "https://ollama.com/blog/structured-outputs",
    type: "documentation",
    estimatedMinutes: 15,
    completed: true,
    notes: "Official guide for strictly constrained local model outputs.",
  },
  {
    id: 4,
    cycleId: null,
    category: "system_design",
    title: "ByteByteGo: System Design Primer & Cache Topologies",
    url: "https://bytebytego.com",
    type: "article",
    estimatedMinutes: 25,
    completed: false,
    notes: "High-yield reading on cache invalidation and write strategies.",
  },
];

export const initialCompanyResearchNotes: CompanyResearchNote[] = [
  {
    id: 1,
    company: "Amadeus",
    targetRole: "Software Engineering Intern / Graduate Engineer",
    sourceUrl: "https://amadeus.com/en/careers",
    dateChecked: new Date().toISOString().slice(0, 10),
    cgpaEligibilityNotes: "Self-entered note: 7.0+ CGPA requirement historically reported for campus drive; requires 0 active backlogs by graduation.",
    batchEligibility: "2028 batch eligible for 3rd/4th year internships",
    confidence: "medium",
    applicationStatus: "researching",
    sourceVerified: true,
    notes: "Focus areas: Strong C++/Java/Python fundamentals, core DSA, OOP design, and relational database queries.",
  },
  {
    id: 2,
    company: "Target India",
    targetRole: "Technology Leadership Program (TLP) Intern",
    sourceUrl: "https://india.target.com/careers",
    dateChecked: new Date().toISOString().slice(0, 10),
    cgpaEligibilityNotes: "Self-entered note: 7.5+ CGPA preferred in VTU/affiliated colleges.",
    batchEligibility: "2028 batch",
    confidence: "high",
    applicationStatus: "researching",
    sourceVerified: true,
    notes: "Online assessment consists of 2 algorithmic questions + SQL debugging + core CS fundamentals.",
  },
];

export const initialMilestones: RoadmapMilestone[] = [
  {
    id: 1,
    title: "Placement Core: DSA & Backend Technical Mastery",
    description: "Master sliding window, linked lists, trees, graphs, DP, and API architecture.",
    category: "Placement",
    status: "in_progress",
    progress: 50,
    targetDate: new Date(Date.now() + 60 * 86400000).toISOString(),
    sortOrder: 1,
  },
  {
    id: 2,
    title: "Clear Academic Backlog & Maintain 8.0+ Target SGPA",
    description: "Review VTU syllabus, solve previous question papers, and ensure strong internal marks.",
    category: "Academics",
    status: "in_progress",
    progress: 65,
    targetDate: new Date(Date.now() + 45 * 86400000).toISOString(),
    sortOrder: 2,
  },
  {
    id: 3,
    title: "Deploy 2 Flagship Full-Stack & AI Systems",
    description: "Build robust, documented portfolio projects demonstrating backend design and local AI workflows.",
    category: "Projects",
    status: "in_progress",
    progress: 40,
    targetDate: new Date(Date.now() + 90 * 86400000).toISOString(),
    sortOrder: 3,
  },
];

export const initialTasks: CareerTask[] = [
  {
    id: 1,
    milestoneId: 1,
    title: "Solve 3 Sliding-Window LeetCode problems",
    description: "Focus on variable window length questions and note down edge cases.",
    priority: "high",
    status: "todo",
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    isTodayFocus: true,
    focusOrder: 1,
    rescheduledCount: 0,
  },
  {
    id: 2,
    milestoneId: 2,
    title: "Complete Module 3 notes for backlog subject",
    description: "Focus on 10-mark standard numericals and theorem derivations.",
    priority: "high",
    status: "todo",
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    isTodayFocus: true,
    focusOrder: 2,
    rescheduledCount: 0,
  },
  {
    id: 3,
    milestoneId: 3,
    title: "Test CareerOS offline validation cycles",
    description: "Verify definition of done checklists and source-backed company notes.",
    priority: "medium",
    status: "todo",
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    isTodayFocus: true,
    focusOrder: 3,
    rescheduledCount: 0,
  },
  {
    id: 4,
    milestoneId: 1,
    title: "Implement custom LRU cache in TypeScript",
    description: "Write doubly linked list + hash map solution from scratch.",
    priority: "medium",
    status: "todo",
    dueDate: new Date(Date.now() + 4 * 86400000).toISOString(),
    isTodayFocus: false,
    focusOrder: 0,
    rescheduledCount: 0,
  },
];

export const initialAchievements: Achievement[] = [
  {
    id: 1,
    type: "hackathon_win",
    title: "AtherNex BMSCE Hackathon Winner",
    organization: "BMSCE Bengaluru",
    achievedAt: "2024-11-15T00:00:00.000Z",
    description: "Built an IoT and AI-driven electric vehicle telemetry and predictive battery analytics dashboard during an intense 24-hour sprint.",
    impact: "Won 1st Place overall out of 50+ competing teams; demonstrated real-time battery degradation alerts and charging pattern optimization.",
    skillsJson: JSON.stringify(["Python", "Streamlit", "IoT Telemetry", "Data Analytics"]),
    evidenceState: "verified-by-user",
    verifiedByUser: true,
    githubRepoUrl: "https://github.com/Mr-strom",
    includedInResume: true,
    includedInAi: true,
  },
  {
    id: 2,
    type: "hackathon_participation",
    title: "ET Hackathon Finalist",
    organization: "The Economic Times",
    achievedAt: "2024-09-20T00:00:00.000Z",
    description: "Developed an AI-assisted financial document summary and portfolio metric comparison tool for retail investors.",
    impact: "Shortlisted into top 15 finalist teams; praised for clean UI and rapid response speed.",
    skillsJson: JSON.stringify(["Python", "FastAPI", "NLP", "Financial Data"]),
    evidenceState: "verified-by-user",
    verifiedByUser: true,
    githubRepoUrl: "https://github.com/Mr-strom",
    includedInResume: true,
    includedInAi: true,
  },
  {
    id: 3,
    type: "hackathon_participation",
    title: "Karnataka Datathon Participant",
    organization: "Govt of Karnataka",
    achievedAt: "2024-06-10T00:00:00.000Z",
    description: "Analyzed state traffic and public transit open datasets to propose dynamic route optimization algorithms.",
    impact: "Delivered predictive congestion models using open government transit data.",
    skillsJson: JSON.stringify(["SQL", "Python", "Data Modeling"]),
    evidenceState: "verified-by-user",
    verifiedByUser: true,
    githubRepoUrl: null,
    includedInResume: true,
    includedInAi: true,
  },
  {
    id: 4,
    type: "hackathon_participation",
    title: "RVCE Hackathon Participant",
    organization: "RV College of Engineering",
    achievedAt: "2024-03-05T00:00:00.000Z",
    description: "Collaborative 36-hour hackathon project building developer productivity tooling.",
    impact: "Completed and demoed a functional developer workflow utility on time.",
    skillsJson: JSON.stringify(["TypeScript", "React", "Git"]),
    evidenceState: "verified-by-user",
    verifiedByUser: true,
    githubRepoUrl: "https://github.com/Mr-strom",
    includedInResume: true,
    includedInAi: true,
  },
];

export const initialApplications: JobApplication[] = [];

export const initialSettings: AppSettings = {
  aiProvider: "disabled",
  ollamaModel: "llama3.2",
  theme: "light",
  weeklyHours: 18,
  officialCgpa: "",
  onboardingCompleted: true,
  personalizeCompleted: true,
  learningPreference: "Short English video tutorials and build-first learning",
  targetRoles: ["Software Engineer", "Backend Developer", "Full-Stack Engineer", "AI Application Developer", "Startup Builder"],
  storageMode: "sqlite",
  canonicalDbPath: "sqlite:careeros.db [Browser Fallback]",
};

export const initialWeeklyOutcomes: WeeklyOutcome[] = [
  {
    id: 1,
    weekStart: new Date().toISOString().slice(0, 10),
    outcome1: "Solve 15 LeetCode sliding-window and hashmap problems (Placement Core)",
    outcome2: "Finish Module 3 numericals for backlog subject with formula sheet (Academics)",
    outcome3: "Complete CareerOS offline validation cycles test suite (Applied AI)",
  },
];

export const initialWeeklyReviews: WeeklyReview[] = [
  {
    id: 1,
    weekStart: new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10),
    weekEnd: new Date().toISOString().slice(0, 10),
    isExamWeek: false,
    isBacklogFocusWeek: true,
    track1Id: 2,
    track1Outcome: "Mastered Sliding Window problems",
    track2Id: 1,
    track2Outcome: "Covered 2 modules of backlog subject",
    track3Id: 3,
    track3Outcome: "Configured offline Ollama pipeline",
    hoursPlanned: 18,
    hoursLogged: 16.5,
    adjustmentNotes: "Allocated 4 extra hours to backlog review as internal exams approach.",
    reflection: "Consistent 2-hour daily morning blocks yielded high problem-solving retention.",
  },
];

export const initialStore: DashboardData = {
  profile: initialProfileData,
  milestones: initialMilestones,
  tasks: initialTasks,
  applications: initialApplications,
  achievements: initialAchievements,
  assets: [],
  drafts: [],
  resumeVersions: [],
  settings: initialSettings,
  weeklyOutcomes: initialWeeklyOutcomes,
  focusSessions: [],
  tracks: initialCareerTracks,
  cycles: initialValidationCycles,
  resources: initialLearningResources,
  companyNotes: initialCompanyResearchNotes,
  weeklyReviews: initialWeeklyReviews,
};

// ----------------------------------------------------
// Runtime Platform Detection
// ----------------------------------------------------
function isTauri(): boolean {
  return typeof window !== "undefined" && Boolean((window as any).__TAURI_INTERNALS__);
}

// ----------------------------------------------------
// Browser LocalStorage / In-Memory Fallback Implementation
// ----------------------------------------------------
function loadBrowserStore(): DashboardData {
  try {
    if (typeof localStorage === "undefined") return initialStore;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialStore));
      return initialStore;
    }
    const parsed = JSON.parse(raw);
    return {
      ...initialStore,
      ...parsed,
      profile: parsed.profile || initialProfileData,
      milestones: Array.isArray(parsed.milestones) ? parsed.milestones : initialMilestones,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : initialTasks,
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : initialAchievements,
      assets: Array.isArray(parsed.assets) ? parsed.assets : [],
      drafts: Array.isArray(parsed.drafts) ? parsed.drafts : [],
      resumeVersions: Array.isArray(parsed.resumeVersions) ? parsed.resumeVersions : [],
      settings: {
        ...initialSettings,
        ...(parsed.settings || {}),
        canonicalDbPath: parsed.settings?.canonicalDbPath || "sqlite:careeros.db [Browser Fallback]",
        storageMode: "local_storage_fallback",
      },
      weeklyOutcomes: Array.isArray(parsed.weeklyOutcomes) ? parsed.weeklyOutcomes : initialWeeklyOutcomes,
      focusSessions: Array.isArray(parsed.focusSessions) ? parsed.focusSessions : [],
      tracks: Array.isArray(parsed.tracks) ? parsed.tracks : initialCareerTracks,
      cycles: Array.isArray(parsed.cycles) ? parsed.cycles : initialValidationCycles,
      resources: Array.isArray(parsed.resources) ? parsed.resources : initialLearningResources,
      companyNotes: Array.isArray(parsed.companyNotes) ? parsed.companyNotes : initialCompanyResearchNotes,
      weeklyReviews: Array.isArray(parsed.weeklyReviews) ? parsed.weeklyReviews : initialWeeklyReviews,
    };
  } catch (err) {
    console.error("[CareerOS] Browser store load error:", err);
    return initialStore;
  }
}

function saveBrowserStore(data: DashboardData): void {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  } catch (err) {
    console.error("[CareerOS] Browser store save error:", err);
  }
}

// ----------------------------------------------------
// Typed SQLite Repository Layer (Tauri Runtime)
// ----------------------------------------------------
let sqliteDbInstance: any = null;

async function getSqliteDb(): Promise<any> {
  if (sqliteDbInstance) return sqliteDbInstance;
  if (!isTauri()) return null;

  try {
    const Database = (await import("@tauri-apps/plugin-sql")).default;
    sqliteDbInstance = await Database.load("sqlite:careeros.db");
    return sqliteDbInstance;
  } catch (err) {
    console.error("[CareerOS SQLite] Failed to load sqlite:careeros.db:", err);
    return null;
  }
}

// ----------------------------------------------------
// Placement Readiness Self-Assessment Formula
// ----------------------------------------------------
export function calculatePlacementReadiness(data: DashboardData): PlacementReadinessScore {
  const profile = data.profile || initialProfileData;
  const cycles = data.cycles || [];
  const achievements = data.achievements || [];
  const tasks = data.tasks || [];

  // 1. Academic Foundation & Backlog (Max 25 pts)
  let academicScore = 0;
  let sgpas: { sem: number; sgpa: number; verified: boolean }[] = [];
  try {
    sgpas = JSON.parse(profile.sgpasJson || "[]");
  } catch {
    sgpas = [];
  }
  const avgSgpa = sgpas.length ? sgpas.reduce((acc, s) => acc + s.sgpa, 0) / sgpas.length : 7.46;
  if (avgSgpa >= 8.5) academicScore += 15;
  else if (avgSgpa >= 7.5) academicScore += 12;
  else if (avgSgpa >= 7.0) academicScore += 10;
  else academicScore += 6;

  // Backlog clearance focus penalty/bonus
  const backlogs = profile.backlogsCount || 0;
  if (backlogs === 0) academicScore += 10;
  else if (backlogs === 1) academicScore += 5; // 1 backlog currently being actively cleared

  // 2. Placement Core (DSA + SQL + System Design) (Max 25 pts)
  const dsaCycles = cycles.filter((c) => c.category.startsWith("dsa_") || c.category === "sql_databases" || c.category === "system_design");
  const completedDsa = dsaCycles.filter((c) => c.status === "completed" || c.stage === "complete" || c.stage === "evidence").length;
  const inProgressDsa = dsaCycles.filter((c) => c.status === "in_progress").length;
  const dsaScore = Math.min(25, completedDsa * 7 + inProgressDsa * 3 + (tasks.filter((t) => t.status === "complete").length >= 5 ? 5 : 2));

  // 3. Applied AI & Technical Tooling (Max 20 pts)
  const aiCycles = cycles.filter((c) => c.category === "applied_ai" || c.category === "python" || c.category === "backend_api" || c.category === "ml_fundamentals");
  const completedAi = aiCycles.filter((c) => c.status === "completed" || c.stage === "complete" || c.stage === "evidence").length;
  const appliedAiScore = Math.min(20, completedAi * 7 + (aiCycles.length > 0 ? 6 : 0));

  // 4. Career Proof (Hackathons & GitHub) (Max 15 pts)
  const verifiedAchievements = achievements.filter((a) => a.verifiedByUser || a.evidenceState === "verified-by-user" || a.evidenceState === "certificate-attached");
  const hackathonWins = verifiedAchievements.filter((a) => a.type === "hackathon_win").length;
  const hackathonParts = verifiedAchievements.filter((a) => a.type === "hackathon_participation").length;
  const careerProofScore = Math.min(15, hackathonWins * 8 + hackathonParts * 3 + (profile.githubUrl ? 4 : 0));

  // 5. Interview Prep & Resume Readiness (Max 15 pts)
  const hasResume = (data.resumeVersions && data.resumeVersions.length > 0) || Boolean(profile.summary && profile.skillsJson);
  const interviewCycles = cycles.filter((c) => c.category === "interview_prep" || c.category === "resume");
  const interviewPrepScore = (hasResume ? 8 : 2) + (interviewCycles.some((c) => c.status === "completed" || c.stage === "evidence") ? 7 : 4);

  const totalScore = Math.min(100, academicScore + dsaScore + appliedAiScore + careerProofScore + interviewPrepScore);

  const breakdown = [
    {
      category: "Academic Foundation",
      score: academicScore,
      maxScore: 25,
      description: `${avgSgpa.toFixed(2)} Avg SGPA (${backlogs} active backlog). Focus on backlog exam clearance.`,
      status: (academicScore >= 18 ? "strong" : academicScore >= 12 ? "on_track" : "needs_focus") as "strong" | "on_track" | "needs_focus",
    },
    {
      category: "Placement Core (DSA & System Design)",
      score: dsaScore,
      maxScore: 25,
      description: `${completedDsa} validation cycles completed; sliding window & graph topics active.`,
      status: (dsaScore >= 18 ? "strong" : dsaScore >= 12 ? "on_track" : "needs_focus") as "strong" | "on_track" | "needs_focus",
    },
    {
      category: "Applied AI & Engineering",
      score: appliedAiScore,
      maxScore: 20,
      description: `${completedAi} AI/Backend cycles validated with working code proof.`,
      status: (appliedAiScore >= 14 ? "strong" : appliedAiScore >= 9 ? "on_track" : "needs_focus") as "strong" | "on_track" | "needs_focus",
    },
    {
      category: "Verified Career Proof",
      score: careerProofScore,
      maxScore: 15,
      description: `${hackathonWins} hackathon win(s), ${hackathonParts} finalist/participation record(s), GitHub verified.`,
      status: (careerProofScore >= 11 ? "strong" : careerProofScore >= 7 ? "on_track" : "needs_focus") as "strong" | "on_track" | "needs_focus",
    },
    {
      category: "Interview & Resume Prep",
      score: interviewPrepScore,
      maxScore: 15,
      description: "Structured resume ready, offline email/interview draft pipeline active.",
      status: (interviewPrepScore >= 11 ? "strong" : interviewPrepScore >= 7 ? "on_track" : "needs_focus") as "strong" | "on_track" | "needs_focus",
    },
  ];

  const recommendations: string[] = [];
  if (backlogs > 0) {
    recommendations.push("Prioritize backlog clearance module numericals during upcoming exam cycles.");
  }
  if (completedDsa < 2) {
    recommendations.push("Complete DSA Validation Cycle 1 (Sliding Window & Two Pointers) to advance Placement Core score.");
  }
  if (verifiedAchievements.length < 3) {
    recommendations.push("Attach certificate or GitHub proof for hackathon participation entries in Profile & Proof.");
  }

  return {
    overallPercentage: totalScore,
    academicScore,
    dsaScore,
    appliedAiScore,
    careerProofScore,
    interviewPrepScore,
    breakdown,
    recommendations,
  };
}

// ----------------------------------------------------
// Master Repository Export
// ----------------------------------------------------
export const localRepository = {
  // 1. Diagnostics & Canonical Path
  async getAppPaths(): Promise<{ dataDir: string; dbPath: string; vaultPath: string }> {
    if (isTauri()) {
      try {
        const { invoke } = await import("@tauri-apps/api/core");
        const paths = await invoke<{ data_dir: string; db_path: string; vault_path: string }>("get_app_paths");
        return {
          dataDir: paths.data_dir,
          dbPath: paths.db_path,
          vaultPath: paths.vault_path,
        };
      } catch (err) {
        console.warn("[CareerOS] Failed to invoke get_app_paths:", err);
      }
    }
    return {
      dataDir: "Browser In-Memory / LocalStorage",
      dbPath: "sqlite:careeros.db [Browser Fallback]",
      vaultPath: "vault/ [Browser Mock]",
    };
  },

  // 2. LocalStorage to SQLite Migration
  async checkAndPerformMigration(): Promise<{ migrated: boolean; message: string }> {
    if (!isTauri()) {
      return { migrated: false, message: "Running in browser dev fallback mode." };
    }

    try {
      const db = await getSqliteDb();
      if (!db) return { migrated: false, message: "SQLite database unavailable." };

      // Check if SQLite is already populated
      const profileRows = await db.select("SELECT COUNT(*) as count FROM career_profile");
      const hasSqliteData = profileRows && profileRows[0] && Number(profileRows[0].count) > 0;

      const rawLocalStorage = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      const alreadyMarked = typeof localStorage !== "undefined" ? localStorage.getItem(MIGRATION_FLAG_KEY) : null;

      if (hasSqliteData && alreadyMarked) {
        return { migrated: false, message: "SQLite already initialized and migrated." };
      }

      if (!hasSqliteData && rawLocalStorage) {
        // Safe one-time migration
        const parsed: DashboardData = JSON.parse(rawLocalStorage);
        await this.importDashboardDataToSqlite(parsed, db);
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(MIGRATION_FLAG_KEY, new Date().toISOString());
        }
        return { migrated: true, message: "Successfully migrated localStorage data to SQLite database." };
      }

      if (!hasSqliteData) {
        // Seed default initial store into SQLite
        await this.importDashboardDataToSqlite(initialStore, db);
        return { migrated: true, message: "Initialized SQLite with verified candidate profile and Career Plan Engine." };
      }

      return { migrated: false, message: "SQLite already contains active data." };
    } catch (err: any) {
      console.error("[CareerOS Migration] Migration failed:", err);
      return { migrated: false, message: `Migration error: ${err?.message || String(err)}` };
    }
  },

  async importDashboardDataToSqlite(data: DashboardData, db: any): Promise<void> {
    const p = data.profile || initialProfileData;

    // Insert or replace Profile
    await db.execute(
      `INSERT OR REPLACE INTO career_profile (
        id, full_name, email, phone, location, headline, education, summary,
        github_url, linkedin_url, skills_json, projects_json, college, branch,
        grad_year, sgpas_json, backlogs_count, directions_json, weekday_hours,
        weekend_hours, learning_style, evidence_status, updated_at
      ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, datetime('now'))`,
      [
        p.fullName,
        p.email || "",
        p.phone || null,
        p.location || null,
        p.headline || null,
        p.education || null,
        p.summary || null,
        p.githubUrl || null,
        p.linkedinUrl || null,
        p.skillsJson || "[]",
        p.projectsJson || "[]",
        p.college || "CMR Institute of Technology, Bengaluru (VTU-affiliated)",
        p.branch || "Artificial Intelligence and Data Science (A.I.D.S.)",
        p.gradYear || 2028,
        p.sgpasJson || "[]",
        p.backlogsCount || 1,
        p.directionsJson || "[]",
        p.weekdayHours || 4.0,
        p.weekendHours || 4.0,
        p.learningStyle || "Short English videos and build-first practice",
        p.evidenceStatus || "verified-by-user",
      ]
    );

    // Insert Career Tracks
    const tracks = data.tracks || initialCareerTracks;
    for (const t of tracks) {
      await db.execute(
        `INSERT OR REPLACE INTO career_tracks (id, slug, name, description, target_weekly_hours, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [t.id, t.slug, t.name, t.description || null, t.targetWeeklyHours, t.sortOrder]
      );
    }

    // Insert Validation Cycles
    const cycles = data.cycles || initialValidationCycles;
    for (const c of cycles) {
      await db.execute(
        `INSERT OR REPLACE INTO validation_cycles (
          id, track_id, category, title, stage, learn_notes, test_1_score, test_1_date,
          review_notes, test_2_score, test_2_date, evidence_summary, evidence_url,
          definition_of_done_json, review_date, status, confidence_level
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
        [
          c.id,
          c.trackId || null,
          c.category,
          c.title,
          c.stage,
          c.learnNotes || null,
          c.test1Score || null,
          c.test1Date || null,
          c.reviewNotes || null,
          c.test2Score || null,
          c.test2Date || null,
          c.evidenceSummary || null,
          c.evidenceUrl || null,
          c.definitionOfDoneJson || "[]",
          c.reviewDate || null,
          c.status,
          c.confidenceLevel,
        ]
      );
    }

    // Insert Milestones
    for (const m of data.milestones || initialMilestones) {
      await db.execute(
        `INSERT OR REPLACE INTO roadmap_milestones (id, title, description, category, status, progress, target_date, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [m.id, m.title, m.description || null, m.category, m.status, m.progress, m.targetDate || null, m.sortOrder]
      );
    }

    // Insert Tasks
    for (const t of data.tasks || initialTasks) {
      await db.execute(
        `INSERT OR REPLACE INTO career_tasks (id, milestone_id, title, description, priority, status, due_date, completed_at, is_today_focus, focus_order, rescheduled_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          t.id,
          t.milestoneId || null,
          t.title,
          t.description || null,
          t.priority,
          t.status,
          t.dueDate || null,
          t.completedAt || null,
          t.isTodayFocus ? 1 : 0,
          t.focusOrder,
          t.rescheduledCount || 0,
        ]
      );
    }

    // Insert Achievements
    for (const a of data.achievements || initialAchievements) {
      await db.execute(
        `INSERT OR REPLACE INTO achievements (id, type, title, organization, achieved_at, description, impact, skills_json, credential_url, evidence_state, verified_by_user, github_repo_url, included_in_resume, included_in_ai)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          a.id,
          a.type,
          a.title,
          a.organization || null,
          a.achievedAt || null,
          a.description || null,
          a.impact || null,
          a.skillsJson || "[]",
          a.credentialUrl || null,
          a.evidenceState || "verified-by-user",
          a.verifiedByUser ? 1 : 0,
          a.githubRepoUrl || null,
          a.includedInResume !== false ? 1 : 0,
          a.includedInAi !== false ? 1 : 0,
        ]
      );
    }

    // Insert Learning Resources
    for (const r of data.resources || initialLearningResources) {
      await db.execute(
        `INSERT OR REPLACE INTO learning_resources (id, cycle_id, category, title, url, type, estimated_minutes, completed, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [r.id, r.cycleId || null, r.category, r.title, r.url, r.type, r.estimatedMinutes, r.completed ? 1 : 0, r.notes || null]
      );
    }

    // Insert Company Research Notes
    for (const c of data.companyNotes || initialCompanyResearchNotes) {
      await db.execute(
        `INSERT OR REPLACE INTO company_research_notes (id, company, target_role, source_url, date_checked, cgpa_eligibility_notes, batch_eligibility, confidence, application_status, source_verified, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          c.id,
          c.company,
          c.targetRole,
          c.sourceUrl || null,
          c.dateChecked,
          c.cgpaEligibilityNotes || null,
          c.batchEligibility || null,
          c.confidence,
          c.applicationStatus,
          c.sourceVerified ? 1 : 0,
          c.notes || null,
        ]
      );
    }
  },

  // 3. Full Dashboard Data Fetch
  async getDashboardData(): Promise<DashboardData> {
    if (!isTauri()) {
      return loadBrowserStore();
    }

    try {
      const db = await getSqliteDb();
      if (!db) return loadBrowserStore();

      // Ensure migrations/seed happened
      await this.checkAndPerformMigration();

      // Fetch Profile
      const profileRows: any[] = await db.select("SELECT * FROM career_profile WHERE id = 1 LIMIT 1");
      let profile: CareerProfile = initialProfileData;
      if (profileRows && profileRows.length > 0) {
        const row = profileRows[0];
        profile = {
          id: row.id,
          fullName: row.full_name,
          email: row.email,
          phone: row.phone,
          location: row.location,
          headline: row.headline,
          education: row.education,
          summary: row.summary,
          githubUrl: row.github_url,
          linkedinUrl: row.linkedin_url,
          skillsJson: row.skills_json,
          projectsJson: row.projects_json,
          college: row.college,
          branch: row.branch,
          gradYear: row.grad_year,
          sgpasJson: row.sgpas_json,
          backlogsCount: row.backlogs_count,
          directionsJson: row.directions_json,
          weekdayHours: row.weekday_hours,
          weekendHours: row.weekend_hours,
          learningStyle: row.learning_style,
          evidenceStatus: row.evidence_status,
          verifiedItemsJson: row.verified_items_json,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        };
      }

      // Fetch Milestones
      const milestoneRows: any[] = await db.select("SELECT * FROM roadmap_milestones ORDER BY sort_order ASC, id ASC");
      const milestones: RoadmapMilestone[] = milestoneRows.map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        category: r.category,
        status: r.status,
        progress: r.progress,
        targetDate: r.target_date,
        sortOrder: r.sort_order,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Tasks
      const taskRows: any[] = await db.select("SELECT * FROM career_tasks ORDER BY focus_order ASC, id DESC");
      const tasks: CareerTask[] = taskRows.map((r) => ({
        id: r.id,
        milestoneId: r.milestone_id,
        title: r.title,
        description: r.description,
        priority: r.priority,
        status: r.status,
        dueDate: r.due_date,
        completedAt: r.completed_at,
        isTodayFocus: Boolean(r.is_today_focus),
        focusOrder: r.focus_order,
        rescheduledCount: r.rescheduled_count,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Applications
      const appRows: any[] = await db.select("SELECT * FROM job_applications ORDER BY id DESC");
      const applications: JobApplication[] = appRows.map((r) => ({
        id: r.id,
        company: r.company,
        role: r.role,
        location: r.location,
        status: r.status,
        deadline: r.deadline,
        notes: r.notes,
        websiteUrl: r.website_url,
        contactName: r.contact_name,
        contactEmail: r.contact_email,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Achievements
      const achRows: any[] = await db.select("SELECT * FROM achievements ORDER BY id ASC");
      const achievements: Achievement[] = achRows.map((r) => ({
        id: r.id,
        type: r.type,
        title: r.title,
        organization: r.organization,
        achievedAt: r.achieved_at,
        description: r.description,
        impact: r.impact,
        skillsJson: r.skills_json,
        credentialUrl: r.credential_url,
        evidenceState: r.evidence_state || "verified-by-user",
        verifiedByUser: Boolean(r.verified_by_user),
        githubRepoUrl: r.github_repo_url,
        includedInResume: r.included_in_resume !== 0,
        includedInAi: r.included_in_ai !== 0,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Assets
      const assetRows: any[] = await db.select("SELECT * FROM career_assets ORDER BY id DESC");
      const assets: CareerAsset[] = assetRows.map((r) => ({
        id: r.id,
        achievementId: r.achievement_id,
        fileName: r.file_name,
        contentType: r.content_type,
        sizeBytes: r.size_bytes,
        relativeVaultPath: r.relative_vault_path,
        createdAt: r.created_at,
      }));

      // Fetch Drafts
      const draftRows: any[] = await db.select("SELECT * FROM ai_drafts ORDER BY id DESC");
      const drafts: AiDraft[] = draftRows.map((r) => ({
        id: r.id,
        applicationId: r.application_id,
        achievementId: r.achievement_id,
        kind: r.kind,
        company: r.company,
        role: r.role,
        subject: r.subject,
        content: r.content,
        status: r.status,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Resume Versions
      const resumeRows: any[] = await db.select("SELECT * FROM resume_versions ORDER BY id DESC");
      const resumeVersions: ResumeVersion[] = resumeRows.map((r) => ({
        id: r.id,
        title: r.title,
        targetCompany: r.target_company,
        targetRole: r.target_role,
        summary: r.summary,
        contentJson: r.content_json,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Settings
      const settingRows: any[] = await db.select("SELECT * FROM app_settings");
      const settingsMap: Record<string, string> = {};
      settingRows.forEach((r) => {
        settingsMap[r.key] = r.value;
      });

      const paths = await this.getAppPaths();
      const settings: AppSettings = {
        aiProvider: (settingsMap.aiProvider as any) || "disabled",
        ollamaModel: settingsMap.ollamaModel || "llama3.2",
        theme: (settingsMap.theme as any) || "light",
        weeklyHours: Number(settingsMap.weeklyHours) || 18,
        officialCgpa: settingsMap.officialCgpa || "",
        onboardingCompleted: settingsMap.onboardingCompleted !== "false",
        personalizeCompleted: settingsMap.personalizeCompleted !== "false",
        learningPreference: settingsMap.learningPreference || "Short English video tutorials and build-first learning",
        targetRoles: settingsMap.targetRoles ? JSON.parse(settingsMap.targetRoles) : initialSettings.targetRoles,
        canonicalDbPath: paths.dbPath,
        storageMode: "sqlite",
      };

      // Fetch Career Tracks
      const trackRows: any[] = await db.select("SELECT * FROM career_tracks ORDER BY sort_order ASC, id ASC");
      const tracks: CareerTrack[] = trackRows.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        description: r.description,
        targetWeeklyHours: r.target_weekly_hours,
        sortOrder: r.sort_order,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Validation Cycles
      const cycleRows: any[] = await db.select("SELECT * FROM validation_cycles ORDER BY id ASC");
      const cycles: ValidationCycle[] = cycleRows.map((r) => ({
        id: r.id,
        trackId: r.track_id,
        category: r.category,
        title: r.title,
        stage: r.stage,
        learnNotes: r.learn_notes,
        test1Score: r.test_1_score,
        test1Date: r.test_1_date,
        reviewNotes: r.review_notes,
        test2Score: r.test_2_score,
        test2Date: r.test_2_date,
        evidenceSummary: r.evidence_summary,
        evidenceUrl: r.evidence_url,
        definitionOfDoneJson: r.definition_of_done_json,
        reviewDate: r.review_date,
        status: r.status,
        confidenceLevel: r.confidence_level,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Learning Resources
      const resRows: any[] = await db.select("SELECT * FROM learning_resources ORDER BY id ASC");
      const resources: LearningResource[] = resRows.map((r) => ({
        id: r.id,
        cycleId: r.cycle_id,
        category: r.category,
        title: r.title,
        url: r.url,
        type: r.type,
        estimatedMinutes: r.estimated_minutes,
        completed: Boolean(r.completed),
        notes: r.notes,
        createdAt: r.created_at,
      }));

      // Fetch Company Research Notes
      const companyRows: any[] = await db.select("SELECT * FROM company_research_notes ORDER BY id DESC");
      const companyNotes: CompanyResearchNote[] = companyRows.map((r) => ({
        id: r.id,
        company: r.company,
        targetRole: r.target_role,
        sourceUrl: r.source_url,
        dateChecked: r.date_checked,
        cgpaEligibilityNotes: r.cgpa_eligibility_notes,
        batchEligibility: r.batch_eligibility,
        confidence: r.confidence,
        applicationStatus: r.application_status,
        sourceVerified: Boolean(r.source_verified),
        notes: r.notes,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Weekly Outcomes
      const weeklyRows: any[] = await db.select("SELECT * FROM weekly_outcomes ORDER BY id DESC");
      const weeklyOutcomes: WeeklyOutcome[] = weeklyRows.map((r) => ({
        id: r.id,
        weekStart: r.week_start,
        outcome1: r.outcome_1,
        outcome2: r.outcome_2,
        outcome3: r.outcome_3,
        reviewedAt: r.reviewed_at,
        createdAt: r.created_at,
      }));

      // Fetch Weekly Reviews
      const reviewRows: any[] = await db.select("SELECT * FROM weekly_reviews ORDER BY id DESC");
      const weeklyReviews: WeeklyReview[] = reviewRows.map((r) => ({
        id: r.id,
        weekStart: r.week_start,
        weekEnd: r.week_end,
        isExamWeek: Boolean(r.is_exam_week),
        isBacklogFocusWeek: Boolean(r.is_backlog_focus_week),
        track1Id: r.track_1_id,
        track1Outcome: r.track_1_outcome,
        track2Id: r.track_2_id,
        track2Outcome: r.track_2_outcome,
        track3Id: r.track_3_id,
        track3Outcome: r.track_3_outcome,
        hoursPlanned: r.hours_planned,
        hoursLogged: r.hours_logged,
        adjustmentNotes: r.adjustment_notes,
        reflection: r.reflection,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }));

      // Fetch Focus Sessions
      const focusRows: any[] = await db.select("SELECT * FROM focus_sessions ORDER BY id DESC LIMIT 50");
      const focusSessions: FocusSession[] = focusRows.map((r) => ({
        id: r.id,
        taskId: r.task_id,
        durationSeconds: r.duration_seconds,
        completed: Boolean(r.completed),
        notes: r.notes,
        createdAt: r.created_at,
      }));

      return {
        profile,
        milestones,
        tasks,
        applications,
        achievements,
        assets,
        drafts,
        resumeVersions,
        settings,
        weeklyOutcomes,
        focusSessions,
        tracks: tracks.length ? tracks : initialCareerTracks,
        cycles: cycles.length ? cycles : initialValidationCycles,
        resources: resources.length ? resources : initialLearningResources,
        companyNotes: companyNotes.length ? companyNotes : initialCompanyResearchNotes,
        weeklyReviews: weeklyReviews.length ? weeklyReviews : initialWeeklyReviews,
      };
    } catch (err) {
      console.error("[CareerOS SQLite] Query error, falling back to memory store:", err);
      return loadBrowserStore();
    }
  },

  // 4. Profile Operations
  async saveProfile(profileData: Partial<CareerProfile>): Promise<CareerProfile> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      const updated = { ...(store.profile || initialProfileData), ...profileData, updatedAt: new Date().toISOString() };
      store.profile = updated;
      saveBrowserStore(store);
      return updated;
    }

    const db = await getSqliteDb();
    const current = (await this.getDashboardData()).profile || initialProfileData;
    const updated: CareerProfile = { ...current, ...profileData, updatedAt: new Date().toISOString() };

    await db.execute(
      `INSERT OR REPLACE INTO career_profile (
        id, full_name, email, phone, location, headline, education, summary,
        github_url, linkedin_url, skills_json, projects_json, college, branch,
        grad_year, sgpas_json, backlogs_count, directions_json, weekday_hours,
        weekend_hours, learning_style, evidence_status, verified_items_json, updated_at
      ) VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, datetime('now'))`,
      [
        updated.fullName,
        updated.email || "",
        updated.phone || null,
        updated.location || null,
        updated.headline || null,
        updated.education || null,
        updated.summary || null,
        updated.githubUrl || null,
        updated.linkedinUrl || null,
        updated.skillsJson || "[]",
        updated.projectsJson || "[]",
        updated.college || "CMR Institute of Technology, Bengaluru (VTU-affiliated)",
        updated.branch || "Artificial Intelligence and Data Science (A.I.D.S.)",
        updated.gradYear || 2028,
        updated.sgpasJson || "[]",
        updated.backlogsCount ?? 1,
        updated.directionsJson || "[]",
        updated.weekdayHours || 4.0,
        updated.weekendHours || 4.0,
        updated.learningStyle || "Short English videos and build-first practice",
        updated.evidenceStatus || "verified-by-user",
        updated.verifiedItemsJson || null,
      ]
    );

    return updated;
  },

  // 5. Tasks Operations (With Calm Focus Rules)
  async getTasks(): Promise<CareerTask[]> {
    return (await this.getDashboardData()).tasks;
  },

  async createTask(task: Omit<CareerTask, "id">): Promise<CareerTask> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      const id = Date.now();
      const newTask: CareerTask = {
        ...task,
        id,
        isTodayFocus: task.isTodayFocus ?? false,
        focusOrder: task.focusOrder ?? 0,
        rescheduledCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.tasks.push(newTask);
      saveBrowserStore(store);
      return newTask;
    }

    const db = await getSqliteDb();
    const id = Date.now();
    await db.execute(
      `INSERT INTO career_tasks (id, milestone_id, title, description, priority, status, due_date, is_today_focus, focus_order, rescheduled_count)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 0)`,
      [
        id,
        task.milestoneId || null,
        task.title,
        task.description || null,
        task.priority || "medium",
        task.status || "todo",
        task.dueDate || null,
        task.isTodayFocus ? 1 : 0,
        task.focusOrder || 0,
      ]
    );

    return {
      ...task,
      id,
      rescheduledCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  },

  async updateTask(id: number, values: Partial<CareerTask>): Promise<CareerTask> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      const idx = store.tasks.findIndex((t) => t.id === id);
      if (idx === -1) throw new Error("Task not found");
      const existing = store.tasks[idx];
      let completedAt = existing.completedAt;
      if (values.status === "complete") completedAt = new Date().toISOString();
      else if (values.status === "todo" || values.status === "in_progress") completedAt = null;

      const updated: CareerTask = { ...existing, ...values, completedAt, updatedAt: new Date().toISOString() };
      store.tasks[idx] = updated;
      saveBrowserStore(store);
      return updated;
    }

    const db = await getSqliteDb();
    const tasks = (await this.getDashboardData()).tasks;
    const existing = tasks.find((t) => t.id === id);
    if (!existing) throw new Error("Task not found");

    let completedAt = existing.completedAt;
    if (values.status === "complete") completedAt = new Date().toISOString();
    else if (values.status === "todo" || values.status === "in_progress") completedAt = null;

    const updated: CareerTask = { ...existing, ...values, completedAt, updatedAt: new Date().toISOString() };

    await db.execute(
      `UPDATE career_tasks SET
        milestone_id = $1, title = $2, description = $3, priority = $4, status = $5,
        due_date = $6, completed_at = $7, is_today_focus = $8, focus_order = $9,
        rescheduled_count = $10, updated_at = datetime('now')
       WHERE id = $11`,
      [
        updated.milestoneId || null,
        updated.title,
        updated.description || null,
        updated.priority,
        updated.status,
        updated.dueDate || null,
        updated.completedAt || null,
        updated.isTodayFocus ? 1 : 0,
        updated.focusOrder,
        updated.rescheduledCount || 0,
        id,
      ]
    );

    return updated;
  },

  async deleteTask(id: number): Promise<void> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.tasks = store.tasks.filter((t) => t.id !== id);
      saveBrowserStore(store);
      return;
    }
    const db = await getSqliteDb();
    await db.execute("DELETE FROM career_tasks WHERE id = $1", [id]);
  },

  async toggleTodayFocus(id: number): Promise<CareerTask> {
    const tasks = await this.getTasks();
    const current = tasks.find((t) => t.id === id);
    if (!current) throw new Error("Task not found");

    const currentTodayCount = tasks.filter((t) => t.isTodayFocus && t.id !== id).length;
    if (!current.isTodayFocus && currentTodayCount >= 3) {
      throw new Error("Maximum 3 tasks can be in Today's focus to protect clarity.");
    }

    return this.updateTask(id, {
      isTodayFocus: !current.isTodayFocus,
      focusOrder: !current.isTodayFocus ? currentTodayCount + 1 : 0,
    });
  },

  async rescheduleTask(id: number): Promise<CareerTask> {
    const tasks = await this.getTasks();
    const current = tasks.find((t) => t.id === id);
    if (!current) throw new Error("Task not found");

    // Gentle rollover: remove from today focus, push due date by 1 day, increment gentle reschedule count
    const nextDue = new Date(Date.now() + 86400000).toISOString();
    return this.updateTask(id, {
      isTodayFocus: false,
      focusOrder: 0,
      dueDate: nextDue,
      rescheduledCount: (current.rescheduledCount || 0) + 1,
    });
  },

  // 6. Validation Cycles Operations (Career Plan Engine)
  async getValidationCycles(): Promise<ValidationCycle[]> {
    return (await this.getDashboardData()).cycles || [];
  },

  async createValidationCycle(cycle: Omit<ValidationCycle, "id">): Promise<ValidationCycle> {
    const id = Date.now();
    if (!isTauri()) {
      const store = loadBrowserStore();
      const newCycle: ValidationCycle = {
        ...cycle,
        id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.cycles = store.cycles || [];
      store.cycles.push(newCycle);
      saveBrowserStore(store);
      return newCycle;
    }

    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO validation_cycles (
        id, track_id, category, title, stage, learn_notes, test_1_score, test_1_date,
        review_notes, test_2_score, test_2_date, evidence_summary, evidence_url,
        definition_of_done_json, review_date, status, confidence_level
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
      [
        id,
        cycle.trackId || null,
        cycle.category,
        cycle.title,
        cycle.stage || "learn",
        cycle.learnNotes || null,
        cycle.test1Score || null,
        cycle.test1Date || null,
        cycle.reviewNotes || null,
        cycle.test2Score || null,
        cycle.test2Date || null,
        cycle.evidenceSummary || null,
        cycle.evidenceUrl || null,
        cycle.definitionOfDoneJson || "[]",
        cycle.reviewDate || null,
        cycle.status || "in_progress",
        cycle.confidenceLevel || "medium",
      ]
    );

    return { ...cycle, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  },

  async updateValidationCycle(id: number, values: Partial<ValidationCycle>): Promise<ValidationCycle> {
    const cycles = await this.getValidationCycles();
    const existing = cycles.find((c) => c.id === id);
    if (!existing) throw new Error("Validation cycle not found");

    const updated: ValidationCycle = { ...existing, ...values, updatedAt: new Date().toISOString() };

    if (!isTauri()) {
      const store = loadBrowserStore();
      store.cycles = (store.cycles || []).map((c) => (c.id === id ? updated : c));
      saveBrowserStore(store);
      return updated;
    }

    const db = await getSqliteDb();
    await db.execute(
      `UPDATE validation_cycles SET
        track_id = $1, category = $2, title = $3, stage = $4, learn_notes = $5,
        test_1_score = $6, test_1_date = $7, review_notes = $8, test_2_score = $9,
        test_2_date = $10, evidence_summary = $11, evidence_url = $12,
        definition_of_done_json = $13, review_date = $14, status = $15,
        confidence_level = $16, updated_at = datetime('now')
       WHERE id = $17`,
      [
        updated.trackId || null,
        updated.category,
        updated.title,
        updated.stage,
        updated.learnNotes || null,
        updated.test1Score || null,
        updated.test1Date || null,
        updated.reviewNotes || null,
        updated.test2Score || null,
        updated.test2Date || null,
        updated.evidenceSummary || null,
        updated.evidenceUrl || null,
        updated.definitionOfDoneJson || "[]",
        updated.reviewDate || null,
        updated.status,
        updated.confidenceLevel,
        id,
      ]
    );

    return updated;
  },

  async deleteValidationCycle(id: number): Promise<void> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.cycles = (store.cycles || []).filter((c) => c.id !== id);
      saveBrowserStore(store);
      return;
    }
    const db = await getSqliteDb();
    await db.execute("DELETE FROM validation_cycles WHERE id = $1", [id]);
  },

  // 7. Company Research Notes Operations
  async getCompanyNotes(): Promise<CompanyResearchNote[]> {
    return (await this.getDashboardData()).companyNotes || [];
  },

  async createCompanyNote(note: Omit<CompanyResearchNote, "id">): Promise<CompanyResearchNote> {
    const id = Date.now();
    if (!isTauri()) {
      const store = loadBrowserStore();
      const newNote: CompanyResearchNote = {
        ...note,
        id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.companyNotes = store.companyNotes || [];
      store.companyNotes.unshift(newNote);
      saveBrowserStore(store);
      return newNote;
    }

    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO company_research_notes (
        id, company, target_role, source_url, date_checked, cgpa_eligibility_notes,
        batch_eligibility, confidence, application_status, source_verified, notes
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        id,
        note.company,
        note.targetRole,
        note.sourceUrl || null,
        note.dateChecked || new Date().toISOString().slice(0, 10),
        note.cgpaEligibilityNotes || null,
        note.batchEligibility || null,
        note.confidence || "medium",
        note.applicationStatus || "researching",
        note.sourceVerified ? 1 : 0,
        note.notes || null,
      ]
    );

    return { ...note, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  },

  async updateCompanyNote(id: number, values: Partial<CompanyResearchNote>): Promise<CompanyResearchNote> {
    const notes = await this.getCompanyNotes();
    const existing = notes.find((n) => n.id === id);
    if (!existing) throw new Error("Company note not found");

    const updated: CompanyResearchNote = { ...existing, ...values, updatedAt: new Date().toISOString() };

    if (!isTauri()) {
      const store = loadBrowserStore();
      store.companyNotes = (store.companyNotes || []).map((n) => (n.id === id ? updated : n));
      saveBrowserStore(store);
      return updated;
    }

    const db = await getSqliteDb();
    await db.execute(
      `UPDATE company_research_notes SET
        company = $1, target_role = $2, source_url = $3, date_checked = $4,
        cgpa_eligibility_notes = $5, batch_eligibility = $6, confidence = $7,
        application_status = $8, source_verified = $9, notes = $10, updated_at = datetime('now')
       WHERE id = $11`,
      [
        updated.company,
        updated.targetRole,
        updated.sourceUrl || null,
        updated.dateChecked,
        updated.cgpaEligibilityNotes || null,
        updated.batchEligibility || null,
        updated.confidence,
        updated.applicationStatus,
        updated.sourceVerified ? 1 : 0,
        updated.notes || null,
        id,
      ]
    );

    return updated;
  },

  async deleteCompanyNote(id: number): Promise<void> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.companyNotes = (store.companyNotes || []).filter((n) => n.id !== id);
      saveBrowserStore(store);
      return;
    }
    const db = await getSqliteDb();
    await db.execute("DELETE FROM company_research_notes WHERE id = $1", [id]);
  },

  // 8. Weekly Review Operations (With Exam/Backlog Load Throttling)
  async getWeeklyReviews(): Promise<WeeklyReview[]> {
    return (await this.getDashboardData()).weeklyReviews || [];
  },

  async saveWeeklyReview(review: Omit<WeeklyReview, "id">): Promise<WeeklyReview> {
    const id = Date.now();
    if (!isTauri()) {
      const store = loadBrowserStore();
      const newReview: WeeklyReview = {
        ...review,
        id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      store.weeklyReviews = store.weeklyReviews || [];
      store.weeklyReviews.unshift(newReview);
      saveBrowserStore(store);
      return newReview;
    }

    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO weekly_reviews (
        id, week_start, week_end, is_exam_week, is_backlog_focus_week,
        track_1_id, track_1_outcome, track_2_id, track_2_outcome, track_3_id, track_3_outcome,
        hours_planned, hours_logged, adjustment_notes, reflection
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        id,
        review.weekStart,
        review.weekEnd,
        review.isExamWeek ? 1 : 0,
        review.isBacklogFocusWeek ? 1 : 0,
        review.track1Id || null,
        review.track1Outcome || null,
        review.track2Id || null,
        review.track2Outcome || null,
        review.track3Id || null,
        review.track3Outcome || null,
        review.hoursPlanned || 0,
        review.hoursLogged || 0,
        review.adjustmentNotes || null,
        review.reflection || null,
      ]
    );

    return { ...review, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  },

  // 9. Milestones CRUD
  async getMilestones(): Promise<RoadmapMilestone[]> {
    return (await this.getDashboardData()).milestones;
  },

  async createMilestone(milestone: Omit<RoadmapMilestone, "id">): Promise<RoadmapMilestone> {
    const id = Date.now();
    if (!isTauri()) {
      const store = loadBrowserStore();
      const newMilestone = { ...milestone, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      store.milestones.push(newMilestone);
      saveBrowserStore(store);
      return newMilestone;
    }

    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO roadmap_milestones (id, title, description, category, status, progress, target_date, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, milestone.title, milestone.description || null, milestone.category, milestone.status, milestone.progress, milestone.targetDate || null, milestone.sortOrder || 0]
    );
    return { ...milestone, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  },

  async updateMilestone(id: number, values: Partial<RoadmapMilestone>): Promise<RoadmapMilestone> {
    const milestones = await this.getMilestones();
    const existing = milestones.find((m) => m.id === id);
    if (!existing) throw new Error("Milestone not found");
    const updated = { ...existing, ...values, updatedAt: new Date().toISOString() };

    if (!isTauri()) {
      const store = loadBrowserStore();
      store.milestones = store.milestones.map((m) => (m.id === id ? updated : m));
      saveBrowserStore(store);
      return updated;
    }

    const db = await getSqliteDb();
    await db.execute(
      `UPDATE roadmap_milestones SET title = $1, description = $2, category = $3, status = $4, progress = $5, target_date = $6, sort_order = $7, updated_at = datetime('now')
       WHERE id = $8`,
      [updated.title, updated.description || null, updated.category, updated.status, updated.progress, updated.targetDate || null, updated.sortOrder, id]
    );
    return updated;
  },

  async deleteMilestone(id: number): Promise<void> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.milestones = store.milestones.filter((m) => m.id !== id);
      store.tasks = store.tasks.map((t) => (t.milestoneId === id ? { ...t, milestoneId: null } : t));
      saveBrowserStore(store);
      return;
    }
    const db = await getSqliteDb();
    await db.execute("DELETE FROM roadmap_milestones WHERE id = $1", [id]);
  },

  // 10. Achievements CRUD
  async getAchievements(): Promise<Achievement[]> {
    return (await this.getDashboardData()).achievements;
  },

  async createAchievement(achievement: Omit<Achievement, "id">): Promise<Achievement> {
    const id = Date.now();
    const newAch: Achievement = {
      ...achievement,
      id,
      evidenceState: achievement.evidenceState || "verified-by-user",
      verifiedByUser: achievement.verifiedByUser ?? true,
      includedInResume: achievement.includedInResume ?? true,
      includedInAi: achievement.includedInAi ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!isTauri()) {
      const store = loadBrowserStore();
      store.achievements.push(newAch);
      saveBrowserStore(store);
      return newAch;
    }

    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO achievements (
        id, type, title, organization, achieved_at, description, impact, skills_json,
        credential_url, evidence_state, verified_by_user, github_repo_url, included_in_resume, included_in_ai
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        id,
        newAch.type,
        newAch.title,
        newAch.organization || null,
        newAch.achievedAt || null,
        newAch.description || null,
        newAch.impact || null,
        newAch.skillsJson || "[]",
        newAch.credentialUrl || null,
        newAch.evidenceState,
        newAch.verifiedByUser ? 1 : 0,
        newAch.githubRepoUrl || null,
        newAch.includedInResume ? 1 : 0,
        newAch.includedInAi ? 1 : 0,
      ]
    );
    return newAch;
  },

  async updateAchievement(id: number, values: Partial<Achievement>): Promise<Achievement> {
    const items = await this.getAchievements();
    const existing = items.find((a) => a.id === id);
    if (!existing) throw new Error("Achievement not found");
    const updated: Achievement = { ...existing, ...values, updatedAt: new Date().toISOString() };

    if (!isTauri()) {
      const store = loadBrowserStore();
      store.achievements = store.achievements.map((a) => (a.id === id ? updated : a));
      saveBrowserStore(store);
      return updated;
    }

    const db = await getSqliteDb();
    await db.execute(
      `UPDATE achievements SET
        type = $1, title = $2, organization = $3, achieved_at = $4, description = $5,
        impact = $6, skills_json = $7, credential_url = $8, evidence_state = $9,
        verified_by_user = $10, github_repo_url = $11, included_in_resume = $12,
        included_in_ai = $13, updated_at = datetime('now')
       WHERE id = $14`,
      [
        updated.type,
        updated.title,
        updated.organization || null,
        updated.achievedAt || null,
        updated.description || null,
        updated.impact || null,
        updated.skillsJson || "[]",
        updated.credentialUrl || null,
        updated.evidenceState || "verified-by-user",
        updated.verifiedByUser ? 1 : 0,
        updated.githubRepoUrl || null,
        updated.includedInResume ? 1 : 0,
        updated.includedInAi ? 1 : 0,
        id,
      ]
    );
    return updated;
  },

  async deleteAchievement(id: number): Promise<void> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.achievements = store.achievements.filter((a) => a.id !== id);
      saveBrowserStore(store);
      return;
    }
    const db = await getSqliteDb();
    await db.execute("DELETE FROM achievements WHERE id = $1", [id]);
  },

  // 11. Hardened Vault Attachments (Bytes Out of SQLite)
  async saveVaultFile(
    fileName: string,
    contentType: string,
    dataBase64: string,
    achievementId?: number | null
  ): Promise<CareerAsset> {
    // Front-end validation before IPC
    const maxBytes = 8 * 1024 * 1024;
    const estimatedBytes = Math.round((dataBase64.length * 3) / 4);
    if (estimatedBytes > maxBytes) {
      throw new Error(`File size (~${(estimatedBytes / 1024 / 1024).toFixed(1)} MB) exceeds 8 MB limit.`);
    }

    let relativeVaultPath = `vault/${Date.now()}_${fileName}`;

    if (isTauri()) {
      try {
        const { invoke } = await import("@tauri-apps/api/core");
        relativeVaultPath = await invoke<string>("save_vault_file", {
          fileName,
          contentType,
          dataBase64,
        });
      } catch (err: any) {
        throw new Error(`Vault save failed: ${err?.message || String(err)}`);
      }
    }

    const id = Date.now();
    const newAsset: CareerAsset = {
      id,
      achievementId: achievementId || null,
      fileName,
      contentType,
      sizeBytes: estimatedBytes,
      relativeVaultPath,
      createdAt: new Date().toISOString(),
    };

    if (!isTauri()) {
      const store = loadBrowserStore();
      store.assets.push(newAsset);
      saveBrowserStore(store);
      return newAsset;
    }

    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO career_assets (id, achievement_id, file_name, content_type, size_bytes, relative_vault_path)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, achievementId || null, fileName, contentType, estimatedBytes, relativeVaultPath]
    );

    return newAsset;
  },

  async readVaultFile(relativePath: string): Promise<string> {
    if (isTauri()) {
      const { invoke } = await import("@tauri-apps/api/core");
      return invoke<string>("read_vault_file", { relativePath });
    }
    return "";
  },

  async deleteAsset(id: number, relativePath?: string): Promise<void> {
    if (relativePath && isTauri()) {
      try {
        const { invoke } = await import("@tauri-apps/api/core");
        await invoke("delete_vault_file", { relativePath });
      } catch (err) {
        console.warn("[CareerOS] Could not delete disk vault file:", err);
      }
    }

    if (!isTauri()) {
      const store = loadBrowserStore();
      store.assets = store.assets.filter((a) => a.id !== id);
      saveBrowserStore(store);
      return;
    }

    const db = await getSqliteDb();
    await db.execute("DELETE FROM career_assets WHERE id = $1", [id]);
  },

  // 12. Applications, Drafts, Resumes, Settings, Focus Sessions
  async getApplications(): Promise<JobApplication[]> {
    return (await this.getDashboardData()).applications;
  },

  async createApplication(app: Omit<JobApplication, "id">): Promise<JobApplication> {
    const id = Date.now();
    const newApp: JobApplication = { ...app, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.applications.push(newApp);
      saveBrowserStore(store);
      return newApp;
    }
    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO job_applications (id, company, role, location, status, deadline, notes, website_url, contact_name, contact_email)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [id, app.company, app.role, app.location || null, app.status, app.deadline || null, app.notes || null, app.websiteUrl || null, app.contactName || null, app.contactEmail || null]
    );
    return newApp;
  },

  async updateApplication(id: number, values: Partial<JobApplication>): Promise<JobApplication> {
    const apps = await this.getApplications();
    const existing = apps.find((a) => a.id === id);
    if (!existing) throw new Error("Application not found");
    const updated = { ...existing, ...values, updatedAt: new Date().toISOString() };

    if (!isTauri()) {
      const store = loadBrowserStore();
      store.applications = store.applications.map((a) => (a.id === id ? updated : a));
      saveBrowserStore(store);
      return updated;
    }
    const db = await getSqliteDb();
    await db.execute(
      `UPDATE job_applications SET company = $1, role = $2, location = $3, status = $4, deadline = $5, notes = $6, website_url = $7, contact_name = $8, contact_email = $9, updated_at = datetime('now')
       WHERE id = $10`,
      [updated.company, updated.role, updated.location || null, updated.status, updated.deadline || null, updated.notes || null, updated.websiteUrl || null, updated.contactName || null, updated.contactEmail || null, id]
    );
    return updated;
  },

  async deleteApplication(id: number): Promise<void> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.applications = store.applications.filter((a) => a.id !== id);
      saveBrowserStore(store);
      return;
    }
    const db = await getSqliteDb();
    await db.execute("DELETE FROM job_applications WHERE id = $1", [id]);
  },

  async createDraft(draft: Omit<AiDraft, "id">): Promise<AiDraft> {
    const id = Date.now();
    const newDraft: AiDraft = { ...draft, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.drafts.unshift(newDraft);
      saveBrowserStore(store);
      return newDraft;
    }
    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO ai_drafts (id, application_id, achievement_id, kind, company, role, subject, content, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [id, draft.applicationId || null, draft.achievementId || null, draft.kind, draft.company, draft.role, draft.subject || null, draft.content, draft.status || "draft"]
    );
    return newDraft;
  },

  async updateDraft(id: number, values: Partial<AiDraft>): Promise<AiDraft> {
    const drafts = (await this.getDashboardData()).drafts;
    const existing = drafts.find((d) => d.id === id);
    if (!existing) throw new Error("Draft not found");
    const updated = { ...existing, ...values, updatedAt: new Date().toISOString() };

    if (!isTauri()) {
      const store = loadBrowserStore();
      store.drafts = store.drafts.map((d) => (d.id === id ? updated : d));
      saveBrowserStore(store);
      return updated;
    }
    const db = await getSqliteDb();
    await db.execute(
      `UPDATE ai_drafts SET company = $1, role = $2, subject = $3, content = $4, status = $5, updated_at = datetime('now')
       WHERE id = $6`,
      [updated.company, updated.role, updated.subject || null, updated.content, updated.status, id]
    );
    return updated;
  },

  async saveResumeVersion(version: Omit<ResumeVersion, "id">): Promise<ResumeVersion> {
    const id = Date.now();
    const newVer: ResumeVersion = { ...version, id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.resumeVersions.unshift(newVer);
      saveBrowserStore(store);
      return newVer;
    }
    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO resume_versions (id, title, target_company, target_role, summary, content_json)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, version.title, version.targetCompany || null, version.targetRole || null, version.summary || null, version.contentJson]
    );
    return newVer;
  },

  async logFocusSession(session: Omit<FocusSession, "id">): Promise<FocusSession> {
    const id = Date.now();
    const newSession: FocusSession = { ...session, id, createdAt: new Date().toISOString() };
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.focusSessions.unshift(newSession);
      saveBrowserStore(store);
      return newSession;
    }
    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO focus_sessions (id, task_id, duration_seconds, completed, notes)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, session.taskId || null, session.durationSeconds || 600, session.completed ? 1 : 0, session.notes || null]
    );
    return newSession;
  },

  async saveWeeklyOutcome(outcome: Omit<WeeklyOutcome, "id">): Promise<WeeklyOutcome> {
    const id = Date.now();
    const newOutcome: WeeklyOutcome = { ...outcome, id, createdAt: new Date().toISOString() };
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.weeklyOutcomes.unshift(newOutcome);
      saveBrowserStore(store);
      return newOutcome;
    }
    const db = await getSqliteDb();
    await db.execute(
      `INSERT INTO weekly_outcomes (id, week_start, outcome_1, outcome_2, outcome_3, reviewed_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, outcome.weekStart, outcome.outcome1, outcome.outcome2 || null, outcome.outcome3 || null, outcome.reviewedAt || null]
    );
    return newOutcome;
  },

  async updateSettings(values: Partial<AppSettings>): Promise<AppSettings> {
    if (!isTauri()) {
      const store = loadBrowserStore();
      store.settings = { ...store.settings, ...values };
      saveBrowserStore(store);
      return store.settings;
    }

    const db = await getSqliteDb();
    for (const [key, val] of Object.entries(values)) {
      const valStr = typeof val === "object" ? JSON.stringify(val) : String(val);
      await db.execute(
        `INSERT OR REPLACE INTO app_settings (key, value, updated_at) VALUES ($1, $2, datetime('now'))`,
        [key, valStr]
      );
    }
    return (await this.getDashboardData()).settings;
  },

  // 13. Dual Backup: Full Archive vs Data-Only
  async exportFullBackupArchive(): Promise<BackupArchive> {
    const data = await this.getDashboardData();
    let attachments: VaultAttachmentPayload[] = [];

    if (isTauri()) {
      try {
        const { invoke } = await import("@tauri-apps/api/core");
        attachments = await invoke<VaultAttachmentPayload[]>("export_vault_attachments");
      } catch (err) {
        console.warn("[CareerOS] Failed to export vault attachments:", err);
      }
    }

    return {
      version: 2,
      backupType: "full",
      careerosVersion: "1.0.0-offline-desktop",
      exportedAt: new Date().toISOString(),
      data,
      attachments,
    };
  },

  async exportDataOnlyBackupArchive(): Promise<BackupArchive> {
    const data = await this.getDashboardData();
    return {
      version: 2,
      backupType: "data_only",
      careerosVersion: "1.0.0-offline-desktop",
      exportedAt: new Date().toISOString(),
      data,
      attachments: [],
    };
  },

  async importBackupArchive(
    archive: BackupArchive,
    overwriteConfirmed = false
  ): Promise<{ success: boolean; requiresConfirmation?: boolean; message: string }> {
    if (!archive || !archive.data) {
      throw new Error("Invalid backup archive format.");
    }

    if (!overwriteConfirmed) {
      return {
        success: false,
        requiresConfirmation: true,
        message: `Archive created on ${new Date(archive.exportedAt).toLocaleDateString()} (${
          archive.backupType === "full" ? "Full Archive with Attachments" : "Data-Only Export"
        }). Restoring will replace active database records.`,
      };
    }

    if (isTauri()) {
      const db = await getSqliteDb();
      if (db) {
        // Clear existing tables and re-import
        await db.execute("DELETE FROM career_profile");
        await db.execute("DELETE FROM roadmap_milestones");
        await db.execute("DELETE FROM career_tasks");
        await db.execute("DELETE FROM job_applications");
        await db.execute("DELETE FROM achievements");
        await db.execute("DELETE FROM career_assets");
        await db.execute("DELETE FROM ai_drafts");
        await db.execute("DELETE FROM resume_versions");
        await db.execute("DELETE FROM weekly_outcomes");
        await db.execute("DELETE FROM focus_sessions");
        await db.execute("DELETE FROM career_tracks");
        await db.execute("DELETE FROM validation_cycles");
        await db.execute("DELETE FROM learning_resources");
        await db.execute("DELETE FROM company_research_notes");
        await db.execute("DELETE FROM weekly_reviews");

        await this.importDashboardDataToSqlite(archive.data, db);

        // Restore vault attachments if present
        if (archive.attachments && archive.attachments.length > 0) {
          try {
            const { invoke } = await import("@tauri-apps/api/core");
            await invoke("restore_vault_attachments", { attachments: archive.attachments });
          } catch (err) {
            console.warn("[CareerOS] Failed to restore attachments on disk:", err);
          }
        }
      }
    } else {
      saveBrowserStore(archive.data);
    }

    return {
      success: true,
      message: `Successfully restored ${archive.backupType === "full" ? "full backup with vault attachments" : "data-only backup"}.`,
    };
  },

  async resetToDefault(): Promise<DashboardData> {
    if (isTauri()) {
      const db = await getSqliteDb();
      if (db) {
        await db.execute("DELETE FROM career_profile");
        await db.execute("DELETE FROM roadmap_milestones");
        await db.execute("DELETE FROM career_tasks");
        await db.execute("DELETE FROM job_applications");
        await db.execute("DELETE FROM achievements");
        await db.execute("DELETE FROM career_assets");
        await db.execute("DELETE FROM ai_drafts");
        await db.execute("DELETE FROM resume_versions");
        await db.execute("DELETE FROM weekly_outcomes");
        await db.execute("DELETE FROM focus_sessions");
        await db.execute("DELETE FROM career_tracks");
        await db.execute("DELETE FROM validation_cycles");
        await db.execute("DELETE FROM learning_resources");
        await db.execute("DELETE FROM company_research_notes");
        await db.execute("DELETE FROM weekly_reviews");
        await this.importDashboardDataToSqlite(initialStore, db);
      }
    } else {
      saveBrowserStore(initialStore);
    }
    return initialStore;
  },
};
