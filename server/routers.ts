import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { buildCareerContext, buildEmailSubject } from "./careerUtils";
import * as db from "./db";
import { invokeLLM, listLLMModels } from "./_core/llm";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { COOKIE_NAME } from "../shared/const";
import { storagePut } from "./storage";
import { ENV } from "./_core/env";

const nullableDate = z.date().nullable().optional();
const profileInput = z.object({
  fullName: z.string().min(1).max(160),
  email: z.string().email().max(320),
  phone: z.string().max(40).nullable().optional(),
  location: z.string().max(160).nullable().optional(),
  headline: z.string().max(240).nullable().optional(),
  education: z.string().max(4000).nullable().optional(),
  summary: z.string().max(6000).nullable().optional(),
  githubUrl: z.string().url().max(500).nullable().optional(),
  linkedinUrl: z.string().url().max(500).nullable().optional(),
  skillsJson: z.string().max(20000),
  projectsJson: z.string().max(50000),
});

const applicationInput = z.object({
  company: z.string().min(1).max(160),
  role: z.string().min(1).max(160),
  location: z.string().max(160).nullable().optional(),
  status: z.enum(["applied", "test", "interview", "offer", "rejected"]),
  deadline: nullableDate,
  notes: z.string().max(12000).nullable().optional(),
  websiteUrl: z.string().url().max(500).nullable().optional(),
  contactName: z.string().max(160).nullable().optional(),
  contactEmail: z.string().email().max(320).nullable().optional(),
});

const generationKind = z.enum(["email", "cover_letter", "resume", "achievement"]);
const ownerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.openId !== ENV.ownerOpenId) {
    throw new TRPCError({ code: "FORBIDDEN", message: "CareerOS is a private workspace." });
  }
  return next();
});

