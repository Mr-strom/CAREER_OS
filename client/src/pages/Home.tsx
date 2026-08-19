import { ResumeContent, ResumePdfDocument } from "@/components/ResumePdf";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  checkOllamaAvailability,
  generateDeterministicDraft,
  generateWithLocalOllama,
} from "@/lib/ai/provider";
import { localRepository } from "@/lib/repository";
import {
  Achievement,
  AppSettings,
  CareerAsset,
  CareerProfile,
  CareerTask,
  DashboardData,
  DraftKind,
  JobApplication,
  RoadmapMilestone,
  WeeklyOutcome,
} from "@/lib/types";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { addDays, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfMonth, startOfWeek, subDays } from "date-fns";
import {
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
  Database,
  Download,
  FileDown,
  FileText,
  Flame,
  FolderOpen,
  GripVertical,
  HelpCircle,
  Hourglass,
  Layers,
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
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Upload,
  UserRoundCheck,
  X,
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

  // Sub-states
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

  // Dialog open states
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);
  const [applicationDialogOpen, setApplicationDialogOpen] = useState(false);
  const [achievementDialogOpen, setAchievementDialogOpen] = useState(false);
  const [personalizeDialogOpen, setPersonalizeDialogOpen] = useState(false);

  const refreshData = useCallback(async () => {
    try {
      const storeData = await localRepository.getDashboardData();
      setData(storeData);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
      toast.error("Could not load local career data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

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
      let result;
      if (settings.aiProvider === "ollama-local") {
        result = await generateWithLocalOllama(
          {
            kind: target.kind,
            company: target.company,
            role: target.role,
            profile,
            achievements: target.achievementId
              ? achievements.filter((a) => a.id === target.achievementId)
              : achievements,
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
            ? achievements.filter((a) => a.id === target.achievementId)
            : achievements,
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
          openPersonalize={() => setPersonalizeDialogOpen(true)}
          refresh={refreshData}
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
              CareerOS uses your stored verified achievements and projects. The result remains in review mode before you send or copy it.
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

      <PersonalizeModal
        open={personalizeDialogOpen}
        setOpen={setPersonalizeDialogOpen}
        profile={profile}
        settings={settings}
        refresh={refreshData}
      />
    </>
  );
}

// ============================================================================
// 1. TODAY'S FOCUS COMMAND CENTER (DEFAULT ROUTE)
// ============================================================================
function TodayView({
  data,
  setLocation,
  openTask,
  openPersonalize,
  refresh,
}: {
  data: DashboardData;
  setLocation: (path: string) => void;
  openTask: () => void;
  openPersonalize: () => void;
  refresh: () => void;
}) {
  const { tasks, milestones, applications, settings } = data;
  const [quickTitle, setQuickTitle] = useState("");
  const [activeSessionTaskId, setActiveSessionTaskId] = useState<number | null>(null);

  // Today Focus List: strictly up to 3 prioritized tasks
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
    toast.info("Rescheduled task to tomorrow. Kept momentum without guilt.");
    refresh();
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Daily command center"
        title="Win today's focused hours."
        description="One primary outcome at a time. Zero clutter, zero distractions."
        action={
          <div className="button-pair">
            <Button onClick={openTask} className="gold-button">
              <Plus size={16} /> Add Task
            </Button>
          </div>
        }
      />

      {!settings.personalizeCompleted && (
        <section className="personalize-banner">
          <div className="personalize-banner-content">
            <Sparkles size={20} className="text-amber-600 flex-none" />
            <div>
              <h4>Personalize CareerOS Checklist</h4>
              <p>Review and verify your CMRIT education details, 4 SGPA records, hackathon wins, and target roles.</p>
            </div>
          </div>
          <Button onClick={openPersonalize} size="sm" className="gold-button">
            Review Profile Details
          </Button>
        </section>
      )}

      {/* Hero: Focused Next Move */}
      <section className="focused-move-card">
        <div className="focused-move-head">
          <span>⚡ Next Focused Move</span>
          {nextFocusedMove && <Badge variant="outline" className="border-amber-400 text-amber-300 capitalize">{nextFocusedMove.priority} priority</Badge>}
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
              <Button
                onClick={() => handleCompleteTask(nextFocusedMove)}
                className="gold-button"
              >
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
                title="Move task to tomorrow without guilt"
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
        {/* Column 1: Today's Focus Queue */}
        <section className="content-card">
          <CardHeading
            icon={<ListChecks size={18} />}
            title="Today's Focus (Max 3)"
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
                      {task.rescheduledCount > 0 && ` · Rescheduled ${task.rescheduledCount}x`}
                    </small>
                  </div>
                  <button
                    onClick={() => handleReschedule(task.id)}
                    className="not-today-btn"
                    title="Reschedule to tomorrow"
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
              description="Choose up to 3 tasks from your roadmap to focus on today."
              action={
                <Button variant="outline" onClick={openTask}>
                  Add task to today
                </Button>
              }
            />
          )}

          {/* Quick Capture Bar */}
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

        {/* Column 2: 10-Minute Focus Block Timer */}
        <section className="timer-card">
          <CardHeading icon={<Hourglass size={18} />} title="10-Minute Focus Block" />
          <p className="text-xs text-slate-500 mb-2">
            Eliminate friction. Commit to just 10 focused minutes of deep execution.
          </p>
          <TenMinuteTimer taskId={activeSessionTaskId} refresh={refresh} />
        </section>
      </div>

      {/* Pulse Summary Cards */}
      <section className="signal-grid">
        <MetricCard
          icon={<Milestone />}
          label="Active Milestones"
          value={milestones.filter((m) => m.status !== "complete").length}
          detail={`${milestones.length} total on roadmap`}
          tone="blue"
        />
        <MetricCard
          icon={<BriefcaseBusiness />}
          label="Active Applications"
          value={applications.filter((a) => !["rejected", "offer"].includes(a.status)).length}
          detail={`${applications.length} tracked`}
          tone="gold"
        />
        <MetricCard
          icon={<Award />}
          label="Verified Proof Records"
          value={data.achievements.length}
          detail="Hackathon wins & projects"
          tone="green"
        />
      </section>
    </div>
  );
}

// 10-Minute Interactive Timer Component
function TenMinuteTimer({
  taskId,
  refresh,
}: {
  taskId: number | null;
  refresh: () => void;
}) {
  const TOTAL_SECONDS = 600; // 10 minutes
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
            toast.success("10-minute focus session completed! Great job on taking focused action.");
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

// ============================================================================
// 2. ROADMAP VIEW
// ============================================================================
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

      {/* Unlinked Tasks */}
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

// ============================================================================
// 3. CALENDAR VIEW
// ============================================================================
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

  const dates = [
    ...tasks.map((item) => ({ date: item.dueDate, label: item.title, type: "task" })),
    ...milestones.map((item) => ({ date: item.targetDate, label: item.title, type: "milestone" })),
    ...applications.map((item) => ({
      date: item.deadline,
      label: `${item.company} — ${item.role}`,
      type: "deadline",
    })),
  ].filter((item) => item.date);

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
        <header className="calendar-toolbar">
          <button onClick={() => setMonth(subDays(startOfMonth(month), 1))} aria-label="Previous month">
            <ChevronLeft size={18} />
          </button>
          <div>
            <h3>{format(month, "MMMM yyyy")}</h3>
            <span>Tasks, roadmap targets & deadlines</span>
          </div>
          <button onClick={() => setMonth(addDays(endOfMonth(month), 1))} aria-label="Next month">
            <ChevronRight size={18} />
          </button>
        </header>

        <div className="calendar-weekdays">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="month-grid">
          {days.map((day) => {
            const eventList = dates.filter((e) => isSameDay(new Date(e.date!), day));
            return (
              <div
                className={`day-cell ${isSameMonth(day, month) ? "" : "outside"} ${
                  isSameDay(day, new Date()) ? "today" : ""
                }`}
                key={day.toISOString()}
              >
                <span className="day-number">{format(day, "d")}</span>
                {eventList.slice(0, 3).map((event, idx) => (
                  <span className={`calendar-event ${event.type}`} key={idx}>
                    {event.label}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      <section className="calendar-legend">
        <span>
          <i className="task" /> Task
        </span>
        <span>
          <i className="milestone" /> Roadmap
        </span>
        <span>
          <i className="deadline" /> Deadline
        </span>
      </section>
    </div>
  );
}

// ============================================================================
// 4. APPLICATIONS VIEW (KANBAN)
// ============================================================================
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
  const [dragged, setDragged] = useState<JobApplication | null>(null);

  const handleStatusChange = async (id: number, status: any) => {
    await localRepository.updateApplication(id, { status });
    refresh();
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Opportunity pipeline"
        title="Application pipeline"
        description="Track every company, protect every deadline, and shape tailored narratives before each conversation."
        action={
          <Button onClick={openApplication} className="gold-button">
            <Plus size={16} /> Add target company
          </Button>
        }
      />

      <section className="kanban-board">
        {Object.keys(columnMeta).map((status) => (
          <div
            className="kanban-column"
            key={status}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragged && dragged.status !== status) {
                handleStatusChange(dragged.id, status);
              }
              setDragged(null);
            }}
          >
            <header>
              <span className={`kanban-dot ${columnMeta[status].accent}`} />
              <b>{columnMeta[status].label}</b>
              <small>{applications.filter((item) => item.status === status).length}</small>
            </header>

            <div className="kanban-cards">
              {applications
                .filter((item) => item.status === status)
                .map((application) => (
                  <article
                    className="application-card"
                    key={application.id}
                    draggable
                    onDragStart={() => setDragged(application)}
                  >
                    <div className="application-card-top">
                      <GripVertical size={15} />
                      <Badge variant="outline">{application.location || "Bengaluru"}</Badge>
                    </div>
                    <h3>{application.company}</h3>
                    <p>{application.role}</p>
                    {application.deadline && (
                      <span className="deadline-line">
                        <CalendarDays size={13} /> {format(new Date(application.deadline), "MMM d")}
                      </span>
                    )}

                    <label className="pipeline-status-label">
                      Move:
                      <select
                        aria-label={`Change ${application.company} status`}
                        value={application.status}
                        onChange={(e) => handleStatusChange(application.id, e.target.value)}
                      >
                        {Object.entries(columnMeta).map(([val, item]) => (
                          <option value={val} key={val}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="application-actions">
                      <button onClick={() => openDraft(application, "email")}>
                        <Mail size={13} /> Email
                      </button>
                      <button onClick={() => openDraft(application, "cover_letter")}>
                        <FileText size={13} /> Letter
                      </button>
                    </div>
                  </article>
                ))}

              {applications.filter((item) => item.status === status).length === 0 && (
                <div className="kanban-empty">Drop an application here</div>
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

// ============================================================================
// 5. RESUME STUDIO VIEW (OFFLINE PDF BUILDER)
// ============================================================================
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
  const draftContent =
    resumeContent ||
    (drafts.find((d: any) => d.kind === "resume" && d.status === "reviewed")?.content
      ? JSON.parse(drafts.find((d: any) => d.kind === "resume" && d.status === "reviewed").content)
      : null);

  let skillsList: string[] = [];
  try {
    skillsList = JSON.parse(profile?.skillsJson || "[]");
  } catch {}

  let projectsList: any[] = [];
  try {
    projectsList = JSON.parse(profile?.projectsJson || "[]");
  } catch {}

  const exportContent: ResumeContent = draftContent || {
    title: profile?.headline || "Software Engineer",
    professionalSummary: profile?.summary || "",
    skills: skillsList,
    projects: projectsList,
    achievements: achievements.map((a: any) => ({
      title: a.title,
      bullets: [a.description || a.impact || "Achievement record"].filter(Boolean),
    })),
  };

  const handleSaveResumeVersion = async () => {
    if (!profile) return;
    await localRepository.saveResumeVersion({
      title: `${resumeMeta.role || "General"} Resume Version`,
      targetCompany: resumeMeta.company || null,
      targetRole: resumeMeta.role || null,
      summary: exportContent.professionalSummary || null,
      contentJson: JSON.stringify(exportContent),
    });
    toast.success("Resume version saved to local library.");
    refresh();
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Narrative, made specific"
        title="Resume studio"
        description="Assemble verified proof, tailor the narrative to a company, review the bullets, and download your PDF 100% offline."
        action={
          profile && (
            <PDFDownloadLink
              document={<ResumePdfDocument profile={profile} content={exportContent} />}
              fileName={`${profile.fullName?.replace(/\s+/g, "-") || "CareerOS"}-Resume.pdf`}
            >
              {({ loading }) => (
                <Button className="gold-button" disabled={loading}>
                  <FileDown size={16} /> {loading ? "Compiling PDF..." : "Download PDF"}
                </Button>
              )}
            </PDFDownloadLink>
          )
        }
      />

      <section className="resume-grid">
        <div className="content-card resume-controls">
          <p className="section-label">Target positioning</p>
          <h3>Tailor for your target role.</h3>

          <div className="form-stack">
            <Field label="Target company">
              <Input
                value={resumeMeta.company}
                onChange={(e) => setResumeMeta({ ...resumeMeta, company: e.target.value })}
                placeholder="e.g. Amadeus"
              />
            </Field>
            <Field label="Target role">
              <Input
                value={resumeMeta.role}
                onChange={(e) => setResumeMeta({ ...resumeMeta, role: e.target.value })}
                placeholder="e.g. Backend Engineering Intern"
              />
            </Field>

            <Button
              onClick={onGenerate}
              disabled={generating || !profile}
              className="dark-button"
            >
              {generating ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
              Generate tailored version
            </Button>

            <Button
              variant="outline"
              disabled={!profile}
              onClick={handleSaveResumeVersion}
            >
              Save this resume version
            </Button>
          </div>

          <div className="resume-proof">
            <Award size={18} />
            <div>
              <b>{achievements.length} verified proof records available</b>
              <span>Wins and builds are shaped into role-relevant bullets — never fabricated.</span>
            </div>
          </div>
        </div>

        {/* Paper Preview */}
        <div className="resume-preview">
          <div className="paper">
            <header>
              <span>CAREEROS / RESUME</span>
              <h2>{profile?.fullName || "Rishik P Kumar"}</h2>
              <p>{profile?.headline || "B.E. AI & Data Science Candidate"}</p>
            </header>

            <section>
              <h4>PROFILE</h4>
              <p>{exportContent.professionalSummary || profile?.summary || "Tailored summary will appear here."}</p>
            </section>

            <section>
              <h4>SKILLS</h4>
              <div className="resume-chip-row">
                {(exportContent.skills || skillsList).map((skill: string) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </section>

            <section>
              <h4>SELECTED WORK</h4>
              {(exportContent.projects || projectsList).slice(0, 3).map((project: any, idx: number) => (
                <div className="paper-entry" key={idx}>
                  <b>{project.name || project.title}</b>
                  {(project.bullets || [project.description]).filter(Boolean).map((bullet: string, bIdx: number) => (
                    <p key={bIdx}>• {bullet}</p>
                  ))}
                </div>
              ))}
            </section>
          </div>
        </div>
      </section>

      {/* JSON Editor for Fine-tuning */}
      <section className="content-card resume-editor">
        <CardHeading icon={<FileText size={17} />} title="Review & fine-tune structured content" />
        <Textarea
          value={JSON.stringify(exportContent, null, 2)}
          onChange={(e) => {
            try {
              setResumeContent(JSON.parse(e.target.value));
            } catch {
              /* Keep existing valid content */
            }
          }}
          className="json-editor"
        />
        <p className="form-hint">
          This structured JSON directly compiles into your offline PDF. Edit bullet points or summaries here anytime.
        </p>
      </section>
    </div>
  );
}

// ============================================================================
// 6. PROFILE & PROOF VIEW (WITH LOCAL ASSET VAULT)
// ============================================================================
function ProfileView({
  profile,
  achievements,
  assets,
  openAchievement,
  openDraft,
  refresh,
}: any) {
  const [form, setForm] = useState(profile);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await localRepository.saveProfile(form);
      toast.success("Profile details saved to local database.");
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
        await localRepository.saveAsset({
          fileName: file.name,
          contentType: file.type || "application/pdf",
          sizeBytes: file.size,
          relativeVaultPath: `vault/${file.name}`,
          dataBase64: base64,
        });
        toast.success(`Stored "${file.name}" in local document vault.`);
        setFile(null);
        refresh();
      };
      reader.readAsDataURL(file);
    } catch {
      toast.error("Failed to store asset.");
    }
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Your source of truth"
        title="Profile & career proof"
        description="The facts you save here are the only ground truth used to shape resumes and application drafts."
        action={
          <Button onClick={handleSaveProfile} disabled={saving} className="gold-button">
            {saving ? <Loader2 className="animate-spin" size={16} /> : <Check size={16} />} Save profile
          </Button>
        }
      />

      <section className="profile-grid">
        {/* Left Form */}
        <div className="content-card profile-form">
          <CardHeading icon={<UserRoundCheck size={17} />} title="Career profile" />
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
            <Field label="Skills (JSON list)">
              <Textarea
                value={form.skillsJson || "[]"}
                onChange={(e) => setForm({ ...form, skillsJson: e.target.value })}
              />
            </Field>
            <Field label="Projects (JSON list)">
              <Textarea
                value={form.projectsJson || "[]"}
                onChange={(e) => setForm({ ...form, projectsJson: e.target.value })}
              />
            </Field>
          </div>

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

        {/* Right Column: Achievements & Local Vault */}
        <div className="proof-stack">
          <div className="content-card">
            <CardHeading
              icon={<Award size={17} />}
              title="Achievements"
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
                      <b>{achievement.title}</b>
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

          {/* Local Vault Asset Uploader */}
          <div className="content-card upload-card">
            <CardHeading icon={<FolderOpen size={17} />} title="Local document vault" />
            <p>Store certificates, event photos, or recommendation letters in your private local vault folder.</p>
            <div className="upload-row">
              <Input
                type="file"
                accept=".pdf,image/*"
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

// ============================================================================
// 7. WEEKLY RESET VIEW
// ============================================================================
function WeeklyResetView({
  data,
  refresh,
}: {
  data: DashboardData;
  refresh: () => void;
}) {
  const { milestones, tasks, weeklyOutcomes } = data;
  const currentWeekStart = new Date().toISOString().slice(0, 10);
  const existingThisWeek = weeklyOutcomes.find((w) => w.weekStart === currentWeekStart);

  const [outcome1, setOutcome1] = useState(existingThisWeek?.outcome1 || "");
  const [outcome2, setOutcome2] = useState(existingThisWeek?.outcome2 || "");
  const [outcome3, setOutcome3] = useState(existingThisWeek?.outcome3 || "");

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
    toast.success("Weekly focus outcomes saved!");
    refresh();
  };

  const completedTasksCount = tasks.filter((t) => t.status === "complete").length;

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="Reflect & align"
        title="Weekly reset"
        description="Convert high-level roadmap milestones into 3 tangible, high-impact outcomes for the upcoming 7 days."
        action={
          <Button onClick={handleSaveOutcomes} className="gold-button">
            <Check size={16} /> Save Weekly Outcomes
          </Button>
        }
      />

      <div className="today-grid">
        {/* Set 3 Outcomes */}
        <section className="content-card">
          <CardHeading icon={<Target size={18} />} title="3 Priority Outcomes for This Week" />
          <p className="text-xs text-slate-500 mb-4">
            Pick 3 concrete wins that will move your placement readiness, academics, and portfolio forward this week.
          </p>

          <div className="form-stack">
            <Field label="Outcome 1 (Highest Priority)">
              <Input
                value={outcome1}
                onChange={(e) => setOutcome1(e.target.value)}
                placeholder="e.g. Solve 15 sliding-window & hash map questions"
              />
            </Field>
            <Field label="Outcome 2">
              <Input
                value={outcome2}
                onChange={(e) => setOutcome2(e.target.value)}
                placeholder="e.g. Finish module revision notes for backlog subject"
              />
            </Field>
            <Field label="Outcome 3">
              <Input
                value={outcome3}
                onChange={(e) => setOutcome3(e.target.value)}
                placeholder="e.g. Build and benchmark local Ollama draft generation"
              />
            </Field>
          </div>
        </section>

        {/* Milestone Alignment Helper */}
        <section className="content-card">
          <CardHeading icon={<Milestone size={18} />} title="Active Milestones to Draw From" />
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

          <div className="mt-4 p-3 bg-amber-50 rounded-lg text-xs text-amber-900 border border-amber-200">
            <b>Momentum:</b> {completedTasksCount} total tasks checked off in your workspace.
          </div>
        </section>
      </div>

      {/* History Archive */}
      {weeklyOutcomes.length > 0 && (
        <section className="content-card">
          <CardHeading icon={<RotateCcw size={17} />} title="Past Weekly Outcomes" />
          <div className="space-y-3">
            {weeklyOutcomes.map((wo) => (
              <div key={wo.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="category-label">Week of {wo.weekStart}</span>
                <ul className="list-disc pl-5 mt-1 text-xs text-slate-700 space-y-1">
                  <li>{wo.outcome1}</li>
                  {wo.outcome2 && <li>{wo.outcome2}</li>}
                  {wo.outcome3 && <li>{wo.outcome3}</li>}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// ============================================================================
// 8. SETTINGS VIEW (DATA PERSISTENCE & LOCAL AI)
// ============================================================================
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

  const handleExportBackup = async () => {
    const archive = await localRepository.exportBackupArchive();
    const blob = new Blob([JSON.stringify(archive, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `careeros-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Encrypted-format backup archive downloaded.");
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !window.confirm(
        "Are you sure you want to restore from this backup? Your current local data will be replaced."
      )
    ) {
      return;
    }
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        await localRepository.importBackupArchive(parsed);
        toast.success("Workspace successfully restored from backup!");
        refresh();
      } catch (err: any) {
        toast.error("Failed to parse backup archive: " + err.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="page-stack">
      <PageTitle
        eyebrow="System & storage"
        title="Settings"
        description="Manage local SQLite persistence, document vault, backup archives, and optional local Ollama AI."
      />

      <div className="settings-grid">
        {/* Data & Vault Settings */}
        <section className="settings-card">
          <CardHeading icon={<Database size={18} />} title="Data & Local Vault" />
          <div className="privacy-notice">
            <b>100% Offline & Private:</b> Your profile, roadmap, tasks, applications, and documents are stored in local SQLite on this PC. No cloud telemetry or servers are used.
          </div>

          <div>
            <span className="text-xs text-slate-500 block mb-1">Local Database Location</span>
            <code className="code-pill">%APPDATA%\com.careeros.desktop\careeros.db</code>
          </div>

          <div>
            <span className="text-xs text-slate-500 block mb-1">Document Vault Folder</span>
            <code className="code-pill">%APPDATA%\com.careeros.desktop\vault\</code>
          </div>

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2.5">
            <Button onClick={handleExportBackup} variant="outline" className="justify-start gap-2">
              <Download size={15} /> Export Backup Archive (.json)
            </Button>

            <label className="cursor-pointer">
              <div className="flex items-center gap-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-md text-xs font-medium text-slate-700">
                <Upload size={15} /> Restore from Backup (.json)
              </div>
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
          </div>

          <p className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-md border border-amber-200">
            ⚠️ <b>Privacy Warning:</b> Backup files contain personal data, un-hashed achievement details, and application records. Keep exported backup files in a secure location.
          </p>
        </section>

        {/* Local AI Settings */}
        <section className="settings-card">
          <CardHeading icon={<Sparkles size={18} />} title="Local AI (Ollama)" />
          <div className="privacy-notice">
            <b>Zero-Cloud Local AI:</b> When enabled, prompt payloads talk exclusively to your local Ollama daemon at <code className="font-mono">http://127.0.0.1:11434</code>. No third-party API keys or remote servers are called.
          </div>

          <Field label="AI Provider Mode">
            <Select value={provider} onValueChange={(val: any) => setProvider(val)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="disabled">Disabled (100% Offline / Rule-based templates)</SelectItem>
                <SelectItem value="ollama-local">Local Ollama (127.0.0.1:11434)</SelectItem>
                <SelectItem value="cloud-optional" disabled>Optional Cloud Provider (Future / Flagged)</SelectItem>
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
    </div>
  );
}

// ============================================================================
// 9. PERSONALIZE CHECKLIST MODAL (RISHIK P KUMAR CONTEXT)
// ============================================================================
function PersonalizeModal({
  open,
  setOpen,
  profile,
  settings,
  refresh,
}: any) {
  const [cgpa, setCgpa] = useState(settings.officialCgpa || "7.46");
  const [hours, setHours] = useState(settings.weeklyHours || 15);
  const [learningPref, setLearningPref] = useState(
    settings.learningPreference || "Short English video tutorials and build-first learning"
  );
  const [targetRoles, setTargetRoles] = useState(
    settings.targetRoles?.join(", ") ||
      "Software Engineer, Backend Developer, Full-Stack Engineer, AI Application Developer, Startup Founder"
  );

  const handleSavePersonalization = async () => {
    await localRepository.updateSettings({
      officialCgpa: cgpa,
      weeklyHours: Number(hours),
      learningPreference: learningPref,
      targetRoles: targetRoles.split(",").map((r: string) => r.trim()).filter(Boolean),
      personalizeCompleted: true,
    });
    toast.success("CareerOS personalized for your goals!");
    setOpen(false);
    refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Personalize CareerOS Checklist</DialogTitle>
          <DialogDescription>
            Verify your educational background, placement target roles, and weekly focus budget.
          </DialogDescription>
        </DialogHeader>

        <div className="form-stack">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1.5">
            <p className="font-semibold text-slate-800">Pre-seeded Suggestions Verified:</p>
            <div className="text-slate-600 space-y-1">
              <div>✓ CMR Institute of Technology, Bengaluru (VTU) · B.E. AI & DS (2028)</div>
              <div>✓ SGPAs: 7.35, 7.90, 7.10, 7.50 · 1 backlog to clear</div>
              <div>✓ GitHub: Mr-strom · AtherNex BMSCE Winner · ET/Karnataka/RVCE hackathons</div>
            </div>
          </div>

          <div className="form-two-col">
            <Field label="Official Current CGPA">
              <Input value={cgpa} onChange={(e) => setCgpa(e.target.value)} />
            </Field>
            <Field label="Weekly Placement Prep Hours">
              <Input
                type="number"
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
              />
            </Field>
          </div>

          <Field label="Target Placement & Career Directions (Comma-separated)">
            <Input
              value={targetRoles}
              onChange={(e) => setTargetRoles(e.target.value)}
            />
          </Field>

          <Field label="Learning Preference">
            <Input
              value={learningPref}
              onChange={(e) => setLearningPref(e.target.value)}
            />
          </Field>

          <Button onClick={handleSavePersonalization} className="gold-button">
            <Check size={16} /> Confirm & Activate Profile
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================================
// DRAFT FORM & REVIEW DIALOGS
// ============================================================================
function DraftForm({
  target,
  setTarget,
  onGenerate,
  loading,
  aiMode,
}: {
  target: any;
  setTarget: any;
  onGenerate: () => void;
  loading: boolean;
  aiMode: string;
}) {
  const isAchievement = target.kind === "achievement";
  return (
    <div className="form-stack">
      <Field label="Target Company">
        <Input
          value={target.company}
          onChange={(e) => setTarget({ ...target, company: e.target.value })}
          placeholder="Target company (e.g. Amadeus)"
        />
      </Field>
      <Field label="Target Role">
        <Input
          value={target.role}
          onChange={(e) => setTarget({ ...target, role: e.target.value })}
          placeholder="Target role (e.g. Backend Intern)"
        />
      </Field>

      {!isAchievement && (
        <Field label="Draft Type">
          <Select value={target.kind} onValueChange={(kind) => setTarget({ ...target, kind })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="email">Application Email (140-190 words)</SelectItem>
              <SelectItem value="cover_letter">Cover Letter (260-340 words)</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      )}

      <div className="draft-warning">
        <CircleAlert size={16} />
        <span>
          {aiMode === "ollama-local"
            ? "Local Ollama generation uses strictly your stored profile and achievements. Review before handoff."
            : "Offline rule-based tailoring generates a verified draft from your stored proof. AI is disabled."}
        </span>
      </div>

      <Button
        disabled={!target.company || !target.role || loading}
        onClick={onGenerate}
        className="dark-button"
      >
        {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
        {isAchievement ? "Generate Achievement Wording" : "Generate Reviewable Draft"}
      </Button>
    </div>
  );
}

function DraftReview({
  draft,
  onSave,
}: {
  draft: any;
  onSave: (content: string, subject: string) => void;
}) {
  const [content, setContent] = useState(draft.content);
  const [subject, setSubject] = useState(draft.subject || "");
  const reviewed = draft.status === "reviewed";

  const handleOpenGmail = () => {
    if (
      !window.confirm(
        "Open a Gmail compose tab with this reviewed draft? CareerOS will NOT send any email automatically."
      )
    ) {
      return;
    }
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=&su=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(content)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Review {draft.kind.replace("_", " ")} Draft</DialogTitle>
        <DialogDescription>
          Generated for {draft.company} · {draft.role}. Editable and not sent automatically.
        </DialogDescription>
      </DialogHeader>

      <div className="form-stack">
        {draft.kind !== "achievement" && (
          <Field label="Subject">
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </Field>
        )}

        <Field label={draft.kind === "achievement" ? "Suggested Achievement Phrasing" : "Draft Content"}>
          <Textarea
            className="draft-editor"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </Field>

        <div className="review-actions">
          <Button onClick={() => onSave(content, subject)} className="dark-button">
            <Check size={16} /> {reviewed ? "Save Reviewed Changes" : "Mark as Reviewed"}
          </Button>

          {draft.kind === "email" && reviewed && (
            <Button onClick={handleOpenGmail} className="gold-button">
              <Send size={16} /> Open in Gmail Compose
            </Button>
          )}
        </div>

        {draft.kind === "email" && (
          <p className="form-hint">
            The Gmail button opens a pre-filled browser compose tab upon confirmation. Requires internet access. No email is sent by CareerOS.
          </p>
        )}
      </div>
    </>
  );
}

// ============================================================================
// CRUD MODALS
// ============================================================================
function MilestoneDialog({ open, setOpen, onSubmit }: any) {
  const [values, setValues] = useState({
    title: "",
    description: "",
    category: "Placement",
    targetDate: "",
    sortOrder: 0,
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Roadmap Milestone</DialogTitle>
          <DialogDescription>Create an outcome that your tasks move forward.</DialogDescription>
        </DialogHeader>
        <div className="form-stack">
          <Field label="Milestone">
            <Input
              value={values.title}
              onChange={(e) => setValues({ ...values, title: e.target.value })}
              placeholder="e.g. Master Graph & Dynamic Programming Patterns"
            />
          </Field>
          <Field label="Category">
            <Input
              value={values.category}
              onChange={(e) => setValues({ ...values, category: e.target.value })}
            />
          </Field>
          <Field label="Target Date">
            <Input
              type="date"
              value={values.targetDate}
              onChange={(e) => setValues({ ...values, targetDate: e.target.value })}
            />
          </Field>
          <Field label="Definition of Done">
            <Textarea
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
            />
          </Field>
          <Button
            disabled={!values.title}
            onClick={() =>
              onSubmit({
                ...values,
                description: values.description || null,
                targetDate: values.targetDate ? new Date(values.targetDate).toISOString() : null,
                status: "not_started",
                progress: 0,
              })
            }
            className="gold-button"
          >
            Add Milestone
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TaskDialog({ open, setOpen, milestones, onSubmit }: any) {
  const [values, setValues] = useState({
    title: "",
    description: "",
    priority: "medium",
    milestoneId: "none",
    dueDate: "",
    isTodayFocus: true,
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Task</DialogTitle>
          <DialogDescription>Actionable task with clear deliverables.</DialogDescription>
        </DialogHeader>
        <div className="form-stack">
          <Field label="Task Title">
            <Input
              value={values.title}
              onChange={(e) => setValues({ ...values, title: e.target.value })}
              placeholder="e.g. Solve 3 sliding-window problems"
            />
          </Field>
          <Field label="Roadmap Milestone">
            <Select
              value={values.milestoneId}
              onValueChange={(milestoneId) => setValues({ ...values, milestoneId })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Not linked yet</SelectItem>
                {milestones.map((m: any) => (
                  <SelectItem value={String(m.id)} key={m.id}>
                    {m.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="form-two-col">
            <Field label="Due Date">
              <Input
                type="date"
                value={values.dueDate}
                onChange={(e) => setValues({ ...values, dueDate: e.target.value })}
              />
            </Field>
            <Field label="Priority">
              <Select
                value={values.priority}
                onValueChange={(priority) => setValues({ ...values, priority })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Notes">
            <Textarea
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
            />
          </Field>
          <Button
            disabled={!values.title}
            onClick={() =>
              onSubmit({
                title: values.title,
                description: values.description || null,
                priority: values.priority,
                status: "todo",
                milestoneId: values.milestoneId === "none" ? null : Number(values.milestoneId),
                dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : null,
                isTodayFocus: values.isTodayFocus,
              })
            }
            className="gold-button"
          >
            Add Task
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ApplicationDialog({ open, setOpen, onSubmit }: any) {
  const [values, setValues] = useState({
    company: "",
    role: "",
    location: "Bengaluru, India",
    status: "applied",
    deadline: "",
    notes: "",
    contactEmail: "",
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Target Company</DialogTitle>
          <DialogDescription>Track opportunities before deadlines pass.</DialogDescription>
        </DialogHeader>
        <div className="form-stack">
          <div className="form-two-col">
            <Field label="Company">
              <Input
                value={values.company}
                onChange={(e) => setValues({ ...values, company: e.target.value })}
              />
            </Field>
            <Field label="Role">
              <Input
                value={values.role}
                onChange={(e) => setValues({ ...values, role: e.target.value })}
              />
            </Field>
          </div>
          <div className="form-two-col">
            <Field label="Location">
              <Input
                value={values.location}
                onChange={(e) => setValues({ ...values, location: e.target.value })}
              />
            </Field>
            <Field label="Deadline">
              <Input
                type="date"
                value={values.deadline}
                onChange={(e) => setValues({ ...values, deadline: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Status">
            <Select
              value={values.status}
              onValueChange={(status) => setValues({ ...values, status })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(columnMeta).map(([val, item]) => (
                  <SelectItem value={val} key={val}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Notes">
            <Textarea
              value={values.notes}
              onChange={(e) => setValues({ ...values, notes: e.target.value })}
              placeholder="Eligibility criteria, test patterns, contact email..."
            />
          </Field>
          <Button
            disabled={!values.company || !values.role}
            onClick={() =>
              onSubmit({
                ...values,
                deadline: values.deadline ? new Date(values.deadline).toISOString() : null,
              })
            }
            className="gold-button"
          >
            Add to Pipeline
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AchievementDialog({ open, setOpen, onSubmit }: any) {
  const [values, setValues] = useState({
    title: "",
    organization: "",
    type: "hackathon_win",
    achievedAt: "",
    description: "",
    impact: "",
    skillsJson: '["Python", "TypeScript"]',
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Capture Career Proof</DialogTitle>
          <DialogDescription>Record the specifics that make your achievement credible.</DialogDescription>
        </DialogHeader>
        <div className="form-stack">
          <Field label="Achievement Title">
            <Input
              value={values.title}
              onChange={(e) => setValues({ ...values, title: e.target.value })}
              placeholder="e.g. AtherNex BMSCE Hackathon Winner"
            />
          </Field>
          <div className="form-two-col">
            <Field label="Organization / Event">
              <Input
                value={values.organization}
                onChange={(e) => setValues({ ...values, organization: e.target.value })}
              />
            </Field>
            <Field label="Type">
              <Select
                value={values.type}
                onValueChange={(type) => setValues({ ...values, type })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hackathon_win">Hackathon Win</SelectItem>
                  <SelectItem value="hackathon_participation">Hackathon Participation</SelectItem>
                  <SelectItem value="certificate">Certificate</SelectItem>
                  <SelectItem value="project">Flagship Project</SelectItem>
                  <SelectItem value="leadership">Leadership</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Date">
            <Input
              type="date"
              value={values.achievedAt}
              onChange={(e) => setValues({ ...values, achievedAt: e.target.value })}
            />
          </Field>
          <Field label="What did you build/contribute?">
            <Textarea
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
            />
          </Field>
          <Field label="Outcome or Impact">
            <Textarea
              value={values.impact}
              onChange={(e) => setValues({ ...values, impact: e.target.value })}
            />
          </Field>
          <Button
            disabled={!values.title}
            onClick={() =>
              onSubmit({
                ...values,
                achievedAt: values.achievedAt ? new Date(values.achievedAt).toISOString() : null,
              })
            }
            className="gold-button"
          >
            Save Proof Record
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================================
// SHARED UI HELPER COMPONENTS
// ============================================================================
function PageTitle({ eyebrow, title, description, action }: any) {
  return (
    <header className="page-title">
      <div>
        <p className="eyebrow">{eyebrow}</p>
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

function MetricCard({ icon, label, value, detail, tone }: any) {
  return (
    <article className={`metric-card ${tone}`}>
      <div className="metric-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function Field({ label, children }: any) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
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
      <Loader2 className="animate-spin" size={28} />
      <span>Loading private workspace...</span>
    </div>
  );
}
