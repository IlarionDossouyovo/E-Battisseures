"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Icon, Logo } from "@/components/icons";
import { formatXof } from "@/lib/money";

function SimulatorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order") ?? "";
  const reference = searchParams.get("ref") ?? "";
  const amount = Number(searchParams.get("amount") ?? 0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function pay() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/mock/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idempotencyKey: reference }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Paiement refusé");
      setDone(true);
      setTimeout(() => router.push(`/commande/${data.orderId ?? orderId}`), 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
      setLoading(false);
    }
  }

  if (!reference || !orderId) {
    return (
      <div className="surface p-10 text-center">
        <p className="font-semibold">Lien de paiement incomplet</p>
        <p className="mt-1 text-sm muted">Reprenez depuis votre commande pour régénérer le paiement.</p>
      </div>
    );
  }

  return (
    <div className="surface overflow-hidden">
      <div className="border-b p-5" style={{ background: "var(--bg-elevated)" }}>
        <div className="flex items-center justify-between">
          <span className="badge badge-accent">Simulateur de paiement</span>
          <span className="badge">Démo sécurisée</span>
        </div>
        <p className="display mt-3 text-[28px]">{formatXof(amount)}</p>
        <p className="mt-1 text-xs muted">Référence : <span className="mono">{reference}</span></p>
      </div>
      <div className="p-5">
        <div className="space-y-2 text-[12.5px] muted">
          <p className="flex items-center gap-2"><Icon name="shield" size={14} style={{ color: "var(--ok)" }} /> Signature HMAC vérifiée côté serveur</p>
          <p className="flex items-center gap-2"><Icon name="lock" size={14} style={{ color: "var(--ok)" }} /> Idempotence : aucun double débit possible</p>
          <p className="flex items-center gap-2"><Icon name="check" size={14} style={{ color: "var(--ok)" }} /> Réservation de stock et facture générées automatiquement</p>
        </div>

        {error && <p className="mt-3 rounded-lg px-3 py-2 text-sm" style={{ background: "var(--danger-soft)", color: "var(--danger)" }}>{error}</p>}

        <button type="button" onClick={pay} className="btn btn-primary mt-5 w-full" disabled={loading || done}>
          {done ? <><Icon name="check" size={16} /> Paiement confirmé</> : loading ? "Traitement…" : `Payer ${formatXof(amount)}`}
        </button>
        <p className="mt-3 text-center text-[10.5px] faint">
          En production, ce simulateur est remplacé par KKiaPay / FedaPay. Aucun numéro de carte n'est stocké.
        </p>
      </div>
    </div>
  );
}

export default function PaymentSimulatorPage() {
  return (
    <div className="container-ebat max-w-md py-12">
      <div className="mb-6 flex flex-col items-center text-center">
        <Logo size={40} />
        <h1 className="display mt-3 text-[26px]">Paiement Mobile Money</h1>
        <p className="mt-1 text-xs muted">Environnement de démonstration — aucun débit réel.</p>
      </div>
      <Suspense fallback={<div className="surface p-10 text-center text-sm muted">Chargement…</div>}>
        <SimulatorInner />
      </Suspense>
    </div>
  );
}
