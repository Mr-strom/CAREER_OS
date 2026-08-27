import { ResumeContent, ResumePdfDocument } from "@/components/ResumePdf";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import OnboardingModal from "@/components/OnboardingModal";
import CareerPlan from "./CareerPlan";
import DatabaseErrorScreen from "@/components/DatabaseErrorScreen";
import {
  checkOllamaAvailability,
  generateDeterministicDraft,
  generateWithLocalOllama,
} from "@/lib/ai/provider";
import { localRepository } from "@/lib/repository";
import {
  Achievement,
  ApplicationStatus,
  CareerAsset,
  CareerTask,
  DashboardData,
  DbVerificationResult,
  DraftKind,
  EvidenceState,
  JobApplication,
  RoadmapMilestone,
} from "@/lib/types";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { addDays, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, subDays } from "date-fns";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Compass,
  Database,
  Download,
  FileDown,
  FileText,
  FolderOpen,
  Github,
  GripVertical,
  Hourglass,
  ListChecks,
  Loader2,
  Mail,
  Milestone,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Upload,
  UserRoundCheck,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import "../career-enhancements.css";

const columnMeta: Record<string, { label: string; accent: string }> = {
  applied: { label: "Applied", accent: "slate" },
  test: { label: "Test", accent: "amber" },
  interview: { label: "Interview", accent: "violet" },
  offer: { label: "Offer", accent: "emerald" },
  rejected: { label: "Rejected", accent: "rose" },
};

export default function Home() {
  const [location, setLocation] = useLocation();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<any>(null);

  const [month, setMonth] = useState(new Date());
  const [draftTarget, setDraftTarget] = useState<{
    company: string;
    role: string;
    kind: DraftKind;
    applicationId?: number;
    achievementId?: number;
  }>({ company: "", role: "", kind: "email" });
  const [selectedDraft, setSelectedDraft] = useState<any>(null);
  const [generatingDraft, setGeneratingDraft] = useState(false);

  const [resumeContent, setResumeContent] = useState<ResumeContent | null>(null);
  const [resumeMeta, setResumeMeta] = useState({ company: "", role: "" });

  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);
  const [applicationDialogOpen, setApplicationDialogOpen] = useState(false);
  const [achievementDialogOpen, setAchievementDialogOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      const storeData = await localRepository.getDashboardData();
      setData(storeData);
      setDbError(null);
      if (!storeData.settings.onboardingCompleted) {
        setOnboardingOpen(true);
      }
    } catch (err: any) {
      console.error("Failed to load dashboard data:", err);
      setDbError(err);
      toast.error("Could not load local career database.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  if (dbError) {
    return (
      <DatabaseErrorScreen
        error={dbError}
        diagnostics={dbError.diagnostics || dbError.stack}
        onRetry={refreshData}
      />
    );
  }

  if (loading || !data) return <LoadingView />;

  const activeView = location === "/" ? "today" : location.slice(1);
  const { profile, milestones, tasks, applications, achievements, assets, drafts, settings, weeklyOutcomes } = data;

  const handleGenerateDraft = async (target: typeof draftTarget) => {
    if (!profile) {
      toast.error("Save your profile before generating a draft.");
      return;
    }
    setGeneratingDraft(true);
    try {
      // Filter strictly for verified/included achievements
      const verifiedAchievements = achievements.filter(
        (a) => a.includedInAi !== false && (a.verifiedByUser || a.evidenceState === "verified-by-user")
      );

      let result;
      if (settings.aiProvider === "ollama-local") {
        result = await generateWithLocalOllama(
          {
            kind: target.kind,
            company: target.company,
            role: target.role,
            profile,
            achievements: target.achievementId
              ? verifiedAchievements.filter((a) => a.id === target.achievementId)
              : verifiedAchievements,
          },
          settings.ollamaModel || "llama3.2"
        );
      } else {
        result = generateDeterministicDraft({
          kind: target.kind,
          company: target.company,
          role: target.role,
          profile,
          achievements: target.achievementId
            ? verifiedAchievements.filter((a) => a.id === target.achievementId)
            : verifiedAchievements,
        });
      }

      const createdDraft = await localRepository.createDraft({
        applicationId: target.applicationId || null,
        achievementId: target.achievementId || null,
        kind: target.kind,
        company: target.company,
        role: target.role,
        subject: result.subject || null,
        content: result.content,
        status: "draft",
      });

      setSelectedDraft(createdDraft);

      if (target.kind === "resume") {
        try {
          const parsed = JSON.parse(result.content);
          setResumeContent(parsed);
          setResumeMeta({ company: target.company, role: target.role });
          toast.success("Tailored resume draft is ready for review");
        } catch {
          toast.error("Resume draft format was not valid JSON — you can edit it directly.");
        }
      } else {
        toast.success(
          target.kind === "achievement"
            ? "Achievement wording is ready for review"
            : "Tailored draft is ready for review"
        );
      }
      refreshData();
    } catch (err: any) {
      console.error("Draft generation error:", err);
      toast.error(err.message || "Failed to generate draft. Ensure local Ollama is active or switch mode.");
    } finally {
      setGeneratingDraft(false);
    }
  };

  return (
    <>
      {activeView === "today" && (
        <TodayView
          data={data}
          setLocation={setLocation}
          openTask={() => setTaskDialogOpen(true)}
          openOnboarding={() => setOnboardingOpen(true)}
          refresh={refreshData}
        />
      )}

      {activeView === "plan" && (
        <CareerPlan
          data={data}
          onRefresh={refreshData}
        />
      )}

      {activeView === "roadmap" && (
        <RoadmapView
          milestones={milestones}
          tasks={tasks}
          openMilestone={() => setMilestoneDialogOpen(true)}
          openTask={() => setTaskDialogOpen(true)}
          refresh={refreshData}
        />
      )}

      {activeView === "calendar" && (
        <CalendarView
          month={month}
          setMonth={setMonth}
          tasks={tasks}
          milestones={milestones}
          applications={applications}
          openTask={() => setTaskDialogOpen(true)}
        />
      )}

      {activeView === "applications" && (
        <ApplicationsView
          applications={applications}
          openApplication={() => setApplicationDialogOpen(true)}
          openDraft={(app: JobApplication, kind: DraftKind) => {
            setDraftTarget({
              company: app.company,
              role: app.role,
              kind,
              applicationId: app.id,
              achievementId: undefined,
            });
          }}
          refresh={refreshData}
        />
      )}

      {activeView === "resume" && (
        <ResumeView
          profile={profile}
          achievements={achievements}
          drafts={drafts}
          resumeContent={resumeContent}
          setResumeContent={setResumeContent}
          resumeMeta={resumeMeta}
          setResumeMeta={setResumeMeta}
          onGenerate={() => {
            if (!resumeMeta.company || !resumeMeta.role) {
              toast.error("Please enter both target company and role.");
              return;
            }
            handleGenerateDraft({
              company: resumeMeta.company,
              role: resumeMeta.role,
              kind: "resume",
            });
          }}
          generating={generatingDraft}
          refresh={refreshData}
        />
      )}

      {activeView === "profile" && (
        <ProfileView
          profile={profile}
          achievements={achievements}
          assets={assets}
          openAchievement={() => setAchievementDialogOpen(true)}
          openDraft={(achievement: Achievement) => {
            setDraftTarget({
              company: "General",
              role: "Software Engineer",
              kind: "achievement",
              achievementId: achievement.id,
            });
          }}
          openOnboarding={() => setOnboardingOpen(true)}
          refresh={refreshData}
        />
      )}

      {activeView === "reset" && (
        <WeeklyResetView
          data={data}
          refresh={refreshData}
        />
      )}

      {activeView === "settings" && (
        <SettingsView
          data={data}
          refresh={refreshData}
        />
      )}

      {/* Global Dialogs */}
      <Dialog
        open={Boolean(
          (draftTarget.company || draftTarget.kind === "achievement") &&
            draftTarget.kind !== "resume" &&
            !selectedDraft
        )}
        onOpenChange={(open) => {
          if (!open) {
            setDraftTarget({ company: "", role: "", kind: "email" });
          }
        }}
      >
        <DialogContent className="draft-dialog">
          <DialogHeader>
            <DialogTitle>
              {draftTarget.kind === "achievement" ? "Tailor Achievement Wording" : "Shape a Tailored Draft"}
            </DialogTitle>
            <DialogDescription>
              CareerOS uses your verified achievements and projects. Result remains in review mode before you use it.
            </DialogDescription>
          </DialogHeader>
          <DraftForm
            target={draftTarget}
            setTarget={setDraftTarget}
            onGenerate={() => handleGenerateDraft(draftTarget)}
            loading={generatingDraft}
            aiMode={settings.aiProvider}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(selectedDraft && selectedDraft.kind !== "resume")}
        onOpenChange={(open) => {
          if (!open) setSelectedDraft(null);
        }}
      >
        <DialogContent className="review-dialog">
          <DraftReview
            draft={selectedDraft}
            onSave={async (content: string, subject: string) => {
              await localRepository.updateDraft(selectedDraft.id, {
                content,
                subject: subject || null,
                status: "reviewed",
              });
              toast.success("Draft saved and marked as reviewed");
              setSelectedDraft(null);
              refreshData();
            }}
          />
        </DialogContent>
      </Dialog>

      <MilestoneDialog
        open={milestoneDialogOpen}
        setOpen={setMilestoneDialogOpen}
        onSubmit={async (values: any) => {
          await localRepository.createMilestone(values);
          toast.success("Milestone added to roadmap");
          setMilestoneDialogOpen(false);
          refreshData();
        }}
      />

      <TaskDialog
        open={taskDialogOpen}
        setOpen={setTaskDialogOpen}
        milestones={milestones}
        onSubmit={async (values: any) => {
          await localRepository.createTask(values);
          toast.success("Task added to your plan");
          setTaskDialogOpen(false);
          refreshData();
        }}
      />

      <ApplicationDialog
        open={applicationDialogOpen}
        setOpen={setApplicationDialogOpen}
        onSubmit={async (values: any) => {
          await localRepository.createApplication(values);
          toast.success("Application added to pipeline");
          setApplicationDialogOpen(false);
          refreshData();
        }}
      />

      <AchievementDialog
        open={achievementDialogOpen}
        setOpen={setAchievementDialogOpen}
        onSubmit={async (values: any) => {
          await localRepository.createAchievement(values);
          toast.success("Achievement recorded in proof vault");
          setAchievementDialogOpen(false);
          refreshData();
        }}
      />

      {/* Truthful First-Run Onboarding Modal */}
      <OnboardingModal
        open={onboardingOpen}
        onOpenChange={setOnboardingOpen}
        profile={profile}
        onSaved={() => refreshData()}
      />
    </>
  );
}

