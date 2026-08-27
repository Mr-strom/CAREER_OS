import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { localRepository, calculatePlacementReadiness } from "@/lib/repository";
import {
  CareerTrack,
  CompanyResearchNote,
  DashboardData,
  DefinitionOfDoneItem,
  LearningResource,
  ValidationCycle,
  ValidationCycleCategory,
  ValidationCycleStage,
} from "@/lib/types";
import { toast } from "sonner";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  ExternalLink,
  Flame,
  Gauge,
  GraduationCap,
  HelpCircle,
  Layers,
  Lightbulb,
  ListChecks,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Video,
} from "lucide-react";

interface CareerPlanProps {
  data: DashboardData;
  onRefresh: () => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  python: "Python Core & Scripting",
  dsa_arrays_strings: "DSA: Arrays & Strings",
  dsa_linked_lists: "DSA: Linked Lists",
  dsa_trees_graphs: "DSA: Trees & Graphs",
  dsa_dp: "DSA: Dynamic Programming",
  sql_databases: "SQL & Relational Databases",
  ml_fundamentals: "ML Fundamentals & Scikit-Learn",
  deep_learning_basics: "Deep Learning Basics",
  backend_api: "Backend, REST & FastAPI/Node",
  system_design: "Basic System Design & Caching",
  resume: "Résumé Positioning & ATS Proof",
  interview_prep: "Mock Interviews & Behavioral",
  academics: "VTU Academic Curriculum & Backlogs",
  applied_ai: "Applied AI & Local LLM Tooling",
};

const STAGE_ORDER: ValidationCycleStage[] = [
  "learn",
  "test_1",
  "review",
  "test_2",
  "evidence",
  "definition_of_done",
  "complete",
];

const STAGE_LABELS: Record<ValidationCycleStage, string> = {
  learn: "1. Learn",
  test_1: "2. Test 1 (Diagnostic)",
  review: "3. Review (Mistakes)",
  test_2: "4. Test 2 (Mastery)",
  evidence: "5. Evidence (Proof)",
  definition_of_done: "6. Definition of Done",
  complete: "7. Complete & Verified",
};

