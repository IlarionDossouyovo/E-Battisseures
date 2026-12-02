"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Icon, Logo } from "@/components/icons";

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const [tab, setTab] = useState<"totp" | "passkey">("totp");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function redirectFor(role?: string) {
    const target = next ?? (role === "FOUNDER" ? "/tour-de-controle" : "/espace");
    router.push(target);
    router.refresh();
  }

  async function submitTotp(event: React.FormEvent) {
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

  return (
    <div className="container-ebat flex min-h-[70vh] max-w-md flex-col justify-center py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <Logo size={44} />
        <h1 className="display mt-4 text-[28px]">Accès sécurisé</h1>
        <p className="mt-1 text-sm muted">Authentification forte par passkey, code TOTP en secours.</p>
      </div>

      <div className="surface p-6">
        <div className="mb-5 flex rounded-full p-1" style={{ background: "var(--surface-2)" }}>
          <button type="button" onClick={() => setTab("totp")} className={`btn btn-sm flex-1 ${tab === "totp" ? "btn-primary" : "btn-ghost"}`}>
            Code TOTP
          </button>
          <button type="button" onClick={() => setTab("passkey")} className={`btn btn-sm flex-1 ${tab === "passkey" ? "btn-primary" : "btn-ghost"}`}>
            Passkey
          </button>
        </div>

        <form onSubmit={submitTotp} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">Adresse e-mail</label>
            <input id="email" type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.bj" autoComplete="username" />
          </div>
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

          {tab === "totp" ? (
            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? "Vérification…" : "Se connecter"}
            </button>
          ) : (
            <button type="button" onClick={loginWithPasskey} className="btn btn-primary w-full" disabled={loading || !email}>
              <Icon name="lock" size={15} /> {loading ? "Vérification…" : "Utiliser ma passkey"}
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
        Pas encore de compte ? <Link href="/catalogue" className="underline">Commandez en tant qu'invité</Link> ou{" "}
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