// 1. TODAY'S FOCUS COMMAND CENTER (DEFAULT ROUTE)
function TodayView({
  data,
  setLocation,
  openTask,
  openOnboarding,
  refresh,
}: {
  data: DashboardData;
  setLocation: (path: string) => void;
  openTask: () => void;
  openOnboarding: () => void;
  refresh: () => void;
}) {
  const { tasks, milestones, applications, settings } = data;
  const [quickTitle, setQuickTitle] = useState("");
  const [activeSessionTaskId, setActiveSessionTaskId] = useState<number | null>(null);

  const todayTasks = tasks.filter((t) => t.isTodayFocus && t.status !== "complete").slice(0, 3);
  const nextFocusedMove = todayTasks[0] || tasks.find((t) => t.status !== "complete") || null;

  const handleQuickCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    const count = todayTasks.length;
    await localRepository.createTask({
      title: quickTitle.trim(),
      priority: "medium",
      status: "todo",
      isTodayFocus: count < 3,
      focusOrder: count < 3 ? count + 1 : 0,
      dueDate: new Date().toISOString(),
      rescheduledCount: 0,
    });
    setQuickTitle("");
    toast.success(count < 3 ? "Captured and added to Today's Focus" : "Captured and added to backlog");
    refresh();
  };

  const handleCompleteTask = async (task: CareerTask) => {
    await localRepository.updateTask(task.id, {
      status: "complete",
      isTodayFocus: false,
    });
    toast.success(`Completed: ${task.title}`);
    refresh();
  };

  const handleReschedule = async (taskId: number) => {
    await localRepository.rescheduleTask(taskId);
    toast.info("Rescheduled to tomorrow. Kept momentum without punitive streak penalties.");
    refresh();
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Daily command center"
        title="Win today's focused hours."
        description="At most three active tasks. One next focused move. Gentle, guilt-free momentum."
        action={
          <div className="button-pair">
            <Button onClick={openTask} className="gold-button">
              <Plus size={16} /> Add Task
            </Button>
          </div>
        }
      />

      {/* Hero: Focused Next Move */}
      <section className="focused-move-card">
        <div className="focused-move-head">
          <span>⚡ Next Focused Move</span>
          {nextFocusedMove && (
            <Badge variant="outline" className="border-amber-400 text-amber-300 capitalize">
              {nextFocusedMove.priority} priority
            </Badge>
          )}
        </div>

        {nextFocusedMove ? (
          <>
            <h2>{nextFocusedMove.title}</h2>
            <p>
              {nextFocusedMove.description ||
                (nextFocusedMove.milestoneId
                  ? `Linked to milestone: ${milestones.find((m) => m.id === nextFocusedMove.milestoneId)?.title}`
                  : "Independent focused task for today.")}
            </p>
            <div className="focused-move-actions">
              <Button onClick={() => handleCompleteTask(nextFocusedMove)} className="gold-button">
                <Check size={16} /> Mark as Complete
              </Button>
              <Button
                onClick={() => setActiveSessionTaskId(nextFocusedMove.id)}
                variant="outline"
                className="text-white border-slate-600 hover:bg-slate-800"
              >
                <Play size={15} /> Start 10-Min Block
              </Button>
              <button
                onClick={() => handleReschedule(nextFocusedMove.id)}
                className="not-today-btn"
                title="Gentle rollover: move task to tomorrow"
              >
                <RotateCcw size={12} /> Not today
              </button>
            </div>
          </>
        ) : (
          <div className="py-4">
            <h2>All focused moves cleared for today!</h2>
            <p>You have finished your priority tasks. You can capture a quick thought or plan for tomorrow.</p>
            <Button onClick={openTask} className="gold-button">
              <Plus size={16} /> Plan another task
            </Button>
          </div>
        )}
      </section>

      {/* Main Grid: Today's 3 Tasks + 10-Min Timer Block */}
      <div className="today-grid">
        <section className="content-card">
          <CardHeading
            icon={<ListChecks size={18} />}
            title="Today's Focus (Max 3 Tasks)"
            action={
              <button onClick={() => setLocation("/roadmap")}>
                Roadmap <ArrowRight size={13} />
              </button>
            }
          />

          {todayTasks.length > 0 ? (
            <div className="task-list">
              {todayTasks.map((task) => (
                <div className="task-row" key={task.id}>
                  <button
                    className="task-check"
                    onClick={() => handleCompleteTask(task)}
                    title="Complete task"
                  >
                    <Check size={13} />
                  </button>
                  <div>
                    <b>{task.title}</b>
                    <small>
                      {task.dueDate ? `Due ${format(new Date(task.dueDate), "MMM d")}` : "Today"}
                      {task.rescheduledCount > 0 && ` · Rolled over ${task.rescheduledCount}x`}
                    </small>
                  </div>
                  <button
                    onClick={() => handleReschedule(task.id)}
                    className="not-today-btn"
                    title="Move to tomorrow"
                  >
                    Not today
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<CheckCircle2 />}
              title="Today's queue is clear"
              description="Select up to 3 high-impact tasks from your roadmap to focus on today."
              action={
                <Button variant="outline" onClick={openTask}>
                  Add task to today
                </Button>
              }
            />
          )}

          <form onSubmit={handleQuickCapture} className="quick-capture-box">
            <Plus size={16} className="text-amber-700" />
            <input
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Quick capture a task... (Press Enter)"
            />
            <Button type="submit" size="sm" variant="ghost" disabled={!quickTitle.trim()}>
              Capture
            </Button>
          </form>
        </section>

        <section className="timer-card">
          <CardHeading icon={<Hourglass size={18} />} title="10-Minute Focus Block" />
          <p className="text-xs text-slate-500 mb-2">
            Eliminate friction. Commit to 10 minutes of uninterrupted execution.
          </p>
          <TenMinuteTimer taskId={activeSessionTaskId} refresh={refresh} />
        </section>
      </div>

      <section className="signal-grid">
        <MetricCard
          icon={<Compass />}
          label="Validation Cycles"
          value={(data.cycles || []).filter((c) => c.status === "completed").length}
          detail={`${(data.cycles || []).length} total cycles active`}
          tone="blue"
        />
        <MetricCard
          icon={<Milestone />}
          label="Active Milestones"
          value={milestones.filter((m) => m.status !== "complete").length}
          detail={`${milestones.length} total on roadmap`}
          tone="gold"
        />
        <MetricCard
          icon={<Award />}
          label="Verified Proof Records"
          value={data.achievements.filter((a) => a.verifiedByUser).length}
          detail="Hackathon wins & certificates"
          tone="green"
        />
      </section>
    </div>
  );
}

function TenMinuteTimer({
  taskId,
  refresh,
}: {
  taskId: number | null;
  refresh: () => void;
}) {
  const TOTAL_SECONDS = 600;
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<any>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            localRepository.logFocusSession({
              taskId,
              durationSeconds: TOTAL_SECONDS,
              completed: true,
            });
            toast.success("10-minute focus session logged!");
            refresh();
            return TOTAL_SECONDS;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, taskId, refresh]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  return (
    <div className="w-full flex flex-col items-center">
      <div className="timer-clock">{formattedTime}</div>
      <div className="timer-controls">
        {!isRunning ? (
          <Button onClick={() => setIsRunning(true)} className="gold-button w-28">
            <Play size={15} /> Start
          </Button>
        ) : (
          <Button onClick={() => setIsRunning(false)} variant="outline" className="w-28">
            <Pause size={15} /> Pause
          </Button>
        )}
        <Button
          onClick={() => {
            setIsRunning(false);
            setTimeLeft(TOTAL_SECONDS);
          }}
          variant="ghost"
          size="sm"
        >
          <RotateCcw size={14} />
        </Button>
      </div>
    </div>
  );
}