export default function CareerPlan({ data, onRefresh }: CareerPlanProps) {
  const [activeTab, setActiveTab] = useState<"tracks" | "cycles" | "resources" | "research" | "readiness">("cycles");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [cycleDialogOpen, setCycleDialogOpen] = useState(false);
  const [companyDialogOpen, setCompanyDialogOpen] = useState(false);
  const [editingCycle, setEditingCycle] = useState<ValidationCycle | null>(null);

  // New Cycle form state
  const [newCycleCategory, setNewCycleCategory] = useState<ValidationCycleCategory>("dsa_arrays_strings");
  const [newCycleTitle, setNewCycleTitle] = useState("");
  const [newCycleTrackId, setNewCycleTrackId] = useState("2");
  const [newCycleLearnNotes, setNewCycleLearnNotes] = useState("");
  const [newCycleEvidenceSummary, setNewCycleEvidenceSummary] = useState("");
  const [newCycleEvidenceUrl, setNewCycleEvidenceUrl] = useState("");

  // New Company form state
  const [newCompanyName, setNewCompanyName] = useState("");
  const [newCompanyRole, setNewCompanyRole] = useState("");
  const [newCompanyUrl, setNewCompanyUrl] = useState("");
  const [newCompanyCgpaNotes, setNewCompanyCgpaNotes] = useState("");
  const [newCompanyBatch, setNewCompanyBatch] = useState("2028 batch");
  const [newCompanyConfidence, setNewCompanyConfidence] = useState<"low" | "medium" | "high">("medium");
  const [newCompanyNotes, setNewCompanyNotes] = useState("");
  const [newCompanySourceVerified, setNewCompanySourceVerified] = useState(false);

  const tracks = data.tracks || [];
  const cycles = data.cycles || [];
  const resources = data.resources || [];
  const companyNotes = data.companyNotes || [];
  const readiness = calculatePlacementReadiness(data);

  const filteredCycles =
    selectedCategory === "all" ? cycles : cycles.filter((c) => c.category === selectedCategory);

  const handleSaveCycle = async () => {
    if (!newCycleTitle.trim()) {
      toast.error("Please enter a validation cycle title.");
      return;
    }

    const defaultDod: DefinitionOfDoneItem[] = [
      { id: "1", label: "Read / watched core conceptual material", completed: true },
      { id: "2", label: "Completed diagnostic self-test", completed: false },
      { id: "3", label: "Analyzed mistake log and resolved edge cases", completed: false },
      { id: "4", label: "Demonstrated working code or verified proof", completed: false },
    ];

    try {
      if (editingCycle) {
        await localRepository.updateValidationCycle(editingCycle.id, {
          title: newCycleTitle,
          category: newCycleCategory,
          trackId: Number(newCycleTrackId),
          learnNotes: newCycleLearnNotes,
          evidenceSummary: newCycleEvidenceSummary,
          evidenceUrl: newCycleEvidenceUrl,
        });
        toast.success("Validation cycle updated.");
      } else {
        await localRepository.createValidationCycle({
          trackId: Number(newCycleTrackId),
          category: newCycleCategory,
          title: newCycleTitle,
          stage: "learn",
          learnNotes: newCycleLearnNotes,
          evidenceSummary: newCycleEvidenceSummary,
          evidenceUrl: newCycleEvidenceUrl,
          definitionOfDoneJson: JSON.stringify(defaultDod),
          status: "in_progress",
          confidenceLevel: "medium",
        });
        toast.success("Validation cycle created.");
      }

      setCycleDialogOpen(false);
      setEditingCycle(null);
      setNewCycleTitle("");
      setNewCycleLearnNotes("");
      setNewCycleEvidenceSummary("");
      setNewCycleEvidenceUrl("");
      onRefresh();
    } catch (err: any) {
      toast.error(`Error saving cycle: ${err?.message || String(err)}`);
    }
  };

  const handleAdvanceStage = async (cycle: ValidationCycle) => {
    const currentIndex = STAGE_ORDER.indexOf(cycle.stage);
    if (currentIndex < STAGE_ORDER.length - 1) {
      const nextStage = STAGE_ORDER[currentIndex + 1];
      const isComplete = nextStage === "complete";
      try {
        await localRepository.updateValidationCycle(cycle.id, {
          stage: nextStage,
          status: isComplete ? "completed" : "in_progress",
        });
        toast.success(`Advanced to ${STAGE_LABELS[nextStage]}`);
        onRefresh();
      } catch (err: any) {
        toast.error("Could not advance cycle.");
      }
    }
  };

  const handleToggleDodItem = async (cycle: ValidationCycle, itemId: string) => {
    let items: DefinitionOfDoneItem[] = [];
    try {
      items = JSON.parse(cycle.definitionOfDoneJson || "[]");
    } catch {
      items = [];
    }

    const updated = items.map((i) => (i.id === itemId ? { ...i, completed: !i.completed } : i));
    try {
      await localRepository.updateValidationCycle(cycle.id, {
        definitionOfDoneJson: JSON.stringify(updated),
      });
      onRefresh();
    } catch (err) {
      toast.error("Failed to update checklist.");
    }
  };

  const handleSaveCompanyNote = async () => {
    if (!newCompanyName.trim() || !newCompanyRole.trim()) {
      toast.error("Company name and target role are required.");
      return;
    }

    try {
      await localRepository.createCompanyNote({
        company: newCompanyName.trim(),
        targetRole: newCompanyRole.trim(),
        sourceUrl: newCompanyUrl.trim() || null,
        dateChecked: new Date().toISOString().slice(0, 10),
        cgpaEligibilityNotes: newCompanyCgpaNotes.trim() || null,
        batchEligibility: newCompanyBatch.trim() || "2028 batch",
        confidence: newCompanyConfidence,
        applicationStatus: "researching",
        sourceVerified: newCompanySourceVerified,
        notes: newCompanyNotes.trim() || null,
      });

      toast.success("Source-backed company note recorded.");
      setCompanyDialogOpen(false);
      setNewCompanyName("");
      setNewCompanyRole("");
      setNewCompanyUrl("");
      setNewCompanyCgpaNotes("");
      setNewCompanyNotes("");
      setNewCompanySourceVerified(false);
      onRefresh();
    } catch (err: any) {
      toast.error(`Failed to save note: ${err?.message || String(err)}`);
    }
  };

  return (
    <div className="page-stack">
      {/* Top Banner & Header */}
      <div className="page-title">
        <div>
          <p className="eyebrow">Structured Execution · CMRIT 2028 Cohort</p>
          <h1>Career Plan Engine</h1>
          <p>
            Offline 7-stage validation cycles, 5 track allocations, source-backed company intelligence, and truthful self-assessment.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => {
              setEditingCycle(null);
              setNewCycleTitle("");
              setCycleDialogOpen(true);
            }}
            className="gold-button flex items-center gap-1.5"
          >
            <Plus size={16} />
            <span>New Validation Cycle</span>
          </Button>
          <Button
            onClick={() => setCompanyDialogOpen(true)}
            variant="outline"
            className="border-[#ded6ca] text-[#15263f] flex items-center gap-1.5"
          >
            <Building2 size={16} />
            <span>Add Company Research</span>
          </Button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex gap-2 border-b border-[#e7e0d4] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("cycles")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === "cycles"
              ? "bg-[#15263f] text-white shadow-sm"
              : "bg-white text-[#52637b] border border-[#e7e0d4] hover:bg-[#faf8f4]"
          }`}
        >
          <Layers size={15} className={activeTab === "cycles" ? "text-[#dcb159]" : ""} />
          <span>Validation Cycles ({cycles.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("tracks")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === "tracks"
              ? "bg-[#15263f] text-white shadow-sm"
              : "bg-white text-[#52637b] border border-[#e7e0d4] hover:bg-[#faf8f4]"
          }`}
        >
          <Compass size={15} className={activeTab === "tracks" ? "text-[#dcb159]" : ""} />
          <span>5 Career Tracks</span>
        </button>

        <button
          onClick={() => setActiveTab("readiness")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === "readiness"
              ? "bg-[#15263f] text-white shadow-sm"
              : "bg-white text-[#52637b] border border-[#e7e0d4] hover:bg-[#faf8f4]"
          }`}
        >
          <Gauge size={15} className={activeTab === "readiness" ? "text-[#dcb159]" : ""} />
          <span>Placement Readiness ({readiness.overallPercentage}%)</span>
        </button>

        <button
          onClick={() => setActiveTab("research")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === "research"
              ? "bg-[#15263f] text-white shadow-sm"
              : "bg-white text-[#52637b] border border-[#e7e0d4] hover:bg-[#faf8f4]"
          }`}
        >
          <Building2 size={15} className={activeTab === "research" ? "text-[#dcb159]" : ""} />
          <span>Company Research ({companyNotes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("resources")}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === "resources"
              ? "bg-[#15263f] text-white shadow-sm"
              : "bg-white text-[#52637b] border border-[#e7e0d4] hover:bg-[#faf8f4]"
          }`}
        >
          <BookOpen size={15} className={activeTab === "resources" ? "text-[#dcb159]" : ""} />
          <span>Learning Hub ({resources.length})</span>
        </button>
      </div>

      {/* 1. VALIDATION CYCLES VIEW */}
      {activeTab === "cycles" && (
        <div className="space-y-4">
          {/* Category Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border shrink-0 ${
                selectedCategory === "all"
                  ? "bg-[#c8963c] text-[#17263f] font-bold border-[#c8963c]"
                  : "bg-white text-[#52637b] border-[#ded6ca] hover:bg-[#faf8f4]"
              }`}
            >
              All Categories
            </button>
            {Object.entries(CATEGORY_LABELS).map(([catKey, catLabel]) => {
              const count = cycles.filter((c) => c.category === catKey).length;
              return (
                <button
                  key={catKey}
                  onClick={() => setSelectedCategory(catKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border shrink-0 flex items-center gap-1.5 ${
                    selectedCategory === catKey
                      ? "bg-[#15263f] text-white border-[#15263f]"
                      : "bg-white text-[#52637b] border-[#ded6ca] hover:bg-[#faf8f4]"
                  }`}
                >
                  <span>{catLabel}</span>
                  {count > 0 && (
                    <Badge className="bg-[#ede8df] text-[#44546b] border-0 text-[10px] px-1 py-0 h-4">
                      {count}
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>

          {/* Validation Cycles Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCycles.length === 0 ? (
              <div className="col-span-2 p-10 bg-white border border-dashed border-[#ded6ca] rounded-2xl text-center">
                <Layers size={32} className="mx-auto text-[#c8963c] mb-2" />
                <h3 className="text-base font-bold text-[#15263f]">No Validation Cycles Found</h3>
                <p className="text-xs text-[#788294] max-w-md mx-auto mt-1 mb-4">
                  Create a structured 7-stage validation cycle to turn learning into verified technical evidence.
                </p>
                <Button
                  onClick={() => {
                    setEditingCycle(null);
                    setCycleDialogOpen(true);
                  }}
                  className="gold-button"
                  size="sm"
                >
                  Create Validation Cycle
                </Button>
              </div>
            ) : (
              filteredCycles.map((cycle) => {
                let dodItems: DefinitionOfDoneItem[] = [];
                try {
                  dodItems = JSON.parse(cycle.definitionOfDoneJson || "[]");
                } catch {
                  dodItems = [];
                }
                const completedCount = dodItems.filter((i) => i.completed).length;
                const stageIdx = STAGE_ORDER.indexOf(cycle.stage);
                const progressPct = Math.round(((stageIdx + 1) / STAGE_ORDER.length) * 100);

                return (
                  <div
                    key={cycle.id}
                    className="p-5 bg-white border border-[#e7e0d4] rounded-2xl shadow-sm flex flex-col justify-between gap-4 relative overflow-hidden"
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex items-center justify-between mb-2">
                        <Badge className="bg-[#f0ece1] text-[#79643d] border-0 text-[10px] font-mono">
                          {CATEGORY_LABELS[cycle.category] || cycle.category}
                        </Badge>
                        <Badge
                          className={`text-[10px] border-0 ${
                            cycle.status === "completed"
                              ? "bg-[#e6f6ee] text-[#1b734e]"
                              : "bg-[#fff8eb] text-[#a26b16]"
                          }`}
                        >
                          {cycle.status === "completed" ? "Verified Mastery" : STAGE_LABELS[cycle.stage]}
                        </Badge>
                      </div>

                      <h3 className="text-base font-bold text-[#15263f] mb-1">{cycle.title}</h3>

                      {cycle.learnNotes && (
                        <p className="text-xs text-[#657084] leading-relaxed mb-3">{cycle.learnNotes}</p>
                      )}

                      {/* 7-Stage Visual Stepper */}
                      <div className="my-3 space-y-1.5">
                        <div className="flex justify-between text-[10px] font-mono text-[#788294]">
                          <span>Workflow: {STAGE_LABELS[cycle.stage]}</span>
                          <span>{progressPct}% Done</span>
                        </div>
                        <Progress value={progressPct} className="h-1.5 bg-[#eee8df]" />
                      </div>

                      {/* Diagnostic Scores & Evidence */}
                      <div className="grid grid-cols-2 gap-2 my-2 text-[11px] p-2.5 bg-[#faf8f4] rounded-xl border border-[#ece4d8]">
                        <div>
                          <span className="text-[#8892a4] block text-[10px]">Test 1 (Diagnostic):</span>
                          <b className="text-[#15263f]">{cycle.test1Score || "Pending self-test"}</b>
                        </div>
                        <div>
                          <span className="text-[#8892a4] block text-[10px]">Test 2 (Mastery):</span>
                          <b className="text-[#15263f]">{cycle.test2Score || "Pending mastery test"}</b>
                        </div>
                      </div>

                      {/* Definition of Done Checklist */}
                      {dodItems.length > 0 && (
                        <div className="mt-3 space-y-1.5">
                          <span className="text-[11px] font-bold text-[#44546b] flex items-center gap-1">
                            <ListChecks size={13} className="text-[#c8963c]" />
                            Definition of Done ({completedCount}/{dodItems.length})
                          </span>
                          <div className="space-y-1">
                            {dodItems.map((item) => (
                              <label
                                key={item.id}
                                className="flex items-start gap-2 text-[11px] text-[#556176] cursor-pointer hover:text-[#15263f]"
                              >
                                <Checkbox
                                  checked={item.completed}
                                  onCheckedChange={() => handleToggleDodItem(cycle, item.id)}
                                  className="mt-0.5"
                                />
                                <span className={item.completed ? "line-through text-[#94a0b2]" : ""}>
                                  {item.label}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Evidence Link */}
                      {cycle.evidenceUrl && (
                        <div className="mt-3 text-[11px] text-[#2d5d9b] flex items-center gap-1.5">
                          <ExternalLink size={12} />
                          <a
                            href={cycle.evidenceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline font-mono truncate"
                          >
                            {cycle.evidenceUrl}
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Bottom Actions */}
                    <div className="flex items-center justify-between pt-3 border-t border-[#eee8de] mt-2">
                      <button
                        onClick={async () => {
                          if (confirm("Delete this validation cycle?")) {
                            await localRepository.deleteValidationCycle(cycle.id);
                            onRefresh();
                          }
                        }}
                        className="text-[#a23838] hover:text-[#c44] text-[11px] flex items-center gap-1"
                      >
                        <Trash2 size={13} />
                        <span>Delete</span>
                      </button>

                      {cycle.stage !== "complete" && (
                        <Button
                          size="sm"
                          onClick={() => handleAdvanceStage(cycle)}
                          className="bg-[#15263f] hover:bg-[#203a5c] text-white text-xs h-7 px-3 flex items-center gap-1"
                        >
                          <span>Advance Stage</span>
                          <ArrowRight size={13} />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 2. 5 CAREER TRACKS VIEW */}
      {activeTab === "tracks" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tracks.map((track) => {
              const trackCycles = cycles.filter((c) => c.trackId === track.id);
              const completedCount = trackCycles.filter((c) => c.status === "completed").length;

              return (
                <div
                  key={track.id}
                  className="p-5 bg-white border border-[#e7e0d4] rounded-2xl shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[10px] uppercase text-[#c8963c] font-bold tracking-wider">
                        Track {track.sortOrder}
                      </span>
                      <Badge className="bg-[#faf8f4] text-[#6d7584] border-[#e7e0d4] text-[10px]">
                        {track.targetWeeklyHours}h / week target
                      </Badge>
                    </div>

                    <h3 className="text-base font-bold text-[#15263f] mb-1">{track.name}</h3>
                    <p className="text-xs text-[#657084] leading-relaxed mb-4">{track.description}</p>

                    <div className="p-3 bg-[#faf8f4] rounded-xl border border-[#ece4d8] space-y-2">
                      <div className="flex justify-between text-xs font-semibold text-[#15263f]">
                        <span>Validation Cycles</span>
                        <span>
                          {completedCount} / {trackCycles.length} Completed
                        </span>
                      </div>
                      <Progress
                        value={trackCycles.length ? Math.round((completedCount / trackCycles.length) * 100) : 0}
                        className="h-1.5 bg-[#eee8df]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#eee8de] flex justify-between items-center text-xs text-[#6d7584]">
                    <span>Focus Priority: High</span>
                    <button
                      onClick={() => {
                        setNewCycleTrackId(String(track.id));
                        setActiveTab("cycles");
                        setCycleDialogOpen(true);
                      }}
                      className="text-[#c8963c] hover:underline font-semibold flex items-center gap-1"
                    >
                      <span>+ Add Cycle</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. PLACEMENT READINESS SELF-ASSESSMENT */}
      {activeTab === "readiness" && (
        <div className="space-y-6">
          <div className="p-6 bg-linear-to-br from-[#16263e] to-[#203a5c] text-white rounded-2xl shadow-md border border-[#c8963c]/30">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-mono text-xs text-[#dcb159] uppercase tracking-wider block mb-1">
                  Transparent Self-Assessment
                </span>
                <h2 className="text-2xl font-bold font-serif">Personal Placement Readiness Score</h2>
                <p className="text-xs text-[#ccd7e6] max-w-xl mt-1 leading-relaxed">
                  Based strictly on self-reported semester SGPAs, completed validation cycles, verified hackathons, and repository proof. No unverifiable predictions or fabricated algorithms.
                </p>
              </div>

              <div className="text-center p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/20 min-w-24">
                <span className="text-3xl font-mono font-bold text-[#dcb159]">
                  {readiness.overallPercentage}%
                </span>
                <small className="block text-[10px] text-[#ccd7e6] mt-0.5">Overall Readiness</small>
              </div>
            </div>

            {/* Score Breakdown Bars */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mt-6 pt-4 border-t border-white/15">
              {readiness.breakdown.map((item, idx) => (
                <div key={idx} className="p-3 bg-white/5 rounded-xl border border-white/10">
                  <div className="flex justify-between text-xs font-mono text-[#dcb159] mb-1">
                    <span>{item.category.split(" ")[0]}</span>
                    <span>
                      {item.score}/{item.maxScore}
                    </span>
                  </div>
                  <Progress
                    value={Math.round((item.score / item.maxScore) * 100)}
                    className="h-1 bg-white/20"
                  />
                  <p className="text-[10px] text-[#b8c6d8] mt-2 leading-tight">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actionable Self-Improvement Recommendations */}
          <div className="p-5 bg-white border border-[#e7e0d4] rounded-2xl space-y-3">
            <h3 className="text-sm font-bold text-[#15263f] flex items-center gap-2">
              <Lightbulb size={16} className="text-[#c8963c]" />
              <span>Recommended Next Moves to Elevate Placement Readiness</span>
            </h3>

            <div className="space-y-2">
              {readiness.recommendations.map((rec, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-[#faf8f4] border border-[#ece4d8] rounded-xl text-xs text-[#44546b] flex items-start gap-2"
                >
                  <CheckCircle2 size={15} className="text-[#20815d] shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. SOURCE-BACKED COMPANY RESEARCH */}
      {activeTab === "research" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-[#657084]">
              Strictly user-entered and source-backed company eligibility criteria. Zero unverified salary hype or false promises.
            </p>
            <Button
              onClick={() => setCompanyDialogOpen(true)}
              size="sm"
              className="gold-button flex items-center gap-1.5 text-xs"
            >
              <Plus size={14} />
              <span>Add Research Note</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {companyNotes.map((note) => (
              <div
                key={note.id}
                className="p-5 bg-white border border-[#e7e0d4] rounded-2xl shadow-sm flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-base font-bold text-[#15263f]">{note.company}</h3>
                      <p className="text-xs text-[#c8963c] font-medium">{note.targetRole}</p>
                    </div>
                    <Badge
                      className={`text-[10px] border-0 ${
                        note.sourceVerified
                          ? "bg-[#e6f6ee] text-[#1b734e]"
                          : "bg-[#f6f1e7] text-[#79643d]"
                      }`}
                    >
                      {note.sourceVerified ? "✓ Source Verified" : "Self Note"}
                    </Badge>
                  </div>

                  {note.cgpaEligibilityNotes && (
                    <div className="my-2 p-2.5 bg-[#faf8f4] rounded-xl border border-[#ece4d8] text-xs text-[#556176]">
                      <b className="text-[10px] uppercase font-mono text-[#8892a4] block">Eligibility / Cutoff Note:</b>
                      {note.cgpaEligibilityNotes}
                    </div>
                  )}

                  {note.notes && (
                    <p className="text-xs text-[#657084] leading-relaxed mt-2">{note.notes}</p>
                  )}

                  {note.sourceUrl && (
                    <div className="mt-2 text-[11px] text-[#2d5d9b] flex items-center gap-1.5">
                      <ExternalLink size={12} />
                      <a
                        href={note.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:underline font-mono truncate"
                      >
                        {note.sourceUrl}
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-[#eee8de] text-[11px] text-[#8892a4]">
                  <span>Checked: {note.dateChecked}</span>
                  <button
                    onClick={async () => {
                      if (confirm("Delete this company research note?")) {
                        await localRepository.deleteCompanyNote(note.id);
                        onRefresh();
                      }
                    }}
                    className="text-[#a23838] hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. LEARNING RESOURCES HUB */}
      {activeTab === "resources" && (
        <div className="space-y-4">
          <p className="text-xs text-[#657084]">
            Curated build-first tutorials and short English concept walkthroughs matched to your preferred learning style.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {resources.map((res) => (
              <div
                key={res.id}
                className="p-4 bg-white border border-[#e7e0d4] rounded-xl shadow-sm flex items-start gap-3 justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-[#f6f1e7] text-[#a67624] rounded-lg mt-0.5">
                    {res.type === "video" ? <Video size={16} /> : <BookOpen size={16} />}
                  </div>
                  <div>
                    <Badge className="bg-[#ede8df] text-[#556176] border-0 text-[9px] mb-1">
                      {CATEGORY_LABELS[res.category] || res.category} · ~{res.estimatedMinutes}m
                    </Badge>
                    <h4 className="text-xs font-bold text-[#15263f]">{res.title}</h4>
                    {res.notes && <p className="text-[11px] text-[#788294] mt-0.5">{res.notes}</p>}
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[#2d5d9b] hover:underline font-mono mt-1.5 flex items-center gap-1"
                    >
                      <span>Open Material</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREATE VALIDATION CYCLE DIALOG */}
      <Dialog open={cycleDialogOpen} onOpenChange={setCycleDialogOpen}>
        <DialogContent className="max-w-md bg-[#fffdf9] border-[#e7e0d4] text-[#19253a]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold font-serif text-[#15263f]">
              {editingCycle ? "Edit Validation Cycle" : "New 7-Stage Validation Cycle"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#657084]">
              Configure a verifiable learning milestone with a clear Definition of Done.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div>
              <Label className="text-xs font-semibold text-[#44546b]">Subject Category</Label>
              <Select
                value={newCycleCategory}
                onValueChange={(val) => setNewCycleCategory(val as ValidationCycleCategory)}
              >
                <SelectTrigger className="bg-white border-[#ded6ca] text-xs mt-1">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                    <SelectItem key={k} value={k} className="text-xs">
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#44546b]">Cycle Title</Label>
              <Input
                value={newCycleTitle}
                onChange={(e) => setNewCycleTitle(e.target.value)}
                placeholder="e.g. Graph BFS/DFS & Topological Sort Mastery"
                className="bg-white border-[#ded6ca] text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#44546b]">Learning Notes / Key Concepts</Label>
              <Textarea
                value={newCycleLearnNotes}
                onChange={(e) => setNewCycleLearnNotes(e.target.value)}
                placeholder="Outline core algorithmic patterns and standard edge cases..."
                className="bg-white border-[#ded6ca] text-xs mt-1 min-h-[70px]"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#44546b]">Evidence Link / GitHub Repo (Optional)</Label>
              <Input
                value={newCycleEvidenceUrl}
                onChange={(e) => setNewCycleEvidenceUrl(e.target.value)}
                placeholder="https://github.com/Mr-strom/..."
                className="bg-white border-[#ded6ca] text-xs mt-1 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#eee8de]">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCycleDialogOpen(false)}
              className="border-[#ded6ca] text-xs"
            >
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveCycle} className="gold-button text-xs font-bold">
              Save Cycle
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* CREATE COMPANY RESEARCH DIALOG */}
      <Dialog open={companyDialogOpen} onOpenChange={setCompanyDialogOpen}>
        <DialogContent className="max-w-md bg-[#fffdf9] border-[#e7e0d4] text-[#19253a]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold font-serif text-[#15263f]">
              Source-Backed Company Intelligence
            </DialogTitle>
            <DialogDescription className="text-xs text-[#657084]">
              Record verifiable company requirements, campus drive eligibility notes, and primary sources.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs font-semibold text-[#44546b]">Company Name</Label>
                <Input
                  value={newCompanyName}
                  onChange={(e) => setNewCompanyName(e.target.value)}
                  placeholder="e.g. Amadeus, Target"
                  className="bg-white border-[#ded6ca] text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-[#44546b]">Target Role</Label>
                <Input
                  value={newCompanyRole}
                  onChange={(e) => setNewCompanyRole(e.target.value)}
                  placeholder="e.g. Software Engineer Intern"
                  className="bg-white border-[#ded6ca] text-xs mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#44546b]">Source URL / Job Posting Link</Label>
              <Input
                value={newCompanyUrl}
                onChange={(e) => setNewCompanyUrl(e.target.value)}
                placeholder="https://careers.company.com/..."
                className="bg-white border-[#ded6ca] text-xs mt-1 font-mono"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#44546b]">Self-Entered CGPA / Cutoff Note</Label>
              <Input
                value={newCompanyCgpaNotes}
                onChange={(e) => setNewCompanyCgpaNotes(e.target.value)}
                placeholder="e.g. 7.5+ CGPA required; 0 active backlogs"
                className="bg-white border-[#ded6ca] text-xs mt-1"
              />
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#44546b]">Preparation & Focus Notes</Label>
              <Textarea
                value={newCompanyNotes}
                onChange={(e) => setNewCompanyNotes(e.target.value)}
                placeholder="Online test structure, SQL focus, system design topics..."
                className="bg-white border-[#ded6ca] text-xs mt-1 min-h-[60px]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#20815d] font-semibold cursor-pointer pt-1">
              <Checkbox
                checked={newCompanySourceVerified}
                onCheckedChange={(c) => setNewCompanySourceVerified(Boolean(c))}
              />
              I verified this from an official job posting or campus portal
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#eee8de]">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCompanyDialogOpen(false)}
              className="border-[#ded6ca] text-xs"
            >
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveCompanyNote} className="gold-button text-xs font-bold">
              Save Company Intelligence
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
