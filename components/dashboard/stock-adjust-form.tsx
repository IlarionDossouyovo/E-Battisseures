"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function StockAdjustForm({ stockId, quantity }: { stockId: string; quantity: number }) {
  const router = useRouter();
  const [value, setValue] = useState(String(quantity));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const response = await fetch(`/api/stock/${stockId}/adjust`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: Number(value), note: "Ajustement depuis le tableau de bord" }),
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Ajustement impossible");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="flex items-center justify-end gap-1.5">
      <input
        className="input !w-20 !py-1.5 text-right text-[11px]"
        inputMode="numeric"
        value={value}
        onChange={(event) => setValue(event.target.value.replace(/\D/g, ""))}
        aria-label="Quantité en stock"
      />
      <button type="submit" className="btn btn-sm !px-2 !py-1.5" disabled={loading} title="Enregistrer la quantité">
        {loading ? "…" : "OK"}
      </button>
      {error && <span className="text-[10px]" style={{ color: "var(--danger)" }}>{error}</span>}
    </form>
  );
}
