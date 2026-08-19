import { and, asc, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  achievements,
  aiDrafts,
  careerAssets,
  careerProfiles,
  careerTasks,
  InsertUser,
  jobApplications,
  roadmapMilestones,
  resumeVersions,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId, lastSignedIn: user.lastSignedIn ?? new Date() };
  const updateSet: Record<string, unknown> = { lastSignedIn: values.lastSignedIn };
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  values.role = user.role ?? (user.openId === ENV.ownerOpenId ? "admin" : "user");
  updateSet.role = values.role;
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

async function requireDb() {
  const db = await getDb();
  if (!db) throw new Error("Database is unavailable");
  return db;
}

export async function getCareerProfile(userId: number) {
  const db = await requireDb();
  return (await db.select().from(careerProfiles).where(eq(careerProfiles.userId, userId)).limit(1))[0];
}

export async function saveCareerProfile(userId: number, values: Omit<typeof careerProfiles.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">) {
  const db = await requireDb();
  await db.insert(careerProfiles).values({ ...values, userId }).onDuplicateKeyUpdate({ set: { ...values, updatedAt: new Date() } });
  return getCareerProfile(userId);
}

export async function listCareerData(userId: number) {
  const db = await requireDb();
  const [profile, milestones, tasks, applications, achievementRecords, assets, drafts, resumes] = await Promise.all([
    getCareerProfile(userId),
    db.select().from(roadmapMilestones).where(eq(roadmapMilestones.userId, userId)).orderBy(asc(roadmapMilestones.sortOrder), asc(roadmapMilestones.targetDate)),
    db.select().from(careerTasks).where(eq(careerTasks.userId, userId)).orderBy(asc(careerTasks.dueDate), desc(careerTasks.createdAt)),
    db.select().from(jobApplications).where(eq(jobApplications.userId, userId)).orderBy(desc(jobApplications.updatedAt)),
    db.select().from(achievements).where(eq(achievements.userId, userId)).orderBy(desc(achievements.achievedAt)),
    db.select().from(careerAssets).where(eq(careerAssets.userId, userId)).orderBy(desc(careerAssets.createdAt)),
    db.select().from(aiDrafts).where(eq(aiDrafts.userId, userId)).orderBy(desc(aiDrafts.updatedAt)),
    db.select().from(resumeVersions).where(eq(resumeVersions.userId, userId)).orderBy(desc(resumeVersions.updatedAt)),
  ]);
  return { profile, milestones, tasks, applications, achievements: achievementRecords, assets, drafts, resumes };
}

export async function createMilestone(userId: number, values: Omit<typeof roadmapMilestones.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">) {
  const db = await requireDb();
  await db.insert(roadmapMilestones).values({ ...values, userId });
}

export async function updateMilestone(userId: number, id: number, values: Partial<Omit<typeof roadmapMilestones.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">>) {
  const db = await requireDb();
  await db.update(roadmapMilestones).set({ ...values, updatedAt: new Date() }).where(and(eq(roadmapMilestones.id, id), eq(roadmapMilestones.userId, userId)));
}

export async function createTask(userId: number, values: Omit<typeof careerTasks.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">) {
  const db = await requireDb();
  await db.insert(careerTasks).values({ ...values, userId });
}

export async function updateTask(userId: number, id: number, values: Partial<Omit<typeof careerTasks.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">>) {
  const db = await requireDb();
  await db.update(careerTasks).set({ ...values, updatedAt: new Date() }).where(and(eq(careerTasks.id, id), eq(careerTasks.userId, userId)));
}

export async function createApplication(userId: number, values: Omit<typeof jobApplications.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">) {
  const db = await requireDb();
  await db.insert(jobApplications).values({ ...values, userId });
}

export async function updateApplication(userId: number, id: number, values: Partial<Omit<typeof jobApplications.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">>) {
  const db = await requireDb();
  await db.update(jobApplications).set({ ...values, updatedAt: new Date() }).where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId)));
}

export async function createAchievement(userId: number, values: Omit<typeof achievements.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">) {
  const db = await requireDb();
  await db.insert(achievements).values({ ...values, userId });
}

export async function createAsset(userId: number, values: Omit<typeof careerAssets.$inferInsert, "id" | "userId" | "createdAt">) {
  const db = await requireDb();
  await db.insert(careerAssets).values({ ...values, userId });
}

export async function createAiDraft(userId: number, values: Omit<typeof aiDrafts.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">) {
  const db = await requireDb();
  const result = await db.insert(aiDrafts).values({ ...values, userId });
  return Number(result[0].insertId);
}

export async function updateAiDraft(userId: number, id: number, values: Partial<Pick<typeof aiDrafts.$inferInsert, "status" | "content" | "subject">>) {
  const db = await requireDb();
  await db.update(aiDrafts).set({ ...values, updatedAt: new Date() }).where(and(eq(aiDrafts.id, id), eq(aiDrafts.userId, userId)));
}

export async function createResumeVersion(userId: number, values: Omit<typeof resumeVersions.$inferInsert, "id" | "userId" | "createdAt" | "updatedAt">) {
  const db = await requireDb();
  const result = await db.insert(resumeVersions).values({ ...values, userId });
  return Number(result[0].insertId);
}

export async function getApplicationForUser(userId: number, id: number) {
  const db = await requireDb();
  return (await db.select().from(jobApplications).where(and(eq(jobApplications.id, id), eq(jobApplications.userId, userId))).limit(1))[0];
}

export async function getResumeForUser(userId: number, id: number) {
  const db = await requireDb();
  return (await db.select().from(resumeVersions).where(and(eq(resumeVersions.id, id), eq(resumeVersions.userId, userId))).limit(1))[0];
}

export async function getAchievementsForUser(userId: number) {
  const db = await requireDb();
  return db.select().from(achievements).where(eq(achievements.userId, userId)).orderBy(desc(achievements.achievedAt));
}
