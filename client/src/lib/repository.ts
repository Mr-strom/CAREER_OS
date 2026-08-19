import {
  Achievement,
  AppSettings,
  BackupArchive,
  CareerAsset,
  CareerProfile,
  CareerTask,
  DashboardData,
  FocusSession,
  JobApplication,
  RoadmapMilestone,
  WeeklyOutcome,
  ResumeVersion,
  AiDraft,
} from "./types";

const STORAGE_KEY = "careeros_local_v1_store";

export const initialProfileData: CareerProfile = {
  fullName: "Rishik P Kumar",
  email: "rishik.kumar@example.com",
  phone: "+91 98765 43210",
  location: "Bengaluru, Karnataka, India",
  headline: "B.E. AI & Data Science (CMRIT/VTU) · Backend & AI Applications Builder",
  education:
    "B.E. in Artificial Intelligence & Data Science, CMR Institute of Technology, Bengaluru (VTU affiliated) · Expected Graduation: 2028\nSemester SGPAs: Sem 1: 7.35 | Sem 2: 7.90 | Sem 3: 7.10 | Sem 4: 7.50 · Active focus on clearing 1 ongoing backlog",
  summary:
    "Third-year engineering student with a build-first approach and a preference for short, practical learning. Experienced with Python, TypeScript, SQL, React, Streamlit, and developing real-world AI applications. Hackathon winner passionate about scalable backend architectures, practical ML tooling, and parallel startup ventures.",
  githubUrl: "https://github.com/Mr-strom",
  linkedinUrl: "https://linkedin.com/in/rishik-p-kumar",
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

export const initialMilestones: RoadmapMilestone[] = [
  {
    id: 1,
    title: "Core DSA & Backend Interview Readiness",
    description: "Master sliding window, two pointers, trees, graphs, and system design fundamentals.",
    category: "Placement",
    status: "in_progress",
    progress: 45,
    targetDate: new Date(Date.now() + 60 * 86400000).toISOString(),
    sortOrder: 1,
  },
  {
    id: 2,
    title: "Clear Academic Backlog & Maintain 8.0+ Target SGPA",
    description: "Review core subject syllabus, solve previous VTU question papers, and ensure strong internal marks.",
    category: "Academics",
    status: "in_progress",
    progress: 60,
    targetDate: new Date(Date.now() + 45 * 86400000).toISOString(),
    sortOrder: 2,
  },
  {
    id: 3,
    title: "Deploy 2 Flagship Full-Stack & AI Systems",
    description: "Build robust, documented portfolio projects demonstrating backend design and local AI workflows.",
    category: "Projects",
    status: "in_progress",
    progress: 30,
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
    title: "Complete module 3 notes for backlog subject",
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
    title: "Benchmark local Ollama prompt templates",
    description: "Test JSON schema generation and latency on local 127.0.0.1 Ollama instance.",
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
  },
  {
    id: 2,
    type: "hackathon_participation",
    title: "ET Hackathon Finalist",
    organization: "The Economic Times",
    achievedAt: "2024-09-20T00:00:00.000Z",
    description: "Developed an AI-assisted financial document summary and portfolio metric comparison tool for retail investors.",
    impact: "Shortlisted into the top 15 finalist teams; praised for clean UI and rapid response speed.",
    skillsJson: JSON.stringify(["Python", "FastAPI", "NLP", "Financial Data"]),
  },
  {
    id: 3,
    type: "hackathon_participation",
    title: "Karnataka Datathon Participant",
    organization: "Govt of Karnataka",
    achievedAt: "2024-06-10T00:00:00.000Z",
    description: "Analyzed state traffic and public transit open datasets to propose dynamic route optimization algorithms.",
    impact: "Successfully delivered predictive congestion models using open government transit data.",
    skillsJson: JSON.stringify(["SQL", "Python", "Data Modeling"]),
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
  },
];

export const initialApplications: JobApplication[] = [
  {
    id: 1,
    company: "Amadeus",
    role: "Software Engineering Intern",
    location: "Bengaluru, India",
    status: "applied",
    deadline: new Date(Date.now() + 14 * 86400000).toISOString(),
    notes: "Applied via campus placement portal. Focus areas: Java/C++/Python, SQL, DSA.",
    contactEmail: "campus@amadeus.com",
  },
  {
    id: 2,
    company: "Target",
    role: "Backend Engineering Intern",
    location: "Bengaluru, India",
    status: "test",
    deadline: new Date(Date.now() + 5 * 86400000).toISOString(),
    notes: "Online assessment scheduled. Focus on algorithms and SQL queries.",
  },
];

export const initialSettings: AppSettings = {
  aiProvider: "disabled",
  ollamaModel: "llama3.2",
  theme: "light",
  weeklyHours: 15,
  officialCgpa: "7.46",
  onboardingCompleted: false,
  personalizeCompleted: false,
  learningPreference: "Short English video tutorials and build-first learning",
  targetRoles: ["Software Engineer", "Backend Developer", "Full-Stack Engineer", "AI Application Developer", "Startup Founder"],
};

export const initialWeeklyOutcomes: WeeklyOutcome[] = [
  {
    id: 1,
    weekStart: new Date().toISOString().slice(0, 10),
    outcome1: "Solve 15 LeetCode sliding-window and hashmap problems",
    outcome2: "Finish 2 chapters of backlog subject theory with handwritten notes",
    outcome3: "Setup and test CareerOS offline local Ollama pipeline",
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
};

// Memory & Persistent Store Helper
function loadStore(): DashboardData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initialStore));
      return initialStore;
    }
    const parsed = JSON.parse(raw);
    return {
      ...initialStore,
      ...parsed,
      settings: { ...initialSettings, ...(parsed.settings || {}) },
    };
  } catch (err) {
    console.error("Failed to load local store, returning initial:", err);
    return initialStore;
  }
}

