import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { CareerProfile } from "@/lib/types";
import { localRepository } from "@/lib/repository";
import { toast } from "sonner";
import {
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  GraduationCap,
  Award,
  Github,
  Sliders,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

interface OnboardingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: CareerProfile | null;
  onSaved: (profile: CareerProfile) => void;
}

export default function OnboardingModal({
  open,
  onOpenChange,
  profile,
  onSaved,
}: OnboardingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Suggested pre-fills with explicit verification toggles (All default to unverified)
  const [verifiedCollege, setVerifiedCollege] = useState(false);
  const [college, setCollege] = useState(
    profile?.college || "CMR Institute of Technology, Bengaluru (VTU-affiliated)"
  );
  const [branch, setBranch] = useState(
    profile?.branch || "Artificial Intelligence and Data Science (A.I.D.S.)"
  );
  const [gradYear, setGradYear] = useState(profile?.gradYear || 2028);

  // SGPAs
  const [sgpa1, setSgpa1] = useState("7.35");
  const [sgpa2, setSgpa2] = useState("7.90");
  const [sgpa3, setSgpa3] = useState("7.10");
  const [sgpa4, setSgpa4] = useState("7.50");
  const [backlogs, setBacklogs] = useState(profile?.backlogsCount ?? 1);
  const [verifiedSgpa, setVerifiedSgpa] = useState(false);

  // Mandatory user-entered fields (NOT pre-filled as facts)
  const [fullName, setFullName] = useState(profile?.fullName || "Rishik P Kumar");
  const [email, setEmail] = useState(profile?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedinUrl || "");
  const [officialCgpa, setOfficialCgpa] = useState("");

  // Evidence items
  const [verifiedGithub, setVerifiedGithub] = useState(false);
  const [githubUrl, setGithubUrl] = useState(profile?.githubUrl || "https://github.com/Mr-strom");

  const [verifiedAtherNex, setVerifiedAtherNex] = useState(false);
  const [verifiedEtHackathon, setVerifiedEtHackathon] = useState(false);
  const [verifiedDatathon, setVerifiedDatathon] = useState(false);
  const [verifiedRvce, setVerifiedRvce] = useState(false);

  // Directions & Availability
  const [weekdayHours, setWeekdayHours] = useState(profile?.weekdayHours || 4);
  const [weekendHours, setWeekendHours] = useState(profile?.weekendHours || 4);
  const [learningStyle, setLearningStyle] = useState(
    profile?.learningStyle || "Short English videos and build-first practice"
  );
  const [directions, setDirections] = useState<string[]>([
    "Software Engineering",
    "Backend & Full-Stack",
    "AI Applications",
    "Data & ML Exploration",
    "Startup Building",
  ]);

  const toggleDirection = (dir: string) => {
    if (directions.includes(dir)) {
      setDirections(directions.filter((d) => d !== dir));
    } else {
      setDirections([...directions, dir]);
    }
  };

  const handleComplete = async () => {
    const sgpasArray = [
      { sem: 1, sgpa: parseFloat(sgpa1) || 7.35, verified: verifiedSgpa },
      { sem: 2, sgpa: parseFloat(sgpa2) || 7.90, verified: verifiedSgpa },
      { sem: 3, sgpa: parseFloat(sgpa3) || 7.10, verified: verifiedSgpa },
      { sem: 4, sgpa: parseFloat(sgpa4) || 7.50, verified: verifiedSgpa },
    ];

    const verifiedItems = {
      college: verifiedCollege,
      sgpas: verifiedSgpa,
      github: verifiedGithub,
      athernexWin: verifiedAtherNex,
      etHackathon: verifiedEtHackathon,
      karnatakaDatathon: verifiedDatathon,
      rvceHackathon: verifiedRvce,
    };

    const updatedProfileData: Partial<CareerProfile> = {
      fullName,
      email: email.trim(),
      phone: phone.trim() || null,
      linkedinUrl: linkedinUrl.trim() || null,
      githubUrl: githubUrl.trim() || null,
      college,
      branch,
      gradYear: Number(gradYear),
      sgpasJson: JSON.stringify(sgpasArray),
      backlogsCount: Number(backlogs),
      weekdayHours: Number(weekdayHours),
      weekendHours: Number(weekendHours),
      learningStyle,
      directionsJson: JSON.stringify(directions),
      verifiedItemsJson: JSON.stringify(verifiedItems),
      evidenceStatus: verifiedSgpa && verifiedCollege ? "verified-by-user" : "unverified",
      headline: `B.E. AI & Data Science (CMRIT 2028) · Backend & AI Applications Builder`,
      education: `B.E. in Artificial Intelligence & Data Science, ${college} · Expected Graduation: ${gradYear}\nSemester SGPAs: Sem 1: ${sgpa1} | Sem 2: ${sgpa2} | Sem 3: ${sgpa3} | Sem 4: ${sgpa4} · Ongoing backlogs: ${backlogs}`,
    };

    try {
      const saved = await localRepository.saveProfile(updatedProfileData);

      // Update matching achievements based on explicit user verification
      const allAchievements = await localRepository.getAchievements();
      for (const a of allAchievements) {
        let isVerified = false;
        if (a.title.includes("AtherNex")) isVerified = verifiedAtherNex;
        else if (a.title.includes("ET Hackathon") || a.title.includes("Economic Times")) isVerified = verifiedEtHackathon;
        else if (a.title.includes("Datathon")) isVerified = verifiedDatathon;
        else if (a.title.includes("RVCE")) isVerified = verifiedRvce;

        await localRepository.updateAchievement(a.id, {
          evidenceState: isVerified ? "verified-by-user" : "unverified",
          verifiedByUser: isVerified,
          includedInResume: isVerified,
          includedInAi: isVerified,
        });
      }

      await localRepository.updateSettings({
        onboardingCompleted: true,
        personalizeCompleted: true,
        officialCgpa: officialCgpa.trim(),
        weeklyHours: Number(weekdayHours) * 5 + Number(weekendHours) * 2,
        learningPreference: learningStyle,
        targetRoles: directions,
      });

      onSaved(saved);
      onOpenChange(false);
      toast.success("Profile verified and saved locally. All data remains 100% private.");
    } catch (err: any) {
      toast.error(`Save failed: ${err?.message || String(err)}`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#fffdf9] border-[#e7e0d4] text-[#19253a] max-h-[90vh] overflow-y-auto p-6">
        <DialogHeader>
          <div className="flex items-center gap-2 text-[#c8963c] font-mono text-xs uppercase tracking-wider mb-1">
            <ShieldCheck size={16} />
            <span>Private Local Workspace Onboarding</span>
          </div>
          <DialogTitle className="text-2xl font-bold font-serif text-[#15263f]">
            {step === 1 && "Academic Foundation & Verified Profile"}
            {step === 2 && "Semester SGPAs & Academic Standing"}
            {step === 3 && "Verified Evidence & Hackathons"}
            {step === 4 && "Career Directions & Learning Style"}
          </DialogTitle>
          <DialogDescription className="text-[#657084] text-xs">
            Step {step} of 4 · CareerOS is strictly offline and private. Only items you explicitly verify will be used for resumes and local drafts.
          </DialogDescription>
        </DialogHeader>

        {/* Step 1: Academic Basics & Contact */}
        {step === 1 && (
          <div className="space-y-4 py-2">
            <div className="p-3 bg-[#f6f3eb] rounded-lg border border-[#e2d8c3] text-xs text-[#6e5d36] flex gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>
                <strong>Truthful Identity Principle:</strong> Pre-filled values below are suggested based on your CMRIT A.I.D.S. cohort. Please review, edit, and toggle "I verified this".
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold text-[#44546b]">Full Name</Label>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="bg-white border-[#ded6ca] text-sm mt-1"
                  placeholder="Your legal or preferred name"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-[#44546b]">Official College Email (User Entered)</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white border-[#ded6ca] text-sm mt-1"
                  placeholder="e.g. rishik.kumar@example.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold text-[#44546b]">Phone Number (User Entered)</Label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-white border-[#ded6ca] text-sm mt-1"
                  placeholder="+91 98765 43210"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-[#44546b]">LinkedIn Profile URL (User Entered)</Label>
                <Input
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="bg-white border-[#ded6ca] text-sm mt-1"
                  placeholder="https://linkedin.com/in/username"
                />
              </div>
            </div>

            <div className="p-3 bg-white border border-[#e7e0d4] rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#15263f] flex items-center gap-1.5">
                  <GraduationCap size={15} className="text-[#c8963c]" />
                  College & Degree Suggestion
                </span>
                <label className="flex items-center gap-1.5 text-xs text-[#20815d] font-medium cursor-pointer">
                  <Checkbox
                    checked={verifiedCollege}
                    onCheckedChange={(c) => setVerifiedCollege(Boolean(c))}
                  />
                  I verified this
                </label>
              </div>

              <div className="space-y-2">
                <div>
                  <Label className="text-[11px] text-[#6d7584]">Institution</Label>
                  <Input
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    className="bg-[#faf8f4] border-[#ded6ca] text-xs mt-0.5"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <Label className="text-[11px] text-[#6d7584]">Branch</Label>
                    <Input
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="bg-[#faf8f4] border-[#ded6ca] text-xs mt-0.5"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] text-[#6d7584]">Grad Year</Label>
                    <Input
                      type="number"
                      value={gradYear}
                      onChange={(e) => setGradYear(Number(e.target.value))}
                      className="bg-[#faf8f4] border-[#ded6ca] text-xs mt-0.5"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: SGPAs & Academic Standing */}
        {step === 2 && (
          <div className="space-y-4 py-2">
            <div className="p-3 bg-[#f6f3eb] rounded-lg border border-[#e2d8c3] text-xs text-[#6e5d36] flex gap-2">
              <HelpCircle size={16} className="shrink-0 mt-0.5" />
              <span>
                <strong>Academic Truthfulness:</strong> Enter your actual semester SGPAs. These numbers inform your personal readiness score and backlog study scheduler.
              </span>
            </div>

            <div className="p-4 bg-white border border-[#e7e0d4] rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#15263f]">Semester SGPAs (Self-Reported)</span>
                <label className="flex items-center gap-1.5 text-xs text-[#20815d] font-medium cursor-pointer">
                  <Checkbox
                    checked={verifiedSgpa}
                    onCheckedChange={(c) => setVerifiedSgpa(Boolean(c))}
                  />
                  I verified these SGPAs
                </label>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <Label className="text-[11px] text-[#6d7584]">Sem 1 SGPA</Label>
                  <Input
                    value={sgpa1}
                    onChange={(e) => setSgpa1(e.target.value)}
                    className="bg-[#faf8f4] border-[#ded6ca] text-xs mt-0.5 text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <Label className="text-[11px] text-[#6d7584]">Sem 2 SGPA</Label>
                  <Input
                    value={sgpa2}
                    onChange={(e) => setSgpa2(e.target.value)}
                    className="bg-[#faf8f4] border-[#ded6ca] text-xs mt-0.5 text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <Label className="text-[11px] text-[#6d7584]">Sem 3 SGPA</Label>
                  <Input
                    value={sgpa3}
                    onChange={(e) => setSgpa3(e.target.value)}
                    className="bg-[#faf8f4] border-[#ded6ca] text-xs mt-0.5 text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <Label className="text-[11px] text-[#6d7584]">Sem 4 SGPA</Label>
                  <Input
                    value={sgpa4}
                    onChange={(e) => setSgpa4(e.target.value)}
                    className="bg-[#faf8f4] border-[#ded6ca] text-xs mt-0.5 text-center font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <Label className="text-xs font-semibold text-[#44546b]">Ongoing Active Backlogs</Label>
                  <Input
                    type="number"
                    min="0"
                    max="10"
                    value={backlogs}
                    onChange={(e) => setBacklogs(Number(e.target.value))}
                    className="bg-white border-[#ded6ca] text-sm mt-1"
                  />
                  <span className="text-[10px] text-[#788294] mt-0.5 block">
                    {backlogs === 1
                      ? "1 backlog will activate Academic Recovery review cycles"
                      : `${backlogs} backlogs reported`}
                  </span>
                </div>
                <div>
                  <Label className="text-xs font-semibold text-[#44546b]">Official Cumulative CGPA (Optional)</Label>
                  <Input
                    value={officialCgpa}
                    onChange={(e) => setOfficialCgpa(e.target.value)}
                    placeholder="e.g. 7.46"
                    className="bg-white border-[#ded6ca] text-sm mt-1"
                  />
                  <span className="text-[10px] text-[#788294] mt-0.5 block">
                    Leave blank if not yet officially released by university.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Verified Evidence & Hackathons */}
        {step === 3 && (
          <div className="space-y-4 py-2">
            <div className="p-3 bg-[#f6f3eb] rounded-lg border border-[#e2d8c3] text-xs text-[#6e5d36] flex gap-2">
              <Award size={16} className="shrink-0 mt-0.5" />
              <span>
                <strong>Evidence-First Verification:</strong> Mark which hackathon and project records you verify. Unverified entries will not be exported into PDF resumes or AI drafts.
              </span>
            </div>

            <div className="space-y-2">
              {/* GitHub */}
              <div className="p-3 bg-white border border-[#e7e0d4] rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Github size={18} className="text-[#15263f]" />
                  <div>
                    <b className="text-xs text-[#15263f] block">GitHub Portfolio Link</b>
                    <span className="text-[11px] text-[#6d7584]">https://github.com/Mr-strom</span>
                  </div>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-[#20815d] font-medium cursor-pointer">
                  <Checkbox
                    checked={verifiedGithub}
                    onCheckedChange={(c) => setVerifiedGithub(Boolean(c))}
                  />
                  Verified by me
                </label>
              </div>

              {/* AtherNex BMSCE */}
              <div className="p-3 bg-white border border-[#e7e0d4] rounded-xl flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Badge className="bg-[#fff1cf] text-[#a67624] border-0 text-[10px]">1st Place Win</Badge>
                    <b className="text-xs text-[#15263f]">AtherNex BMSCE Hackathon</b>
                  </div>
                  <p className="text-[11px] text-[#6d7584] mt-1 m-0">
                    IoT & AI-driven electric vehicle telemetry and predictive battery analytics dashboard.
                  </p>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-[#20815d] font-medium cursor-pointer ml-3 shrink-0">
                  <Checkbox
                    checked={verifiedAtherNex}
                    onCheckedChange={(c) => setVerifiedAtherNex(Boolean(c))}
                  />
                  Verified
                </label>
              </div>

              {/* ET Hackathon */}
              <div className="p-3 bg-white border border-[#e7e0d4] rounded-xl flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Badge className="bg-[#edf2f8] text-[#344765] border-0 text-[10px]">Finalist</Badge>
                    <b className="text-xs text-[#15263f]">Economic Times (ET) Hackathon</b>
                  </div>
                  <p className="text-[11px] text-[#6d7584] mt-1 m-0">
                    AI-assisted financial document summary and portfolio metric comparison tool.
                  </p>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-[#20815d] font-medium cursor-pointer ml-3 shrink-0">
                  <Checkbox
                    checked={verifiedEtHackathon}
                    onCheckedChange={(c) => setVerifiedEtHackathon(Boolean(c))}
                  />
                  Verified
                </label>
              </div>

              {/* Karnataka Datathon */}
              <div className="p-3 bg-white border border-[#e7e0d4] rounded-xl flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Badge className="bg-[#edf2f8] text-[#344765] border-0 text-[10px]">Participant</Badge>
                    <b className="text-xs text-[#15263f]">Karnataka Open Datathon</b>
                  </div>
                  <p className="text-[11px] text-[#6d7584] mt-1 m-0">
                    State traffic and public transit dataset analysis and predictive congestion models.
                  </p>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-[#20815d] font-medium cursor-pointer ml-3 shrink-0">
                  <Checkbox
                    checked={verifiedDatathon}
                    onCheckedChange={(c) => setVerifiedDatathon(Boolean(c))}
                  />
                  Verified
                </label>
              </div>

              {/* RVCE Hackathon */}
              <div className="p-3 bg-white border border-[#e7e0d4] rounded-xl flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <Badge className="bg-[#edf2f8] text-[#344765] border-0 text-[10px]">Participant</Badge>
                    <b className="text-xs text-[#15263f]">RVCE Hackathon</b>
                  </div>
                  <p className="text-[11px] text-[#6d7584] mt-1 m-0">
                    Collaborative 36-hour sprint building developer productivity utilities.
                  </p>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-[#20815d] font-medium cursor-pointer ml-3 shrink-0">
                  <Checkbox
                    checked={verifiedRvce}
                    onCheckedChange={(c) => setVerifiedRvce(Boolean(c))}
                  />
                  Verified
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Directions & Learning Style */}
        {step === 4 && (
          <div className="space-y-4 py-2">
            <div className="p-3 bg-[#f6f3eb] rounded-lg border border-[#e2d8c3] text-xs text-[#6e5d36] flex gap-2">
              <Sliders size={16} className="shrink-0 mt-0.5" />
              <span>
                <strong>Customized Focus:</strong> Set your target directions, weekly learning availability, and preferred study style.
              </span>
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#44546b] block mb-2">Target Career Directions</Label>
              <div className="flex flex-wrap gap-2">
                {[
                  "Software Engineering",
                  "Backend & Full-Stack",
                  "AI Applications",
                  "Data & ML Exploration",
                  "Startup Building",
                  "Cloud & DevOps",
                ].map((dir) => {
                  const selected = directions.includes(dir);
                  return (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => toggleDirection(dir)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        selected
                          ? "bg-[#15263f] text-white border-[#15263f]"
                          : "bg-white text-[#52637b] border-[#ded6ca] hover:bg-[#faf8f4]"
                      }`}
                    >
                      {dir} {selected && "✓"}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold text-[#44546b]">Weekday Hours / Day</Label>
                <Input
                  type="number"
                  min="1"
                  max="12"
                  value={weekdayHours}
                  onChange={(e) => setWeekdayHours(Number(e.target.value))}
                  className="bg-white border-[#ded6ca] text-sm mt-1"
                />
                <span className="text-[10px] text-[#788294] mt-0.5 block">Default: ~4 hours</span>
              </div>
              <div>
                <Label className="text-xs font-semibold text-[#44546b]">Weekend Hours / Day</Label>
                <Input
                  type="number"
                  min="1"
                  max="16"
                  value={weekendHours}
                  onChange={(e) => setWeekendHours(Number(e.target.value))}
                  className="bg-white border-[#ded6ca] text-sm mt-1"
                />
                <span className="text-[10px] text-[#788294] mt-0.5 block">Default: 4+ hours</span>
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#44546b]">Preferred Learning Style</Label>
              <Input
                value={learningStyle}
                onChange={(e) => setLearningStyle(e.target.value)}
                className="bg-white border-[#ded6ca] text-sm mt-1"
                placeholder="e.g. Short English videos and build-first practice"
              />
            </div>
          </div>
        )}

        {/* Navigation Actions */}
        <div className="flex justify-between items-center pt-4 border-t border-[#eee8de] mt-2">
          {step > 1 ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep((s) => (s - 1) as any)}
              className="border-[#ded6ca] text-[#44546b]"
            >
              Previous
            </Button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <Button
              size="sm"
              onClick={() => setStep((s) => (s + 1) as any)}
              className="bg-[#15263f] hover:bg-[#1f375a] text-white"
            >
              Continue to Step {step + 1}
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleComplete}
              className="bg-[#c8963c] hover:bg-[#b5832a] text-[#17263f] font-bold"
            >
              Complete & Save Local Profile
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