async function generateContent(userId: number, company: string, role: string, kind: z.infer<typeof generationKind>, applicationId?: number, achievementId?: number) {
  const profile = await db.getCareerProfile(userId);
  if (!profile) throw new TRPCError({ code: "BAD_REQUEST", message: "Save your profile before generating a tailored draft." });
  const achievementRecords = await db.getAchievementsForUser(userId);
  const context = buildCareerContext(profile, achievementId ? achievementRecords.filter(record => record.id === achievementId) : achievementRecords, company, role);
  const { data: models } = await listLLMModels();
  const model = models.find(item => item.id === "gpt-5-mini")?.id ?? models[0]?.id;
  if (!model) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "No AI model is available right now." });
  const instructions: Record<z.infer<typeof generationKind>, string> = {
    email: "Create a concise, specific application email of 140–190 words. Include a clear subject line on the first line using `Subject:`. Do not invent experience, numbers, technologies, contacts, or job requirements. Use only the candidate context. End with a professional call to action.",
    cover_letter: "Create a tailored cover letter of 260–340 words. Use three concise paragraphs. Connect the candidate's verified projects and achievements to the selected role without inventing requirements or results. Keep it specific, concrete, and professional.",
    resume: "Return valid JSON only with `title`, `professionalSummary`, `skills` (array of strings), `projects` (array of objects with `name` and `bullets` array), and `achievements` (array of objects with `title` and `bullets` array). Each bullet must be achievement-oriented, concise, and based only on the supplied context. Do not fabricate metrics, employers, or qualifications.",
    achievement: "Create two concise, role-relevant resume bullets for the focused achievement record. Return plain text only. Use only information in the context, preserve uncertainty rather than inventing metrics, and make the contribution and outcome clear.",
  };
  const result = await invokeLLM({
    model,
    messages: [
      { role: "system", content: "You are a precise career-writing assistant. Accuracy is more important than sounding impressive. Never invent qualifications, job requirements, metrics, or outcomes. All output is a user-reviewable draft, not a final application." },
      { role: "user", content: `${instructions[kind]}\n\nCANDIDATE CONTEXT:\n${context}` },
    ],
    maxTokens: 2200,
  });
  const output = result.choices[0]?.message?.content;
  const raw = typeof output === "string" ? output.trim() : "";
  if (!raw) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The AI did not return a draft. Please try again." });
  const subject = kind === "email" ? raw.match(/^Subject:\s*(.+)$/m)?.[1]?.slice(0, 300) ?? buildEmailSubject(company, role, profile.fullName) : null;
  const content = kind === "email" ? raw.replace(/^Subject:\s*.+\n?/m, "").trim() : raw;
  const id = await db.createAiDraft(userId, { applicationId: applicationId ?? null, kind, company, role, subject, content, status: "draft" });
  return { id, subject, content };
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie(COOKIE_NAME, { ...getSessionCookieOptions(ctx.req), maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  career: router({
    dashboard: ownerProcedure.query(({ ctx }) => db.listCareerData(ctx.user.id)),
    saveProfile: ownerProcedure.input(profileInput).mutation(({ ctx, input }) => db.saveCareerProfile(ctx.user.id, {
      ...input,
      phone: input.phone ?? null,
      location: input.location ?? null,
      headline: input.headline ?? null,
      education: input.education ?? null,
      summary: input.summary ?? null,
      githubUrl: input.githubUrl ?? null,
      linkedinUrl: input.linkedinUrl ?? null,
    })),
    createMilestone: ownerProcedure.input(z.object({ title: z.string().min(1).max(240), description: z.string().max(4000).nullable().optional(), category: z.string().min(1).max(64), status: z.enum(["not_started", "in_progress", "complete"]), progress: z.number().int().min(0).max(100), targetDate: nullableDate, sortOrder: z.number().int().min(0) })).mutation(({ ctx, input }) => db.createMilestone(ctx.user.id, { ...input, description: input.description ?? null, targetDate: input.targetDate ?? null })),
    updateMilestone: ownerProcedure.input(z.object({ id: z.number().int(), values: z.object({ title: z.string().min(1).max(240).optional(), description: z.string().max(4000).nullable().optional(), category: z.string().min(1).max(64).optional(), status: z.enum(["not_started", "in_progress", "complete"]).optional(), progress: z.number().int().min(0).max(100).optional(), targetDate: nullableDate, sortOrder: z.number().int().min(0).optional() }) })).mutation(({ ctx, input }) => db.updateMilestone(ctx.user.id, input.id, input.values)),
    createTask: ownerProcedure.input(z.object({ milestoneId: z.number().int().nullable().optional(), title: z.string().min(1).max(240), description: z.string().max(4000).nullable().optional(), priority: z.enum(["low", "medium", "high"]), status: z.enum(["todo", "in_progress", "complete"]), dueDate: nullableDate })).mutation(({ ctx, input }) => db.createTask(ctx.user.id, { ...input, milestoneId: input.milestoneId ?? null, description: input.description ?? null, dueDate: input.dueDate ?? null, completedAt: input.status === "complete" ? new Date() : null })),
    updateTask: ownerProcedure.input(z.object({ id: z.number().int(), values: z.object({ milestoneId: z.number().int().nullable().optional(), title: z.string().min(1).max(240).optional(), description: z.string().max(4000).nullable().optional(), priority: z.enum(["low", "medium", "high"]).optional(), status: z.enum(["todo", "in_progress", "complete"]).optional(), dueDate: nullableDate }) })).mutation(({ ctx, input }) => db.updateTask(ctx.user.id, input.id, { ...input.values, completedAt: input.values.status === "complete" ? new Date() : input.values.status ? null : undefined })),
    createApplication: ownerProcedure.input(applicationInput).mutation(({ ctx, input }) => db.createApplication(ctx.user.id, { ...input, location: input.location ?? null, deadline: input.deadline ?? null, notes: input.notes ?? null, websiteUrl: input.websiteUrl ?? null, contactName: input.contactName ?? null, contactEmail: input.contactEmail ?? null })),
    updateApplication: ownerProcedure.input(z.object({ id: z.number().int(), values: applicationInput.partial() })).mutation(({ ctx, input }) => db.updateApplication(ctx.user.id, input.id, input.values)),
    createAchievement: ownerProcedure.input(z.object({ type: z.enum(["hackathon_win", "hackathon_participation", "certificate", "project", "leadership", "other"]), title: z.string().min(1).max(240), organization: z.string().max(240).nullable().optional(), achievedAt: nullableDate, description: z.string().max(8000).nullable().optional(), impact: z.string().max(8000).nullable().optional(), skillsJson: z.string().max(20000), credentialUrl: z.string().url().max(500).nullable().optional() })).mutation(({ ctx, input }) => db.createAchievement(ctx.user.id, { ...input, organization: input.organization ?? null, achievedAt: input.achievedAt ?? null, description: input.description ?? null, impact: input.impact ?? null, credentialUrl: input.credentialUrl ?? null })),
    uploadAsset: ownerProcedure.input(z.object({ fileName: z.string().min(1).max(255), contentType: z.string().min(1).max(120), dataBase64: z.string().min(1).max(11_200_000), achievementId: z.number().int().nullable().optional() })).mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.dataBase64, "base64");
      if (!buffer.length || buffer.length > 8_000_000) throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "Files must be below 8 MB." });
      const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "-");
      const { key, url } = await storagePut(`career-os/${ctx.user.id}/${Date.now()}-${safeName}`, buffer, input.contentType);
      await db.createAsset(ctx.user.id, { achievementId: input.achievementId ?? null, fileName: input.fileName, contentType: input.contentType, sizeBytes: buffer.length, storageKey: key, storageUrl: url });
      return { key, url };
    }),
    generateDraft: ownerProcedure.input(z.object({ company: z.string().min(1).max(160), role: z.string().min(1).max(160), kind: generationKind, applicationId: z.number().int().optional(), achievementId: z.number().int().optional() })).mutation(({ ctx, input }) => generateContent(ctx.user.id, input.company, input.role, input.kind, input.applicationId, input.achievementId)),
    reviewDraft: ownerProcedure.input(z.object({ id: z.number().int(), status: z.enum(["reviewed", "archived"]), content: z.string().min(1).max(20000), subject: z.string().max(300).nullable().optional() })).mutation(({ ctx, input }) => db.updateAiDraft(ctx.user.id, input.id, { status: input.status, content: input.content, subject: input.subject ?? null })),
    saveResume: ownerProcedure.input(z.object({ title: z.string().min(1).max(240), targetCompany: z.string().max(160).nullable().optional(), targetRole: z.string().max(160).nullable().optional(), summary: z.string().max(8000).nullable().optional(), contentJson: z.string().min(2).max(100000) })).mutation(({ ctx, input }) => db.createResumeVersion(ctx.user.id, { ...input, targetCompany: input.targetCompany ?? null, targetRole: input.targetRole ?? null, summary: input.summary ?? null })),
  }),
});

export type AppRouter = typeof appRouter;
