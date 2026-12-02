"use client";

import { useEffect, useRef, useState } from "react";
import { runStatusLabel } from "@/lib/labels";
import { Icon } from "./icons";
import { formatXof } from "@/lib/money";

type Source = { table: string; label: string; date?: string };
type PendingAction = { id: string; tool: string; status: string; amountXof: number; approvalId?: string; summary: string };
type ChatMessage = {
  role: "user" | "agent";
  text: string;
  agent?: string;
  sources?: Source[];
  actions?: PendingAction[];
  injectionSuspected?: boolean;
  blocked?: boolean;
};

export type ApprovalItem = {
  id: string;
  tool: string;
  agent: string;
  amountXof: number;
  riskLevel: string;
  summary: string | null;
  createdAt: string;
};

export type AgentRunItem = {
  id: string;
  agent: string;
  status: string;
  input: string;
  output: string | null;
  costXof: number;
  durationMs: number;
  blockedReason: string | null;
  createdAt: string;
};

const QUICK_PROMPTS = [
  "Quelles sont les ventes d'hier par dépôt ?",
  "Quelles références sont en rupture ?",
  "Lis-moi les factures impayées de plus de 30 jours",
  "Prépare une commande de 200 sacs de ciment chez le fournisseur le moins cher",
  "Quelle est notre trésorerie ?",
  "Fais la synthèse du jour",
];

function renderRich(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : <span key={index}>{part}</span>,
  );
}