function saveStore(data: DashboardData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error("Failed to save local store:", err);
  }
}

// Local Repository Implementation
export const localRepository = {
  async getDashboardData(): Promise<DashboardData> {
    return loadStore();
  },

  async saveProfile(profile: Partial<CareerProfile>): Promise<CareerProfile> {
    const store = loadStore();
    const updated: CareerProfile = {
      ...(store.profile || initialProfileData),
      ...profile,
      updatedAt: new Date().toISOString(),
    };
    store.profile = updated;
    saveStore(store);
    return updated;
  },

  async getMilestones(): Promise<RoadmapMilestone[]> {
    return loadStore().milestones;
  },

  async createMilestone(milestone: Omit<RoadmapMilestone, "id">): Promise<RoadmapMilestone> {
    const store = loadStore();
    const id = Date.now();
    const newMilestone: RoadmapMilestone = {
      ...milestone,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.milestones.push(newMilestone);
    saveStore(store);
    return newMilestone;
  },

  async updateMilestone(id: number, values: Partial<RoadmapMilestone>): Promise<RoadmapMilestone> {
    const store = loadStore();
    const idx = store.milestones.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error("Milestone not found");
    const updated = {
      ...store.milestones[idx],
      ...values,
      updatedAt: new Date().toISOString(),
    };
    store.milestones[idx] = updated;
    saveStore(store);
    return updated;
  },

  async deleteMilestone(id: number): Promise<void> {
    const store = loadStore();
    store.milestones = store.milestones.filter((m) => m.id !== id);
    // Unlink tasks
    store.tasks = store.tasks.map((t) => (t.milestoneId === id ? { ...t, milestoneId: null } : t));
    saveStore(store);
  },

  async getTasks(): Promise<CareerTask[]> {
    return loadStore().tasks;
  },

  async createTask(task: Omit<CareerTask, "id">): Promise<CareerTask> {
    const store = loadStore();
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
    saveStore(store);
    return newTask;
  },

  async updateTask(id: number, values: Partial<CareerTask>): Promise<CareerTask> {
    const store = loadStore();
    const idx = store.tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("Task not found");
    const existing = store.tasks[idx];
    let completedAt = existing.completedAt;
    if (values.status === "complete") {
      completedAt = new Date().toISOString();
    } else if (values.status === "todo" || values.status === "in_progress") {
      completedAt = null;
    }

    const updated: CareerTask = {
      ...existing,
      ...values,
      completedAt,
      updatedAt: new Date().toISOString(),
    };
    store.tasks[idx] = updated;
    saveStore(store);
    return updated;
  },

  async deleteTask(id: number): Promise<void> {
    const store = loadStore();
    store.tasks = store.tasks.filter((t) => t.id !== id);
    saveStore(store);
  },

  async toggleTodayFocus(id: number): Promise<CareerTask> {
    const store = loadStore();
    const idx = store.tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("Task not found");
    const current = store.tasks[idx];
    const currentTodayCount = store.tasks.filter((t) => t.isTodayFocus && t.id !== id).length;
    if (!current.isTodayFocus && currentTodayCount >= 3) {
      throw new Error("Maximum 3 tasks can be in Today's focus to protect clarity.");
    }
    const updated: CareerTask = {
      ...current,
      isTodayFocus: !current.isTodayFocus,
      focusOrder: !current.isTodayFocus ? currentTodayCount + 1 : 0,
      updatedAt: new Date().toISOString(),
    };
    store.tasks[idx] = updated;
    saveStore(store);
    return updated;
  },

  async rescheduleTask(id: number): Promise<CareerTask> {
    const store = loadStore();
    const idx = store.tasks.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error("Task not found");
    const current = store.tasks[idx];
    // Gentle "Not Today" move: remove from today focus, push dueDate forward by 1 day, increment count
    const nextDue = new Date(Date.now() + 86400000).toISOString();
    const updated: CareerTask = {
      ...current,
      isTodayFocus: false,
      focusOrder: 0,
      dueDate: nextDue,
      rescheduledCount: (current.rescheduledCount || 0) + 1,
      updatedAt: new Date().toISOString(),
    };
    store.tasks[idx] = updated;
    saveStore(store);
    return updated;
  },

  async getApplications(): Promise<JobApplication[]> {
    return loadStore().applications;
  },

  async createApplication(app: Omit<JobApplication, "id">): Promise<JobApplication> {
    const store = loadStore();
    const id = Date.now();
    const newApp: JobApplication = {
      ...app,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.applications.push(newApp);
    saveStore(store);
    return newApp;
  },

  async updateApplication(id: number, values: Partial<JobApplication>): Promise<JobApplication> {
    const store = loadStore();
    const idx = store.applications.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error("Application not found");
    const updated: JobApplication = {
      ...store.applications[idx],
      ...values,
      updatedAt: new Date().toISOString(),
    };
    store.applications[idx] = updated;
    saveStore(store);
    return updated;
  },

  async deleteApplication(id: number): Promise<void> {
    const store = loadStore();
    store.applications = store.applications.filter((a) => a.id !== id);
    saveStore(store);
  },

  async getAchievements(): Promise<Achievement[]> {
    return loadStore().achievements;
  },

  async createAchievement(achievement: Omit<Achievement, "id">): Promise<Achievement> {
    const store = loadStore();
    const id = Date.now();
    const newAchievement: Achievement = {
      ...achievement,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.achievements.push(newAchievement);
    saveStore(store);
    return newAchievement;
  },

  async updateAchievement(id: number, values: Partial<Achievement>): Promise<Achievement> {
    const store = loadStore();
    const idx = store.achievements.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error("Achievement not found");
    const updated: Achievement = {
      ...store.achievements[idx],
      ...values,
      updatedAt: new Date().toISOString(),
    };
    store.achievements[idx] = updated;
    saveStore(store);
    return updated;
  },

  async deleteAchievement(id: number): Promise<void> {
    const store = loadStore();
    store.achievements = store.achievements.filter((a) => a.id !== id);
    saveStore(store);
  },

  async getAssets(): Promise<CareerAsset[]> {
    return loadStore().assets;
  },

  async saveAsset(asset: Omit<CareerAsset, "id">): Promise<CareerAsset> {
    const store = loadStore();
    const id = Date.now();
    const newAsset: CareerAsset = {
      ...asset,
      id,
      createdAt: new Date().toISOString(),
    };
    store.assets.push(newAsset);
    saveStore(store);
    return newAsset;
  },

  async deleteAsset(id: number): Promise<void> {
    const store = loadStore();
    store.assets = store.assets.filter((a) => a.id !== id);
    saveStore(store);
  },

  async getDrafts(): Promise<AiDraft[]> {
    return loadStore().drafts;
  },

  async createDraft(draft: Omit<AiDraft, "id">): Promise<AiDraft> {
    const store = loadStore();
    const id = Date.now();
    const newDraft: AiDraft = {
      ...draft,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.drafts.push(newDraft);
    saveStore(store);
    return newDraft;
  },

  async updateDraft(id: number, values: Partial<AiDraft>): Promise<AiDraft> {
    const store = loadStore();
    const idx = store.drafts.findIndex((d) => d.id === id);
    if (idx === -1) throw new Error("Draft not found");
    const updated: AiDraft = {
      ...store.drafts[idx],
      ...values,
      updatedAt: new Date().toISOString(),
    };
    store.drafts[idx] = updated;
    saveStore(store);
    return updated;
  },

  async getResumeVersions(): Promise<ResumeVersion[]> {
    return loadStore().resumeVersions;
  },

  async saveResumeVersion(version: Omit<ResumeVersion, "id">): Promise<ResumeVersion> {
    const store = loadStore();
    const id = Date.now();
    const newVersion: ResumeVersion = {
      ...version,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.resumeVersions.push(newVersion);
    saveStore(store);
    return newVersion;
  },

  async getSettings(): Promise<AppSettings> {
    return loadStore().settings;
  },

  async updateSettings(values: Partial<AppSettings>): Promise<AppSettings> {
    const store = loadStore();
    const updated: AppSettings = {
      ...store.settings,
      ...values,
    };
    store.settings = updated;
    saveStore(store);
    return updated;
  },

  async logFocusSession(session: Omit<FocusSession, "id">): Promise<FocusSession> {
    const store = loadStore();
    const id = Date.now();
    const newSession: FocusSession = {
      ...session,
      id,
      createdAt: new Date().toISOString(),
    };
    store.focusSessions = store.focusSessions || [];
    store.focusSessions.push(newSession);
    saveStore(store);
    return newSession;
  },

  async getWeeklyOutcomes(): Promise<WeeklyOutcome[]> {
    return loadStore().weeklyOutcomes || [];
  },

  async saveWeeklyOutcome(outcome: Omit<WeeklyOutcome, "id">): Promise<WeeklyOutcome> {
    const store = loadStore();
    store.weeklyOutcomes = store.weeklyOutcomes || [];
    const id = Date.now();
    const newOutcome: WeeklyOutcome = {
      ...outcome,
      id,
      createdAt: new Date().toISOString(),
    };
    store.weeklyOutcomes.unshift(newOutcome);
    saveStore(store);
    return newOutcome;
  },

  async exportBackupArchive(): Promise<BackupArchive> {
    const data = loadStore();
    return {
      version: 1,
      careerosVersion: "1.0.0-offline",
      exportedAt: new Date().toISOString(),
      data,
    };
  },

  async importBackupArchive(archive: BackupArchive): Promise<DashboardData> {
    if (!archive || !archive.data) {
      throw new Error("Invalid backup archive format.");
    }
    const sanitized: DashboardData = {
      profile: archive.data.profile || initialProfileData,
      milestones: Array.isArray(archive.data.milestones) ? archive.data.milestones : [],
      tasks: Array.isArray(archive.data.tasks) ? archive.data.tasks : [],
      applications: Array.isArray(archive.data.applications) ? archive.data.applications : [],
      achievements: Array.isArray(archive.data.achievements) ? archive.data.achievements : [],
      assets: Array.isArray(archive.data.assets) ? archive.data.assets : [],
      drafts: Array.isArray(archive.data.drafts) ? archive.data.drafts : [],
      resumeVersions: Array.isArray(archive.data.resumeVersions) ? archive.data.resumeVersions : [],
      settings: { ...initialSettings, ...(archive.data.settings || {}) },
      weeklyOutcomes: Array.isArray(archive.data.weeklyOutcomes) ? archive.data.weeklyOutcomes : [],
      focusSessions: Array.isArray(archive.data.focusSessions) ? archive.data.focusSessions : [],
    };
    saveStore(sanitized);
    return sanitized;
  },

  async resetToDefault(): Promise<DashboardData> {
    saveStore(initialStore);
    return initialStore;
  },
};
