import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "Panier et devis" };

export default function CartPage() {
  return (
    <div className="container-ebat py-10">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-strong)" }}>Commande</p>
      <h1 className="display mt-1 text-[32px]">Panier & devis</h1>
      <p className="mb-7 mt-2 text-sm muted">Vérifiez les quantités, générez un devis partageable ou passez commande.</p>
      <CartView />
    </div>
  );
}
