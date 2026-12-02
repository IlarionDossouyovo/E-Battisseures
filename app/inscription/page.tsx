"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Icon, Logo } from "@/components/icons";

function SignupInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isPro = searchParams.get("pro") === "1";
  const referralCode = searchParams.get("parrain") ?? "";
  const [step, setStep] = useState<"form" | "totp">("form");
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", referralCode });
  const [enrollment, setEnrollment] = useState<{ secret: string; otpauth: string } | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function createAccount(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, company: isPro ? form.company || "Entreprise" : undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Création impossible");
      setEnrollment({ secret: data.secret, otpauth: data.otpauth });
      setStep("totp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Activation impossible");
      router.push(data.user?.role === "FOUNDER" ? "/tour-de-controle" : "/espace");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  async function copySecret() {
    if (!enrollment) return;
    await navigator.clipboard.writeText(enrollment.secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="container-ebat flex min-h-[70vh] max-w-lg flex-col justify-center py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <Logo size={44} />
        <h1 className="display mt-4 text-[28px]">{isPro ? "Ouvrir un compte Pro" : "Créer un compte"}</h1>
        <p className="mt-1 text-sm muted">
          {isPro ? "Devis, encours, multi-utilisateurs et prix négociés." : "Commandez plus vite et suivez vos livraisons."}
        </p>
      </div>

      <div className="surface p-6">
        {step === "form" ? (
          <form onSubmit={createAccount} className="space-y-4">
            <div>
              <label className="label" htmlFor="name">Nom complet</label>
              <input id="name" className="input" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Prénom et nom" />
            </div>
            <div>
              <label className="label" htmlFor="email">E-mail</label>
              <input id="email" type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="vous@exemple.bj" autoComplete="email" />
            </div>
            <div>
              <label className="label" htmlFor="phone">Téléphone</label>
              <input id="phone" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+229…" />
            </div>
            {isPro && (
              <div>
                <label className="label" htmlFor="company">Entreprise</label>
                <input id="company" className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Nom de l'entreprise" />
              </div>
            )}
            <div>
              <label className="label" htmlFor="referral">Code parrain (optionnel)</label>
              <input id="referral" className="input" value={form.referralCode} onChange={(e) => setForm({ ...form, referralCode: e.target.value })} placeholder="Ex. SEME2026" />
            </div>
            {error && <p className="rounded-lg px-3 py-2 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>{error}</p>}
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>{loading ? "Création…" : "Continuer"}</button>
          </form>
        ) : (
          <form onSubmit={confirm} className="space-y-4">
            <div>
              <p className="text-sm font-semibold">Activez la double authentification</p>
              <p className="mt-1 text-xs muted">
                Ouvrez votre application d'authentification (Google Authenticator, Authy, 1Password), ajoutez ce compte,
                puis saisissez le code à 6 chiffres.
              </p>
            </div>
            <div className="rounded-xl border p-3" style={{ background: "var(--bg-elevated)" }}>
              <p className="text-[10px] uppercase tracking-wider faint">Secret TOTP</p>
              <p className="mono mt-1 break-all text-[12px]">{enrollment?.secret}</p>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={copySecret} className="btn btn-sm">
                  <Icon name={copied ? "check" : "doc"} size={13} /> {copied ? "Copié" : "Copier"}
                </button>
                <a href={enrollment?.otpauth} className="btn btn-sm">Ouvrir dans l'application</a>
              </div>
            </div>
            <div>
              <label className="label" htmlFor="otp">Code à 6 chiffres</label>
              <input
                id="otp"
                className="input mono text-center text-lg tracking-[0.5em]"
                inputMode="numeric"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
              />
            </div>
            {error && <p className="rounded-lg px-3 py-2 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>{error}</p>}
            <button type="submit" className="btn btn-primary w-full" disabled={loading || code.length !== 6}>
              {loading ? "Activation…" : "Activer mon compte"}
            </button>
          </form>
        )}
      </div>

      <p className="mt-5 text-center text-xs faint">
        Déjà un compte ? <Link href="/connexion" className="underline">Se connecter</Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="container-ebat py-16 text-center text-sm muted">Chargement…</div>}>
      <SignupInner />
    </Suspense>
  );
}
