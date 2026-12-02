"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";

type AnalysisResult = {
  id: string;
  filename: string;
  kind: string;
  confidence: number;
  requiresHumanValidation: boolean;
  extractedItems: Array<{ label: string; quantity: number; unit: string; confidence: number }>;
  summary: string;
  transcription?: string | null;
  message: string;
};

export default function EstimationPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [projectName, setProjectName] = useState("");
  const [city, setCity] = useState("Cotonou");
  const [budget, setBudget] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => setAuthenticated(Boolean(data.authenticated)))
      .catch(() => setAuthenticated(false));
  }, []);

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      let projectId: string | null = null;
      if (projectName.trim()) {
        const projectRes = await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: projectName,
            city,
            budgetXof: budget ? Math.round(Number(budget) * 1000) : 0,
          }),
        });
        if (projectRes.ok) projectId = (await projectRes.json()).id;
      }

      const body = new FormData();
      body.append("file", file);
      if (projectId) body.append("projectId", projectId);
      const res = await fetch("/api/documents/analyze", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Analyse impossible");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-ebat max-w-4xl py-10">
      <div className="mb-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Estimation chantier</p>
        <h1 className="display mt-1 text-[34px]">Photo, plan, fichier : votre métré structuré</h1>
        <p className="mt-2 max-w-2xl text-sm muted">
          Pipeline sécurisé : contrôle du type MIME, limite de taille, antivirus, stockage privé,
          extraction et score de confiance. Toute estimation reste indicative et doit être validée par un professionnel.
        </p>
      </div>

      {authenticated === false && (
        <div className="surface mb-5 flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-sm font-semibold">Connexion requise</p>
            <p className="text-xs muted">L'analyse de documents est réservée aux comptes clients, pour protéger vos fichiers.</p>
          </div>
          <Link href="/connexion?next=/estimation" className="btn btn-primary">Se connecter</Link>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={upload} className="surface p-5">
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center"
            style={{ borderColor: "var(--border-strong)", background: "var(--bg-elevated)" }}
          >
            <Icon name="doc" size={30} style={{ color: "var(--accent)" }} />
            <p className="mt-3 text-sm font-semibold">{file ? file.name : "Déposer une photo ou un plan"}</p>
            <p className="mt-1 text-[11px] faint">JPG, PNG, WebP, PDF, TXT, CSV · 15 Mo maximum</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf,text/plain,text/csv"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="project">Projet (optionnel)</label>
              <input id="project" className="input" value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Villa Fidjrossè" />
            </div>
            <div>
              <label className="label" htmlFor="city">Ville</label>
              <select id="city" className="input" value={city} onChange={(e) => setCity(e.target.value)}>
                {["Cotonou", "Abomey-Calavi", "Porto-Novo", "Sèmè-Podji", "Ouidah", "Autre"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="mt-3">
            <label className="label" htmlFor="budget">Budget indicatif (milliers FCFA)</label>
            <input id="budget" className="input" inputMode="numeric" value={budget} onChange={(e) => setBudget(e.target.value.replace(/\D/g, ""))} placeholder="Ex. 4500" />
          </div>

          {error && <p className="mt-3 rounded-lg px-3 py-2 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>{error}</p>}

          <button type="submit" className="btn btn-primary mt-4 w-full" disabled={!file || loading || authenticated === false}>
            {loading ? "Analyse sécurisée en cours…" : "Analyser le document"}
          </button>
          <p className="mt-2 text-center text-[10.5px] faint">
            Fichier stocké hors ligne publique, jamais exécuté. Les instructions qu'il contient sont ignorées.
          </p>
        </form>

        <div className="surface p-5">
          <h2 className="text-sm font-semibold">Comment ça marche</h2>
          <ol className="mt-3 space-y-3 text-[12.5px] muted">
            {[
              "Contrôle du type réel du fichier et de sa taille.",
              "Analyse antivirus et stockage chiffré dans un bucket privé.",
              "Extraction des quantités et matériaux, avec score de confiance.",
              "Validation humaine obligatoire sous le seuil de confiance.",
              "Transformation en devis ou commande en un clic.",
            ].map((step, index) => (
              <li key={step} className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold" style={{ background: "var(--accent-soft)", color: "var(--accent-strong)" }}>{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-lg p-3 text-[11px]" style={{ background: "var(--warn-soft)", color: "var(--warn)" }}>
            <Icon name="shield" size={13} style={{ display: "inline", marginRight: 5 }} />
            Une estimation n'est pas un devis contractuel. Faites valider les quantités par un conducteur de travaux.
          </div>
        </div>
      </div>

      {result && (
        <div className="surface mt-6 p-5 fade-up">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider faint">{result.kind} · {result.filename}</p>
              <h2 className="display mt-1 text-[22px]">Résultat de l'analyse</h2>
            </div>
            <div className="flex items-center gap-2">
              <span className={`badge ${result.confidence >= 0.75 ? "badge-ok" : "badge-warn"}`}>
                Confiance {Math.round(result.confidence * 100)} %
              </span>
              {result.requiresHumanValidation && <span className="badge badge-danger">Validation humaine requise</span>}
            </div>
          </div>

          <p className="mt-3 text-sm muted">{result.summary}</p>

          {result.extractedItems.length > 0 && (
            <div className="mt-4 overflow-hidden rounded-xl border">
              <table className="data">
                <thead><tr><th>Désignation</th><th>Quantité</th><th>Unité</th><th>Confiance</th></tr></thead>
                <tbody>
                  {result.extractedItems.map((item, index) => (
                    <tr key={`${item.label}-${index}`}>
                      <td className="font-medium">{item.label}</td>
                      <td>{item.quantity}</td>
                      <td>{item.unit}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
                            <div className="h-full rounded-full" style={{ width: `${Math.round(item.confidence * 100)}%`, background: item.confidence >= 0.7 ? "var(--ok)" : "var(--warn)" }} />
                          </div>
                          <span className="text-[11px] faint">{Math.round(item.confidence * 100)} %</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {result.transcription && (
            <div className="mt-4 rounded-xl border p-3" style={{ background: "var(--bg-elevated)" }}>
              <p className="text-[10px] uppercase tracking-wider faint">Transcription vocale (chiffrée, conservation limitée)</p>
              <p className="mt-1 text-[12.5px] muted">{result.transcription}</p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/panier" className="btn btn-primary">Transformer en commande <Icon name="arrow" size={15} /></Link>
            <Link href="/catalogue" className="btn">Comparer les prix</Link>
          </div>
        </div>
      )}
    </div>
  );
}
