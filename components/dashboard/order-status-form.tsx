"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = [
  ["PENDING", "En attente"],
  ["CONFIRMED", "Confirmée"],
  ["PREPARING", "Préparation"],
  ["SHIPPED", "Expédiée"],
  ["DELIVERED", "Livrée"],
  ["CANCELLED", "Annulée"],
] as const;

export function OrderStatusForm({ orderId, status }: { orderId: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function update(next: string) {
    setValue(next);
    setLoading(true);
    setError(null);
    const response = await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Mise à jour impossible");
      setValue(status);
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <select
        className="input !w-auto !py-1.5 text-[11px]"
        value={value}
        disabled={loading}
        onChange={(event) => update(event.target.value)}
        aria-label="Changer le statut de la commande"
      >
        {STATUSES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
      </select>
      {error && <span className="text-[10px]" style={{ color: "var(--danger)" }}>{error}</span>}
    </div>
  );
}