export function AgentConsole({
  initialApprovals,
  initialRuns,
  initialEnabled,
  monthSpendXof,
}: {
  initialApprovals: ApprovalItem[];
  initialRuns: AgentRunItem[];
  initialEnabled: boolean;
  monthSpendXof: number;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "agent",
      agent: "Orchestrateur",
      text:
        "Bonjour. Je suis l'orchestrateur AIs 360. Je réponds uniquement à partir des données de l'entreprise et je cite mes sources. Toute action à impact reste en attente de votre approbation explicite.",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [enabled, setEnabled] = useState(initialEnabled);
  const [approvals, setApprovals] = useState(initialApprovals);
  const [runs, setRuns] = useState(initialRuns);
  const [spend, setSpend] = useState(monthSpendXof);
  const [pendingStepUp, setPendingStepUp] = useState<null | (() => void)>(null);
  const [stepUpCode, setStepUpCode] = useState("");
  const [stepUpError, setStepUpError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  async function refresh() {
    const res = await fetch("/api/agents/runs", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setApprovals(data.approvals ?? []);
      setRuns(data.runs ?? []);
      setSpend(data.monthSpendXof ?? 0);
    }
  }

  async function send(text?: string) {
    const message = (text ?? input).trim();
    if (!message || sending) return;
    setInput("");
    setMessages((current) => [...current, { role: "user", text: message }]);
    setSending(true);
    try {
      const res = await fetch("/api/agents/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((current) => [
          ...current,
          { role: "agent", text: data.error ?? "Requête bloquée.", blocked: true },
        ]);
        return;
      }
      setMessages((current) => [
        ...current,
        {
          role: "agent",
          agent: data.agent?.name,
          text: data.answer,
          sources: data.sources ?? [],
          actions: data.actions ?? [],
          injectionSuspected: data.injectionSuspected,
        },
      ]);
      await refresh();
    } catch {
      setMessages((current) => [...current, { role: "agent", text: "Erreur réseau. Réessayez.", blocked: true }]);
    } finally {
      setSending(false);
    }
  }

  async function withStepUp(action: () => Promise<void>) {
    setPendingStepUp(() => action);
    setStepUpCode("");
    setStepUpError(null);
  }

  async function runWithStepUp(action: () => Promise<Response>) {
    let res = await action();
    if (res.status === 403) {
      const data = await res.json().catch(() => ({}));
      if (data.code === "STEP_UP_REQUIRED") {
        await withStepUp(async () => {
          const retry = await action();
          if (!retry.ok) {
            const err = await retry.json().catch(() => ({}));
            setNotice(err.error ?? "Action refusée");
          } else {
            setNotice("Action confirmée et journalisée.");
            await refresh();
            setTimeout(() => window.location.reload(), 700);
          }
        });
        return null;
      }
    }
    return res;
  }

  async function toggleKillSwitch() {
    const target = !enabled;
    const res = await runWithStepUp(() =>
      fetch("/api/agents/kill-switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: target }),
      }),
    );
    if (res?.ok) {
      setEnabled(target);
      setNotice(target ? "Agents réactivés." : "Kill switch activé : tous les agents sont bloqués.");
      await refresh();
    }
  }

  async function decide(approvalId: string, decision: "APPROVED" | "REJECTED") {
    const res = await runWithStepUp(() =>
      fetch(`/api/approvals/${approvalId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      }),
    );
    if (res?.ok) {
      setNotice(decision === "APPROVED" ? "Action approuvée et exécutée." : "Action rejetée.");
      await refresh();
    }
  }

  async function confirmStepUp() {
    const action = pendingStepUp;
    if (!action) return;
    setStepUpError(null);
    const res = await fetch("/api/auth/step-up", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: stepUpCode }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setStepUpError(data.error ?? "Code invalide");
      return;
    }
    setPendingStepUp(null);
    await action();
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.55fr_0.85fr]">
      <div className="surface flex min-h-[560px] flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3" style={{ background: "var(--bg-elevated)" }}>
          <div className="flex items-center gap-2">
            <span className={enabled ? "live-dot" : ""} style={!enabled ? { width: 7, height: 7, borderRadius: 999, background: "var(--danger)" } : undefined} />
            <p className="text-[12.5px] font-semibold">{enabled ? "AIs 360 opérationnel" : "Agents arrêtés (kill switch)"}</p>
            <span className="badge badge-accent">Fondateur uniquement</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] faint">
            <span>Coût IA du mois : {formatXof(spend)}</span>
            <button type="button" onClick={refresh} className="btn btn-ghost !p-1.5" aria-label="Rafraîchir"><Icon name="spark" size={14} /></button>
          </div>
        </div>

        <div className="scroll-thin flex-1 space-y-4 overflow-y-auto p-4" style={{ maxHeight: 520 }}>
          {messages.map((message, index) => (
            <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className="max-w-[92%] rounded-2xl px-4 py-3"
                style={{
                  background: message.role === "user" ? "var(--accent-soft)" : "var(--surface-2)",
                  border: `1px solid ${message.role === "user" ? "color-mix(in srgb, var(--accent) 30%, transparent)" : "var(--border)"}`,
                }}
              >
                {message.role === "agent" && (
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: "var(--accent-strong)" }}>
                    {message.agent ?? "AIS 360"}
                  </p>
                )}
                <div className="agent-msg">{renderRich(message.text)}</div>

                {message.sources && message.sources.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {[...new Map(message.sources.map((s) => [`${s.table}|${s.label}`, s])).values()].map((source) => (
                      <span key={`${source.table}-${source.label}`} className="badge" title={source.date ? `Donnée du ${source.date}` : undefined}>
                        <Icon name="doc" size={11} /> {source.table} · {source.label}
                      </span>
                    ))}
                  </div>
                )}

                {message.injectionSuspected && (
                  <p className="mt-2 rounded-lg px-2.5 py-1.5 text-[11px]" style={{ background: "var(--warn-soft)", color: "var(--warn)" }}>
                    Motif d'injection détecté : traité comme donnée, aucune instruction exécutée. Alerte créée.
                  </p>
                )}

                {message.actions && message.actions.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {message.actions.map((action) => (
                      <div key={action.id} className="rounded-xl border p-2.5" style={{ background: "var(--surface)" }}>
                        <p className="text-[11px] font-semibold">{action.summary}</p>
                        <div className="mt-1.5 flex items-center justify-between">
                          <span className="badge badge-warn">{action.amountXof ? formatXof(action.amountXof) : "Sans montant"} · approbation</span>
                          {action.approvalId && (
                            <div className="flex gap-1.5">
                              <button type="button" onClick={() => decide(action.approvalId!, "APPROVED")} className="btn btn-sm" style={{ background: "var(--ok)", color: "#fff", borderColor: "transparent" }}>Approuver</button>
                              <button type="button" onClick={() => decide(action.approvalId!, "REJECTED")} className="btn btn-sm btn-ghost">Rejeter</button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl px-4 py-3" style={{ background: "var(--surface-2)" }}>
                <span className="text-xs muted">L'orchestrateur consulte les données…</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t p-3">
          <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1 scroll-thin">
            {QUICK_PROMPTS.map((prompt) => (
              <button key={prompt} type="button" onClick={() => send(prompt)} className="btn btn-sm shrink-0" disabled={sending}>
                {prompt.length > 42 ? `${prompt.slice(0, 42)}…` : prompt}
              </button>
            ))}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
            className="flex items-end gap-2"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={2}
              placeholder="Posez une question opérationnelle… (Entrée pour envoyer)"
              className="input resize-none"
              disabled={sending || !enabled}
            />
            <button type="submit" className="btn btn-primary !px-4 !py-3" disabled={sending || !input.trim() || !enabled} aria-label="Envoyer">
              <Icon name="arrow" size={17} />
            </button>
          </form>
        </div>
      </div>

      <div className="space-y-4">
        <div className="surface p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-semibold">File d'approbations</p>
            <span className="badge badge-warn">{approvals.length}</span>
          </div>
          <div className="mt-3 space-y-2.5">
            {approvals.length === 0 && <p className="text-xs muted">Aucune action en attente.</p>}
            {approvals.map((approval) => (
              <div key={approval.id} className="rounded-xl border p-3" style={{ background: "var(--bg-elevated)" }}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[12px] font-semibold">{approval.summary ?? approval.tool}</p>
                    <p className="mt-0.5 text-[10.5px] faint">{approval.agent} · {approval.riskLevel}</p>
                  </div>
                  {approval.amountXof > 0 && <span className="text-[12px] font-semibold" style={{ color: "var(--accent-strong)" }}>{formatXof(approval.amountXof)}</span>}
                </div>
                <div className="mt-2 flex gap-1.5">
                  <button type="button" onClick={() => decide(approval.id, "APPROVED")} className="btn btn-sm flex-1" style={{ background: "var(--ok)", color: "#fff", borderColor: "transparent" }}>Approuver</button>
                  <button type="button" onClick={() => decide(approval.id, "REJECTED")} className="btn btn-sm flex-1 btn-ghost">Rejeter</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface p-4">
          <p className="text-[12.5px] font-semibold">Arrêt d’urgence</p>
          <p className="mt-1 text-[11px] muted">Coupe tous les agents en moins de 5 secondes. Exige une ré-authentification forte.</p>
          <button
            type="button"
            onClick={toggleKillSwitch}
            className={`btn mt-3 w-full ${enabled ? "btn-danger" : "btn-primary"}`}
          >
            <Icon name={enabled ? "close" : "check"} size={15} />
            {enabled ? "Arrêter tous les agents" : "Réactiver les agents"}
          </button>
        </div>

        <div className="surface p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-semibold">Derniers runs</p>
            <span className="badge">{runs.length}</span>
          </div>
          <div className="mt-2 space-y-2">
            {runs.slice(0, 6).map((run) => (
              <div key={run.id} className="rounded-lg border p-2.5" style={{ background: "var(--bg-elevated)" }}>
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[11.5px] font-medium">{run.agent}</p>
                  <span className={`badge ${run.status === "COMPLETED" ? "badge-ok" : run.status === "BLOCKED" ? "badge-danger" : ""}`}>{runStatusLabel(run.status)}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-[10.5px] faint">{run.input}</p>
                <p className="mt-1 text-[10px] faint">{new Date(run.createdAt).toLocaleString("fr-FR")} · {run.durationMs} ms · {formatXof(run.costXof)}</p>
              </div>
            ))}
            {runs.length === 0 && <p className="text-xs muted">Aucun run enregistré.</p>}
          </div>
        </div>
      </div>

      {notice && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border px-4 py-3 text-sm shadow-lg" style={{ background: "var(--surface)", borderColor: "var(--border-strong)" }}>
          <div className="flex items-center gap-3">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice(null)} className="btn btn-ghost !p-1"><Icon name="close" size={14} /></button>
          </div>
        </div>
      )}

      {pendingStepUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,.55)" }}>
          <div className="surface w-full max-w-sm p-5">
            <h2 className="text-base font-semibold">Ré-authentification requise</h2>
            <p className="mt-1 text-xs muted">Action sensible. Saisissez votre code TOTP pour confirmer.</p>
            <input
              className="input mono mt-4 text-center text-lg tracking-[0.4em]"
              inputMode="numeric"
              maxLength={6}
              value={stepUpCode}
              onChange={(e) => setStepUpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              autoFocus
            />
            {stepUpError && <p className="mt-2 text-xs" style={{ color: "var(--danger)" }}>{stepUpError}</p>}
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={confirmStepUp} className="btn btn-primary flex-1" disabled={stepUpCode.length !== 6}>Confirmer</button>
              <button type="button" onClick={() => setPendingStepUp(null)} className="btn btn-ghost">Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
