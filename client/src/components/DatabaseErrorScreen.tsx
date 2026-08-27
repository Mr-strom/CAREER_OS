import React, { useState } from "react";
import { AlertTriangle, Copy, Check, RefreshCw, Download, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { localRepository } from "@/lib/repository";

interface DatabaseErrorScreenProps {
  error: Error | string;
  diagnostics?: string;
  onRetry: () => void;
}

export default function DatabaseErrorScreen({
  error,
  diagnostics,
  onRetry,
}: DatabaseErrorScreenProps) {
  const [copied, setCopied] = useState(false);
  const [retrying, setRetrying] = useState(false);

  const errorString = typeof error === "string" ? error : error?.message || "Unknown SQLite database error";
  const fullDiagnostics = `CareerOS Desktop Database Diagnostic Report
Timestamp: ${new Date().toISOString()}
Error: ${errorString}
Diagnostics: ${diagnostics || "No additional error stack provided."}
Platform: Tauri 2 Desktop Runtime (Windows)`;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullDiagnostics);
    setCopied(true);
    toast.success("Diagnostics copied to clipboard");
    setTimeout(() => setCopied(false), 2500);
  };

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await onRetry();
    } finally {
      setRetrying(false);
    }
  };

  const handleExportEmergencyBackup = async () => {
    try {
      const data = await localRepository.exportDataOnlyBackupArchive();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `careeros-emergency-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Emergency backup downloaded");
    } catch (e: any) {
      toast.error("Failed to generate emergency backup: " + e.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#15263f] flex items-center justify-center p-6 text-[#f6f4ef]">
      <div className="max-w-xl w-full bg-[#1b3152] border border-[#c8963c]/30 rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#a23838]/20 border border-[#a23838]/40 flex items-center justify-center text-[#e87070] shrink-0">
            <AlertTriangle size={26} />
          </div>
          <div>
            <h1 className="text-xl font-serif font-bold text-[#f6f4ef] m-0">Local Database Needs Attention</h1>
            <p className="text-xs text-[#a0aec0] m-0 mt-0.5">
              CareerOS cannot safely communicate with your canonical SQLite store.
            </p>
          </div>
        </div>

        <div className="bg-[#112035] p-4 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#c8963c]">
            <Database size={14} /> Canonical SQLite Database
          </div>
          <p className="text-xs text-[#e2e8f0] font-mono break-all m-0 bg-black/30 p-2.5 rounded-lg">
            {errorString}
          </p>
          {diagnostics && (
            <p className="text-[11px] text-[#94a3b8] font-mono break-all m-0 mt-2">
              {diagnostics}
            </p>
          )}
        </div>

        <div className="text-xs text-[#cbd5e1] space-y-2">
          <p className="m-0 font-medium">To protect your career records and prevent accidental data loss:</p>
          <ul className="list-disc pl-5 space-y-1 text-[#94a3b8]">
            <li>CareerOS does not silently divert to browser memory when running inside Tauri.</li>
            <li>Ensure no other process has locked <code className="text-[#c8963c]">careeros.db</code>.</li>
            <li>You can copy diagnostic logs or export an emergency JSON backup below.</li>
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
          <div className="flex gap-2">
            <Button
              onClick={handleCopy}
              variant="outline"
              size="sm"
              className="bg-white/5 border-white/15 text-white hover:bg-white/10 text-xs"
            >
              {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              <span>{copied ? "Copied" : "Copy Diagnostics"}</span>
            </Button>
            <Button
              onClick={handleExportEmergencyBackup}
              variant="outline"
              size="sm"
              className="bg-white/5 border-white/15 text-white hover:bg-white/10 text-xs"
            >
              <Download size={14} /> Emergency Export
            </Button>
          </div>

          <Button
            onClick={handleRetry}
            disabled={retrying}
            className="bg-[#c8963c] hover:bg-[#b0802c] text-[#15263f] font-semibold text-xs px-5 shadow-md"
          >
            <RefreshCw size={14} className={retrying ? "animate-spin" : ""} />
            <span>{retrying ? "Retrying..." : "Retry Connection"}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