// 2. ROADMAP VIEW
function RoadmapView({
  milestones,
  tasks,
  openMilestone,
  openTask,
  refresh,
}: {
  milestones: RoadmapMilestone[];
  tasks: CareerTask[];
  openMilestone: () => void;
  openTask: () => void;
  refresh: () => void;
}) {
  const handleProgressChange = async (id: number, progress: number) => {
    const status = progress === 100 ? "complete" : progress > 0 ? "in_progress" : "not_started";
    await localRepository.updateMilestone(id, { progress, status });
    refresh();
  };

  const handleTaskToggle = async (task: CareerTask) => {
    const nextStatus = task.status === "complete" ? "todo" : "complete";
    await localRepository.updateTask(task.id, { status: nextStatus });
    refresh();
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Execution map"
        title="Roadmap & milestones"
        description="Every milestone should produce proof. Every task should move a milestone forward."
        action={
          <div className="button-pair">
            <Button variant="outline" onClick={openTask}>
              <Plus size={16} /> Task
            </Button>
            <Button onClick={openMilestone} className="gold-button">
              <Plus size={16} /> Milestone
            </Button>
          </div>
        }
      />

      <section className="timeline-card">
        {milestones.length ? (
          <div className="timeline">
            {milestones.map((milestone, index) => (
              <article className="milestone-item" key={milestone.id}>
                <div className={`timeline-node ${milestone.status}`}>
                  {milestone.status === "complete" ? <Check size={14} /> : index + 1}
                </div>
                <div className="milestone-panel">
                  <div className="milestone-head">
                    <div>
                      <span className="category-label">{milestone.category}</span>
                      <h3>{milestone.title}</h3>
                      <p>{milestone.description || "Milestone description and definition of done."}</p>
                    </div>
                    <Badge className={`status-badge ${milestone.status}`}>
                      {milestone.status.replace("_", " ")}
                    </Badge>
                  </div>

                  <div className="milestone-controls">
                    <div>
                      <span>Progress</span>
                      <input
                        aria-label={`${milestone.title} progress`}
                        type="range"
                        min="0"
                        max="100"
                        value={milestone.progress}
                        onChange={(e) => handleProgressChange(milestone.id, Number(e.target.value))}
                      />
                      <b>{milestone.progress}%</b>
                    </div>
                    <span>
                      {milestone.targetDate
                        ? `Target: ${format(new Date(milestone.targetDate), "MMM d, yyyy")}`
                        : "No target date"}
                    </span>
                  </div>

                  {tasks
                    .filter((task) => task.milestoneId === milestone.id)
                    .map((task) => (
                      <button
                        className={`linked-task ${task.status === "complete" ? "done" : ""}`}
                        onClick={() => handleTaskToggle(task)}
                        key={task.id}
                      >
                        <span>{task.status === "complete" ? <Check size={13} /> : null}</span>
                        <b>{task.title}</b>
                        <small>{task.dueDate ? format(new Date(task.dueDate), "MMM d") : "No date"}</small>
                      </button>
                    ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Milestone />}
            title="Start with your first milestone"
            description="Create a clear career target, then attach the concrete tasks that will get you there."
            action={<Button onClick={openMilestone}>Create roadmap milestone</Button>}
          />
        )}
      </section>

      <section className="content-card unlinked-tasks">
        <CardHeading icon={<ListChecks size={17} />} title="Unlinked tasks" />
        {tasks.filter((t) => !t.milestoneId).length ? (
          <div className="task-list">
            {tasks
              .filter((t) => !t.milestoneId)
              .map((task) => (
                <div className="task-row" key={task.id}>
                  <button
                    className={`task-check ${task.status === "complete" ? "checked" : ""}`}
                    onClick={() => handleTaskToggle(task)}
                  >
                    {task.status === "complete" && <Check size={13} />}
                  </button>
                  <div>
                    <b>{task.title}</b>
                    <small>{task.description || "Independent task"}</small>
                  </div>
                  <Badge variant="outline">{task.priority}</Badge>
                </div>
              ))}
          </div>
        ) : (
          <p className="muted-copy">All your tasks are connected to active milestones.</p>
        )}
      </section>
    </div>
  );
}

// 3. CALENDAR VIEW
function CalendarView({
  month,
  setMonth,
  tasks,
  milestones,
  applications,
  openTask,
}: {
  month: Date;
  setMonth: (date: Date) => void;
  tasks: CareerTask[];
  milestones: RoadmapMilestone[];
  applications: JobApplication[];
  openTask: () => void;
}) {
  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }),
        end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
      }),
    [month]
  );

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Time, made visible"
        title="Career calendar"
        description="See due tasks, roadmap targets, and application deadlines in one calm view."
        action={
          <Button onClick={openTask} className="gold-button">
            <Plus size={16} /> Plan a task
          </Button>
        }
      />

      <section className="calendar-shell">
        <div className="calendar-toolbar">
          <div>
            <h3>{format(month, "MMMM yyyy")}</h3>
            <span>Month overview</span>
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => setMonth(subDays(startOfMonth(month), 1))}>
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => setMonth(addDays(endOfMonth(month), 1))}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="calendar-weekdays">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="month-grid">
          {days.map((day, idx) => {
            const isCurrentMonth = isSameMonth(day, month);
            const isToday = isSameDay(day, new Date());
            const dayTasks = tasks.filter((t) => t.dueDate && isSameDay(new Date(t.dueDate), day));
            const dayMilestones = milestones.filter((m) => m.targetDate && isSameDay(new Date(m.targetDate), day));

            return (
              <div
                key={idx}
                className={`day-cell ${!isCurrentMonth ? "outside" : ""} ${isToday ? "today" : ""}`}
              >
                <div className="day-number">{format(day, "d")}</div>
                {dayTasks.map((t) => (
                  <div key={t.id} className="calendar-event task" title={t.title}>
                    • {t.title}
                  </div>
                ))}
                {dayMilestones.map((m) => (
                  <div key={m.id} className="calendar-event milestone" title={m.title}>
                    ★ {m.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// 4. APPLICATIONS VIEW (KANBAN PIPELINE)
function ApplicationsView({
  applications,
  openApplication,
  openDraft,
  refresh,
}: {
  applications: JobApplication[];
  openApplication: () => void;
  openDraft: (app: JobApplication, kind: DraftKind) => void;
  refresh: () => void;
}) {
  const columns: ApplicationStatus[] = ["applied", "test", "interview", "offer", "rejected"];

  const handleStatusChange = async (id: number, status: ApplicationStatus) => {
    await localRepository.updateApplication(id, { status });
    refresh();
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Application Pipeline"
        title="Job & Internship Pipeline"
        description="Track your active campus placement drives and external internship applications."
        action={
          <Button onClick={openApplication} className="gold-button">
            <Plus size={16} /> New Application
          </Button>
        }
      />

      <div className="kanban-board">
        {columns.map((col) => {
          const colApps = applications.filter((a) => a.status === col);
          const meta = columnMeta[col];

          return (
            <div className="kanban-column" key={col}>
              <header>
                <span className={`kanban-dot ${meta.accent}`} />
                <b>{meta.label}</b>
                <small>{colApps.length}</small>
              </header>

              <div className="kanban-cards">
                {colApps.length === 0 ? (
                  <div className="kanban-empty">No records</div>
                ) : (
                  colApps.map((app) => (
                    <div className="application-card" key={app.id}>
                      <div className="application-card-top">
                        <span className="font-mono text-[10px] text-[#8892a4]">{app.location || "Remote/India"}</span>
                      </div>
                      <h3>{app.company}</h3>
                      <p>{app.role}</p>

                      <div className="pipeline-status-label">
                        <span>Stage:</span>
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.id, e.target.value as ApplicationStatus)}
                        >
                          <option value="applied">Applied</option>
                          <option value="test">Test</option>
                          <option value="interview">Interview</option>
                          <option value="offer">Offer</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>

                      <div className="application-actions">
                        <button onClick={() => openDraft(app, "email")}>
                          <Mail size={12} /> Email
                        </button>
                        <button onClick={() => openDraft(app, "cover_letter")}>
                          <FileText size={12} /> Cover Letter
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 5. RESUME VIEW
function ResumeView({
  profile,
  achievements,
  drafts,
  resumeContent,
  setResumeContent,
  resumeMeta,
  setResumeMeta,
  onGenerate,
  generating,
  refresh,
}: any) {
  let skillsList: string[] = [];
  try {
    skillsList = JSON.parse(profile?.skillsJson || "[]");
  } catch {}

  let projectsList: any[] = [];
  try {
    projectsList = JSON.parse(profile?.projectsJson || "[]");
  } catch {}

  const verifiedAchievements = achievements.filter(
    (a: Achievement) => a.includedInResume !== false && (a.verifiedByUser || a.evidenceState === "verified-by-user")
  );

  const exportContent = resumeContent || {
    title: profile?.headline || "Software Engineer",
    professionalSummary: profile?.summary || "Dedicated candidate with verified engineering builds.",
    skills: skillsList,
    projects: projectsList,
    achievements: verifiedAchievements.map((a: Achievement) => ({
      title: a.title,
      bullets: [a.impact || a.description || "Demonstrated execution."],
    })),
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Resume Studio"
        title="Structured Resume Compiler"
        description="Compiles your verified profile facts directly into offline PDFs. Grounded exclusively in verified evidence."
        action={
          <PDFDownloadLink
            document={<ResumePdfDocument profile={profile} content={exportContent} />}
            fileName={`${profile?.fullName?.replace(/\s+/g, "_") || "Candidate"}_Resume.pdf`}
          >
            {({ loading }: { loading: boolean }) => (
              <Button disabled={loading} className="gold-button flex items-center gap-1.5">
                <Download size={16} />
                <span>{loading ? "Compiling PDF..." : "Export Resume PDF"}</span>
              </Button>
            )}
          </PDFDownloadLink>
        }
      />

      <div className="resume-grid">
        <section className="content-card resume-controls">
          <CardHeading icon={<Sparkles size={17} />} title="Target Positioning" />
          <div className="form-stack">
            <div className="form-two-col">
              <Field label="Target Company">
                <Input
                  value={resumeMeta.company}
                  onChange={(e) => setResumeMeta({ ...resumeMeta, company: e.target.value })}
                  placeholder="e.g. Amadeus"
                />
              </Field>
              <Field label="Target Role">
                <Input
                  value={resumeMeta.role}
                  onChange={(e) => setResumeMeta({ ...resumeMeta, role: e.target.value })}
                  placeholder="e.g. Software Engineer"
                />
              </Field>
            </div>

            <Button
              onClick={onGenerate}
              disabled={generating}
              className="gold-button justify-self-start"
            >
              {generating ? <Loader2 className="animate-spin" size={15} /> : <Sparkles size={15} />}
              <span>Generate Tailored Draft</span>
            </Button>
          </div>
        </section>

        <section className="resume-preview">
          <div className="paper">
            <header>
              <span>{profile?.education?.split("·")[0] || "CMR INSTITUTE OF TECHNOLOGY (VTU)"}</span>
              <h2>{profile?.fullName || "Candidate Name"}</h2>
              <p>
                {profile?.email} {profile?.phone ? `| ${profile.phone}` : ""} {profile?.githubUrl ? `| ${profile.githubUrl}` : ""}
              </p>
            </header>

            <section>
              <h4>SUMMARY</h4>
              <p>{exportContent.professionalSummary}</p>
            </section>

            <section>
              <h4>SKILLS</h4>
              <div className="resume-chip-row">
                {exportContent.skills?.map((s: string) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </section>

            <section>
              <h4>SELECTED WORK & PROJECTS</h4>
              {exportContent.projects?.slice(0, 3).map((p: any, idx: number) => (
                <div className="paper-entry" key={idx}>
                  <b>{p.name || p.title}</b>
                  {(p.bullets || [p.description]).filter(Boolean).map((b: string, bIdx: number) => (
                    <p key={bIdx}>• {b}</p>
                  ))}
                </div>
              ))}
            </section>

            <section>
              <h4>VERIFIED ACHIEVEMENTS</h4>
              {exportContent.achievements?.map((a: any, idx: number) => (
                <div className="paper-entry" key={idx}>
                  <b>{a.title}</b>
                  {a.bullets?.map((b: string, bIdx: number) => (
                    <p key={bIdx}>• {b}</p>
                  ))}
                </div>
              ))}
            </section>
          </div>
        </section>
      </div>
    </div>
  );
}

// 6. PROFILE & PROOF VIEW (WITH LOCAL ASSET VAULT)
function ProfileView({
  profile,
  achievements,
  assets,
  openAchievement,
  openDraft,
  openOnboarding,
  refresh,
}: any) {
  const [form, setForm] = useState(profile);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await localRepository.saveProfile(form);
      toast.success("Profile saved to local database.");
      refresh();
    } catch {
      toast.error("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleUploadAsset = async () => {
    if (!file) return;
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        await localRepository.saveVaultFile(
          file.name,
          file.type || "application/pdf",
          base64
        );
        toast.success(`Stored "${file.name}" in local document vault.`);
        setFile(null);
        refresh();
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      toast.error(`Vault upload failed: ${err.message || String(err)}`);
    }
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Your source of truth"
        title="Profile & career proof"
        description="The facts you save here are the only ground truth used to shape resumes and application drafts."
        action={
          <div className="flex gap-2">
            <Button onClick={openOnboarding} variant="outline" className="border-[#ded6ca] text-[#15263f]">
              <ShieldCheck size={16} /> Re-verify Profile
            </Button>
            <Button onClick={handleSaveProfile} disabled={saving} className="gold-button">
              {saving ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />} Save profile
            </Button>
          </div>
        }
      />

      <section className="profile-grid">
        <div className="content-card profile-form">
          <CardHeading icon={<UserRoundCheck size={17} />} title="Career Profile" />
          <div className="form-two-col">
            <Field label="Full name">
              <Input
                value={form.fullName || ""}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </Field>
            <Field label="Email">
              <Input
                type="email"
                value={form.email || ""}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="Headline">
              <Input
                value={form.headline || ""}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
              />
            </Field>
            <Field label="Location">
              <Input
                value={form.location || ""}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </Field>
          </div>

          <Field label="Education (Colleges, Degrees, Semester SGPAs, Backlog Status)">
            <Textarea
              value={form.education || ""}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
            />
          </Field>

          <Field label="Professional summary">
            <Textarea
              value={form.summary || ""}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
            />
          </Field>

          <div className="form-two-col">
            <Field label="GitHub URL">
              <Input
                value={form.githubUrl || ""}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              />
            </Field>
            <Field label="LinkedIn URL">
              <Input
                value={form.linkedinUrl || ""}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              />
            </Field>
          </div>
        </div>

        <div className="proof-stack">
          <div className="content-card">
            <CardHeading
              icon={<Award size={17} />}
              title="Verified Achievements"
              action={
                <Button onClick={openAchievement} size="sm" variant="outline">
                  <Plus size={14} /> Add proof
                </Button>
              }
            />
            {achievements.length ? (
              <div className="achievement-list">
                {achievements.map((achievement: Achievement) => (
                  <div className="achievement-row" key={achievement.id}>
                    <div className="achievement-icon">
                      <Award size={15} />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <b>{achievement.title}</b>
                        <Badge className="text-[9px] bg-[#e6f6ee] text-[#1b734e] border-0">
                          {achievement.evidenceState || "verified-by-user"}
                        </Badge>
                      </div>
                      <small>{achievement.organization || achievement.type.replaceAll("_", " ")}</small>
                    </div>
                    <button className="tailor-achievement" onClick={() => openDraft(achievement)}>
                      <Sparkles size={12} /> Tailor
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={<Award />}
                title="Document what you have done"
                description="Add hackathon wins, participation records, certificates, and verifiable contributions."
                action={<Button variant="outline" onClick={openAchievement}>Add first achievement</Button>}
              />
            )}
          </div>

          <div className="content-card upload-card">
            <CardHeading icon={<FolderOpen size={17} />} title="Local Document Vault (Max 8 MB)" />
            <p>Store certificates (PDF/PNG/JPEG/WebP) in your private local vault folder.</p>
            <div className="upload-row">
              <Input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <Button disabled={!file} onClick={handleUploadAsset} variant="outline">
                <Upload size={15} /> Store
              </Button>
            </div>
            {assets.length > 0 && (
              <div className="asset-list">
                {assets.map((asset: CareerAsset) => (
                  <div key={asset.id} className="flex items-center justify-between py-1 text-xs text-slate-700">
                    <span className="flex items-center gap-1.5 truncate">
                      <FileText size={14} className="text-amber-700" /> {asset.fileName}
                    </span>
                    <small className="text-slate-400 font-mono">{(asset.sizeBytes / 1024).toFixed(1)} KB</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

// 7. WEEKLY RESET VIEW (WITH EXAM / BACKLOG LOAD THROTTLING)
function WeeklyResetView({
  data,
  refresh,
}: {
  data: DashboardData;
  refresh: () => void;
}) {
  const { milestones, tasks, weeklyOutcomes, tracks } = data;
  const currentWeekStart = new Date().toISOString().slice(0, 10);
  const currentWeekEnd = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const existingThisWeek = weeklyOutcomes.find((w) => w.weekStart === currentWeekStart);

  const [outcome1, setOutcome1] = useState(existingThisWeek?.outcome1 || "");
  const [outcome2, setOutcome2] = useState(existingThisWeek?.outcome2 || "");
  const [outcome3, setOutcome3] = useState(existingThisWeek?.outcome3 || "");
  const [isExamWeek, setIsExamWeek] = useState(false);
  const [isBacklogFocusWeek, setIsBacklogFocusWeek] = useState(false);
  const [reflection, setReflection] = useState("");

  const handleSaveOutcomes = async () => {
    if (!outcome1.trim()) {
      toast.error("Please specify at least 1 key outcome for the week.");
      return;
    }
    await localRepository.saveWeeklyOutcome({
      weekStart: currentWeekStart,
      outcome1: outcome1.trim(),
      outcome2: outcome2.trim() || null,
      outcome3: outcome3.trim() || null,
    });

    await localRepository.saveWeeklyReview({
      weekStart: currentWeekStart,
      weekEnd: currentWeekEnd,
      isExamWeek,
      isBacklogFocusWeek,
      track1Outcome: outcome1.trim(),
      track2Outcome: outcome2.trim() || null,
      track3Outcome: outcome3.trim() || null,
      hoursPlanned: isExamWeek ? 8 : 18,
      hoursLogged: 0,
      reflection: reflection.trim() || null,
    });

    toast.success("Weekly reset saved!");
    refresh();
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Reflect & align"
        title="Weekly reset"
        description="Choose 3 high-impact outcomes across your 5 tracks. Exam/Backlog weeks automatically throttle load to prevent burnout."
        action={
          <Button onClick={handleSaveOutcomes} className="gold-button">
            <Check size={16} /> Save Weekly Reset
          </Button>
        }
      />

      {/* Exam Week Throttling Notice */}
      <div className="p-4 bg-[#fff8eb] border border-[#eed6a6] rounded-2xl flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <AlertCircle size={22} className="text-[#8c5d14] shrink-0" />
          <div>
            <h4 className="text-xs font-bold text-[#8c5d14] m-0">Exam & Backlog Load Throttling Mode</h4>
            <p className="text-xs text-[#79643d] m-0 mt-0.5">
              Flag exam or backlog review weeks so placement work load reduces gently rather than disappearing or causing failure.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <label className="flex items-center gap-1.5 text-xs text-[#8c5d14] font-semibold cursor-pointer">
            <Checkbox
              checked={isExamWeek}
              onCheckedChange={(c) => setIsExamWeek(Boolean(c))}
            />
            Exam Week
          </label>
          <label className="flex items-center gap-1.5 text-xs text-[#8c5d14] font-semibold cursor-pointer">
            <Checkbox
              checked={isBacklogFocusWeek}
              onCheckedChange={(c) => setIsBacklogFocusWeek(Boolean(c))}
            />
            Backlog Clearance Week
          </label>
        </div>
      </div>

      <div className="today-grid">
        <section className="content-card">
          <CardHeading icon={<Target size={18} />} title="3 Priority Outcomes Across 5 Tracks" />
          <p className="text-xs text-slate-500 mb-4">
            {isExamWeek
              ? "Exam week active: Priority shifts 80% to VTU subjects and backlog modules."
              : "Pick 3 concrete wins that will move your placement readiness, academics, and portfolio forward this week."}
          </p>

          <div className="form-stack">
            <Field label="Outcome 1 (Highest Priority)">
              <Input
                value={outcome1}
                onChange={(e) => setOutcome1(e.target.value)}
                placeholder="e.g. Solve 15 sliding-window & hash map questions (Placement Core)"
              />
            </Field>
            <Field label="Outcome 2">
              <Input
                value={outcome2}
                onChange={(e) => setOutcome2(e.target.value)}
                placeholder="e.g. Finish Module 3 numericals for backlog subject with formula sheet (Academics)"
              />
            </Field>
            <Field label="Outcome 3">
              <Input
                value={outcome3}
                onChange={(e) => setOutcome3(e.target.value)}
                placeholder="e.g. Complete CareerOS offline validation cycles test suite (Applied AI)"
              />
            </Field>

            <Field label="Weekly Reflection / Strategy Adjustments">
              <Textarea
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="What went well last week? What friction can be removed?"
                className="min-h-[60px]"
              />
            </Field>
          </div>
        </section>

        <section className="content-card">
          <CardHeading icon={<Milestone size={18} />} title="Active Roadmap Milestones" />
          <div className="task-list">
            {milestones
              .filter((m) => m.status !== "complete")
              .map((m) => (
                <div key={m.id} className="py-2 border-b border-slate-100 last:border-0">
                  <span className="category-label">{m.category}</span>
                  <p className="text-xs font-semibold text-slate-800 m-0">{m.title}</p>
                  <small className="text-slate-400">{m.progress}% complete</small>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}

// 8. SETTINGS VIEW (DATA PERSISTENCE & LOCAL AI)
function SettingsView({
  data,
  refresh,
}: {
  data: DashboardData;
  refresh: () => void;
}) {
  const { settings } = data;
  const [provider, setProvider] = useState(settings.aiProvider);
  const [modelName, setModelName] = useState(settings.ollamaModel || "llama3.2");
  const [ollamaStatus, setOllamaStatus] = useState<any>(null);
  const [checkingOllama, setCheckingOllama] = useState(false);
  const [appPaths, setAppPaths] = useState({ dataDir: "", dbPath: "", vaultPath: "" });
  const [migrationStatus, setMigrationStatus] = useState<string | null>(null);

  // Database verification
  const [dbVerification, setDbVerification] = useState<DbVerificationResult | null>(null);
  const [verifyingDb, setVerifyingDb] = useState(false);

  // Restore confirmation modal
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [pendingArchive, setPendingArchive] = useState<any>(null);
  const [restoreSummary, setRestoreSummary] = useState<any>(null);

  useEffect(() => {
    localRepository.getAppPaths().then(setAppPaths);
  }, []);

  const handleVerifyDatabase = async () => {
    setVerifyingDb(true);
    try {
      const res = await localRepository.verifyDatabasePath();
      setDbVerification(res);
      if (res.exists) {
        toast.success(`Verified SQLite database (${(res.sizeBytes / 1024).toFixed(1)} KB)`);
      } else {
        toast.info(res.message);
      }
    } catch (err: any) {
      toast.error("Database verification failed: " + err.message);
    } finally {
      setVerifyingDb(false);
    }
  };

  const handleSaveAiSettings = async () => {
    await localRepository.updateSettings({
      aiProvider: provider,
      ollamaModel: modelName,
    });
    toast.success("AI settings updated.");
    refresh();
  };

  const handleTestOllama = async () => {
    setCheckingOllama(true);
    const result = await checkOllamaAvailability();
    setOllamaStatus(result);
    setCheckingOllama(false);
    if (result.available) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
  };

  const handleExportFullBackup = async () => {
    const archive = await localRepository.exportFullBackupArchive();
    const blob = new Blob([JSON.stringify(archive, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `careeros-full-archive-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Full Backup Archive (Database + Vault Attachments) exported.");
  };

  const handleExportDataOnlyBackup = async () => {
    const archive = await localRepository.exportDataOnlyBackupArchive();
    const blob = new Blob([JSON.stringify(archive, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `careeros-data-only-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data-Only JSON Export downloaded (Vault attachments excluded).");
  };

  const handleSelectRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        setPendingArchive(parsed);
        setRestoreModalOpen(true);
      } catch (err: any) {
        toast.error("Invalid backup file: " + err.message);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmRestore = async () => {
    if (!pendingArchive) return;
    try {
      const res = await localRepository.importBackupArchive(pendingArchive, true);
      toast.success(res.message);
      if (res.restoreResult) {
        setRestoreSummary(res.restoreResult);
      }
      setRestoreModalOpen(false);
      setPendingArchive(null);
      refresh();
    } catch (err: any) {
      toast.error("Restore failed: " + err.message);
    }
  };

  const handleTriggerMigrationCheck = async () => {
    const res = await localRepository.checkAndPerformMigration();
    setMigrationStatus(res.message);
    toast.info(res.message);
    refresh();
  };

  const handleOpenVault = async () => {
    if (typeof window !== "undefined" && (window as any).__TAURI_INTERNALS__) {
      try {
        const { invoke } = await import("@tauri-apps/api/core");
        await invoke("open_vault_folder");
      } catch (err: any) {
        toast.error("Failed to open vault folder: " + err.message);
      }
    } else {
      toast.info("Vault directory is managed locally in AppData.");
    }
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="System & storage"
        title="Settings"
        description="Manage typed local SQLite persistence, document vault, safe backup archives, and offline AI."
      />

      <div className="settings-grid">
        <section className="settings-card">
          <CardHeading icon={<Database size={18} />} title="Canonical SQLite Database & Vault" />
          <div className="privacy-notice">
            <b>100% Offline & Private:</b> Your profile, validation cycles, tasks, applications, and vault attachments are stored locally. Zero remote telemetry.
          </div>

          <div>
            <span className="text-xs text-slate-500 block mb-1">Canonical SQLite Database Path</span>
            <code className="code-pill">{appPaths.dbPath || "sqlite:careeros.db"}</code>
          </div>

          <div>
            <span className="text-xs text-slate-500 block mb-1">Hardened Document Vault Folder</span>
            <code className="code-pill">{appPaths.vaultPath || "vault/"}</code>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2.5">
            <Button
              onClick={handleVerifyDatabase}
              disabled={verifyingDb}
              variant="outline"
              className="justify-start gap-2 text-xs"
            >
              {verifyingDb ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
              Verify Physical SQLite File & Size
            </Button>

            {dbVerification && (
              <div className="p-2.5 bg-[#faf8f4] border border-[#ece4d8] rounded-xl text-[11px] text-[#556176] space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-[#15263f]">
                  <CheckCircle2 size={13} className={dbVerification.exists ? "text-emerald-600" : "text-amber-600"} />
                  {dbVerification.message}
                </div>
                {dbVerification.exists && (
                  <div className="text-slate-500 font-mono">
                    Size: {(dbVerification.sizeBytes / 1024).toFixed(2)} KB · Writable: {String(dbVerification.isWritable)}
                  </div>
                )}
              </div>
            )}

            <Button onClick={handleOpenVault} variant="outline" className="justify-start gap-2 text-xs">
              <FolderOpen size={15} /> Open Local Vault Folder
            </Button>

            <Button onClick={handleExportFullBackup} variant="outline" className="justify-start gap-2 text-xs">
              <Download size={15} /> Export Full Archive (Database + Vault Attachments)
            </Button>

            <Button onClick={handleExportDataOnlyBackup} variant="outline" className="justify-start gap-2 text-xs">
              <Download size={15} /> Export Data-Only JSON (Records Only)
            </Button>

            <label className="cursor-pointer">
              <div className="flex items-center gap-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-md text-xs font-medium text-slate-700">
                <Upload size={15} /> Restore from Archive (.json)
              </div>
              <input
                type="file"
                accept=".json"
                onChange={handleSelectRestoreFile}
                className="hidden"
              />
            </label>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <span className="text-xs text-slate-500 block mb-1">Data Migration Status</span>
            <div className="flex items-center gap-2">
              <Badge className="bg-[#e6f6ee] text-[#1b734e] border-0 text-[10px]">
                {settings.storageMode === "sqlite" ? "Typed SQLite Active" : "Browser Dev Fallback Mode"}
              </Badge>
              <Button size="sm" variant="ghost" onClick={handleTriggerMigrationCheck} className="text-xs h-6 px-2">
                Check Migration
              </Button>
            </div>
            {migrationStatus && <small className="text-[11px] text-slate-500 block mt-1">{migrationStatus}</small>}
          </div>

          {restoreSummary && (
            <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 space-y-1">
              <b>Restore Summary:</b> Restored {restoreSummary.restoredCount} attachment(s), skipped {restoreSummary.skippedCount}.
              {restoreSummary.details?.map((d: any, idx: number) => (
                <div key={idx} className="text-[10px] text-slate-600 font-mono">
                  • {d.fileName}: {d.status} {d.reason ? `(${d.reason})` : ""}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="settings-card">
          <CardHeading icon={<Sparkles size={18} />} title="Local AI (Ollama)" />
          <div className="privacy-notice">
            <b>Zero-Cloud Local AI:</b> When enabled, prompt payloads talk exclusively to your local Ollama daemon at <code className="font-mono">http://127.0.0.1:11434</code>.
          </div>

          <Field label="AI Provider Mode">
            <Select value={provider} onValueChange={(val: any) => setProvider(val)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="disabled">Disabled by default (Deterministic offline templates)</SelectItem>
                <SelectItem value="ollama-local">Local Ollama (127.0.0.1:11434)</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          {provider === "ollama-local" && (
            <>
              <Field label="Local Ollama Model Name">
                <Input
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="e.g. llama3.2, mistral, deepseek-r1:8b"
                />
              </Field>

              <div className="flex items-center gap-3">
                <Button
                  onClick={handleTestOllama}
                  variant="outline"
                  size="sm"
                  disabled={checkingOllama}
                >
                  {checkingOllama ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Test Connection
                </Button>

                {ollamaStatus && (
                  <span
                    className={`status-badge-live ${
                      ollamaStatus.available ? "online" : "offline"
                    }`}
                  >
                    {ollamaStatus.available ? "Ollama Online" : "Ollama Offline"}
                  </span>
                )}
              </div>
            </>
          )}

          <Button onClick={handleSaveAiSettings} className="gold-button justify-self-start mt-2">
            Save AI Settings
          </Button>
        </section>
      </div>

      {/* RESTORE CONFIRMATION MODAL */}
      <Dialog open={restoreModalOpen} onOpenChange={setRestoreModalOpen}>
        <DialogContent className="max-w-md bg-[#fffdf9] border-[#e7e0d4]">
          <DialogHeader>
            <DialogTitle className="text-base font-bold font-serif text-[#15263f]">
              Confirm Workspace Restore
            </DialogTitle>
            <DialogDescription className="text-xs text-[#657084]">
              Restoring an archive will overwrite your active database records.
            </DialogDescription>
          </DialogHeader>

          {pendingArchive && (
            <div className="space-y-2 py-2 text-xs bg-[#faf8f4] p-3 rounded-xl border border-[#ece4d8]">
              <div>
                <b>Exported At:</b> {new Date(pendingArchive.exportedAt).toLocaleString()}
              </div>
              <div>
                <b>Archive Type:</b>{" "}
                <Badge className="text-[10px] bg-[#ede8df] text-[#556176] border-0">
                  {pendingArchive.backupType === "full"
                    ? "Full Backup (Includes Vault Attachments)"
                    : "Data-Only Export"}
                </Badge>
              </div>
              <div>
                <b>Attachments:</b> {pendingArchive.attachments?.length || 0} files included
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-[#eee8de]">
            <Button variant="outline" size="sm" onClick={() => setRestoreModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleConfirmRestore} className="bg-[#a23838] hover:bg-[#852a2a] text-white">
              Confirm & Overwrite Active Data
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ----------------------------------------------------
// Reusable UI Helpers
// ----------------------------------------------------
function PageTitle({ eyebrow, title, description, action }: any) {
  return (
    <header className="page-title">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action && <div className="page-action">{action}</div>}
    </header>
  );
}

function CardHeading({ icon, title, action }: any) {
  return (
    <div className="card-heading">
      <div>
        {icon}
        <h3>{title}</h3>
      </div>
      {action}
    </div>
  );
}

function MetricCard({ icon, label, value, detail, tone = "blue" }: any) {
  return (
    <div className={`metric-card ${tone}`}>
      <div className="metric-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

function Field({ label, children }: any) {
  return (
    <div className="field">
      <span>{label}</span>
      {children}
    </div>
  );
}

function EmptyState({ icon, title, description, action }: any) {
  return (
    <div className="empty-state">
      <div>{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}

function LoadingView() {
  return (
    <div className="loading-view">
      <Loader2 className="animate-spin" size={24} />
      <span>Loading private workspace...</span>
    </div>
  );
}

function DraftForm({ target, setTarget, onGenerate, loading, aiMode }: any) {
  return (
    <div className="form-stack">
      <div className="form-two-col">
        <Field label="Target Company">
          <Input
            value={target.company}
            onChange={(e) => setTarget({ ...target, company: e.target.value })}
            placeholder="e.g. Amadeus"
          />
        </Field>
        <Field label="Target Role">
          <Input
            value={target.role}
            onChange={(e) => setTarget({ ...target, role: e.target.value })}
            placeholder="e.g. Backend Intern"
          />
        </Field>
      </div>

      <Field label="Draft Kind">
        <Select value={target.kind} onValueChange={(val: any) => setTarget({ ...target, kind: val })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="email">Application Email</SelectItem>
            <SelectItem value="cover_letter">Cover Letter</SelectItem>
            <SelectItem value="achievement">Achievement Phrasing</SelectItem>
          </SelectContent>
        </Select>
      </Field>

      <div className="draft-warning">
        <AlertCircle size={16} />
        <span>
          Grounded strictly in your verified facts. Draft will be created in review state.
        </span>
      </div>

      <Button onClick={onGenerate} disabled={loading} className="gold-button justify-self-start">
        {loading ? <Loader2 className="animate-spin" size={15} /> : <Sparkles size={15} />}
        <span>Generate Draft for Review</span>
      </Button>
    </div>
  );
}

function DraftReview({ draft, onSave }: any) {
  const [content, setContent] = useState(draft.content || "");
  const [subject, setSubject] = useState(draft.subject || "");

  return (
    <div className="form-stack">
      {draft.kind === "email" && (
        <Field label="Email Subject Line">
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
        </Field>
      )}

      <Field label="Draft Body (Editable)">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="draft-editor"
        />
      </Field>

      <div className="review-actions">
        <Button onClick={() => onSave(content, subject)} className="gold-button">
          <Check size={16} /> Save & Mark Reviewed
        </Button>
      </div>
    </div>
  );
}

function MilestoneDialog({ open, setOpen, onSubmit }: any) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Placement");
  const [targetDate, setTargetDate] = useState("");

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim() || null,
      category,
      status: "not_started",
      progress: 0,
      targetDate: targetDate || null,
      sortOrder: 1,
    });
    setTitle("");
    setDescription("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Roadmap Milestone</DialogTitle>
          <DialogDescription>Define a core career goal.</DialogDescription>
        </DialogHeader>
        <div className="form-stack">
          <Field label="Title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Category">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Placement">Placement Core</SelectItem>
                <SelectItem value="Academics">Academics</SelectItem>
                <SelectItem value="Projects">Projects & AI</SelectItem>
                <SelectItem value="Career Proof">Career Proof</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Description">
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Button onClick={handleSubmit} className="gold-button">
            Create Milestone
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TaskDialog({ open, setOpen, milestones, onSubmit }: any) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [milestoneId, setMilestoneId] = useState<string>("none");
  const [dueDate, setDueDate] = useState("");
  const [isTodayFocus, setIsTodayFocus] = useState(false);

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      description: description.trim() || null,
      priority,
      status: "todo",
      milestoneId: milestoneId === "none" ? null : Number(milestoneId),
      dueDate: dueDate || null,
      isTodayFocus,
      focusOrder: 0,
      rescheduledCount: 0,
    });
    setTitle("");
    setDescription("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Career Task</DialogTitle>
          <DialogDescription>Create an actionable task linked to your roadmap.</DialogDescription>
        </DialogHeader>
        <div className="form-stack">
          <Field label="Task Title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Priority">
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High Priority</SelectItem>
                <SelectItem value="medium">Medium Priority</SelectItem>
                <SelectItem value="low">Low Priority</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Link to Milestone">
            <Select value={milestoneId} onValueChange={setMilestoneId}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No milestone (Independent)</SelectItem>
                {milestones.map((m: any) => (
                  <SelectItem key={m.id} value={String(m.id)}>
                    {m.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Due Date">
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </Field>
          <Button onClick={handleSubmit} className="gold-button">
            Save Task
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ApplicationDialog({ open, setOpen, onSubmit }: any) {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState("applied");
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    if (!company.trim() || !role.trim()) return;
    onSubmit({
      company: company.trim(),
      role: role.trim(),
      location: location.trim() || null,
      status,
      notes: notes.trim() || null,
    });
    setCompany("");
    setRole("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>New Job Application</DialogTitle>
        </DialogHeader>
        <div className="form-stack">
          <Field label="Company">
            <Input value={company} onChange={(e) => setCompany(e.target.value)} />
          </Field>
          <Field label="Role">
            <Input value={role} onChange={(e) => setRole(e.target.value)} />
          </Field>
          <Field label="Location">
            <Input value={location} onChange={(e) => setLocation(e.target.value)} />
          </Field>
          <Field label="Initial Status">
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="test">Test</SelectItem>
                <SelectItem value="interview">Interview</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Button onClick={handleSubmit} className="gold-button">
            Add to Pipeline
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AchievementDialog({ open, setOpen, onSubmit }: any) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("hackathon_win");
  const [organization, setOrganization] = useState("");
  const [description, setDescription] = useState("");
  const [impact, setImpact] = useState("");

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit({
      title: title.trim(),
      type,
      organization: organization.trim() || null,
      description: description.trim() || null,
      impact: impact.trim() || null,
      skillsJson: "[]",
      evidenceState: "verified-by-user",
      verifiedByUser: true,
      includedInResume: true,
      includedInAi: true,
    });
    setTitle("");
    setDescription("");
    setImpact("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Verified Achievement</DialogTitle>
        </DialogHeader>
        <div className="form-stack">
          <Field label="Achievement Title">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="Category Type">
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="hackathon_win">Hackathon Winner</SelectItem>
                <SelectItem value="hackathon_participation">Hackathon Finalist / Participant</SelectItem>
                <SelectItem value="certificate">Certificate</SelectItem>
                <SelectItem value="project">Project Proof</SelectItem>
                <SelectItem value="leadership">Leadership</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Organization / Host">
            <Input value={organization} onChange={(e) => setOrganization(e.target.value)} />
          </Field>
          <Field label="Description">
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <Field label="Demonstrated Impact">
            <Input value={impact} onChange={(e) => setImpact(e.target.value)} />
          </Field>
          <Button onClick={handleSubmit} className="gold-button">
            Save Verified Proof
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
