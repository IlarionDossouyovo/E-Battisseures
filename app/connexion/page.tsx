"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Icon, Logo } from "@/components/icons";

type Tab = "password" | "totp" | "passkey";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const [tab, setTab] = useState<Tab>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function safeNext() {
    return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
  }

  function redirectFor(role?: string) {
    router.push(safeNext() ?? (role === "FOUNDER" ? "/tour-de-controle" : "/espace"));
    router.refresh();
  }

  async function loginWithPassword(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Connexion refusée");
      redirectFor(data.user?.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      setLoading(false);
    }
  }

  async function loginWithTotp(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Connexion refusée");
      redirectFor(data.user?.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      setLoading(false);
    }
  }

  async function loginWithPasskey() {
    setLoading(true);
    setError(null);
    try {
      const { startAuthentication } = await import("@simplewebauthn/browser");
      const optionsRes = await fetch("/api/auth/passkey/login/options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const options = await optionsRes.json();
      if (!optionsRes.ok) throw new Error(options.error ?? "Passkey indisponible");
      const assertion = await startAuthentication({ optionsJSON: options });
      const verifyRes = await fetch("/api/auth/passkey/login/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, response: assertion }),
      });
      const data = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(data.error ?? "Authentification refusée");
      redirectFor(data.user?.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Passkey refusée");
      setLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent) {
    if (tab === "passkey") {
      event.preventDefault();
      void loginWithPasskey();
      return;
    }
    if (tab === "password") void loginWithPassword(event);
    else void loginWithTotp(event);
  }

  return (
    <div className="container-ebat flex min-h-[70vh] max-w-md flex-col justify-center py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <Logo size={44} />
        <h1 className="display mt-4 text-[28px]">Accès sécurisé</h1>
        <p className="mt-1 text-sm muted">Mot de passe, code TOTP ou passkey.</p>
      </div>

      <div className="surface p-6">
        <div className="mb-5 grid grid-cols-3 gap-1 rounded-full p-1" style={{ background: "var(--surface-2)" }}>
          <button type="button" onClick={() => setTab("password")} className={`btn btn-sm ${tab === "password" ? "btn-primary" : "btn-ghost"}`}>
            Mot de passe
          </button>
          <button type="button" onClick={() => setTab("totp")} className={`btn btn-sm ${tab === "totp" ? "btn-primary" : "btn-ghost"}`}>
            Code TOTP
          </button>
          <button type="button" onClick={() => setTab("passkey")} className={`btn btn-sm ${tab === "passkey" ? "btn-primary" : "btn-ghost"}`}>
            Passkey
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">Adresse e-mail</label>
            <input id="email" type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.bj" autoComplete="username" />
          </div>

          {tab === "password" && (
            <div>
              <label className="label" htmlFor="password">Mot de passe</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="input pr-20"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Votre mot de passe"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-2 my-auto h-7 rounded-md px-2 text-[11px] font-semibold"
                  style={{ color: "var(--accent-strong)" }}
                >
                  {showPassword ? "Masquer" : "Afficher"}
                </button>
              </div>
            </div>
          )}

          {tab === "totp" && (
            <div>
              <label className="label" htmlFor="code">Code à 6 chiffres</label>
              <input
                id="code"
                className="input mono text-center text-lg tracking-[0.5em]"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                autoComplete="one-time-code"
              />
            </div>
          )}

          {error && <p className="rounded-lg px-3 py-2 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>{error}</p>}

          {tab === "passkey" ? (
            <button type="button" onClick={loginWithPasskey} className="btn btn-primary w-full" disabled={loading || !email}>
              <Icon name="lock" size={15} /> {loading ? "Vérification…" : "Utiliser ma passkey"}
            </button>
          ) : (
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? "Vérification…" : "Se connecter"}
            </button>
          )}
        </form>

        <div className="mt-5 rounded-lg p-3 text-[11.5px] leading-relaxed muted" style={{ background: "var(--bg-elevated)" }}>
          <p className="font-semibold" style={{ color: "var(--text)" }}>Sécurité</p>
          <p className="mt-1">
            Cinq échecs verrouillent le compte 15 minutes. Chaque connexion est journalisée et notifiée.
            Le domaine agents AIs 360 reste réservé au fondateur, même après connexion.
          </p>
        </div>
      </div>

      <p className="mt-5 text-center text-xs faint">
        Pas encore de compte ? <Link href="/inscription" className="underline">Créez un compte</Link>,{" "}
        <Link href="/catalogue" className="underline">commandez en invité</Link> ou{" "}
        <Link href="/chantiers" className="underline">ouvrez un compte Pro</Link>.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container-ebat py-16 text-center text-sm muted">Chargement…</div>}>
      <LoginInner />
    </Suspense>
  );
}
