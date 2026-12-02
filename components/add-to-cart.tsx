"use client";

import { useState } from "react";
import { Icon } from "./icons";
import { useCart, type CartItem } from "./cart-provider";

export function AddToCart({ product, compact = false }: { product: Omit<CartItem, "quantity">; compact?: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    add(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      className={`btn ${compact ? "btn-sm w-full" : "btn-primary"} ${added ? "!border-transparent" : ""}`}
      style={added ? { background: "var(--ok)", color: "#fff" } : undefined}
    >
      <Icon name={added ? "check" : "plus"} size={15} />
      {added ? "Ajouté au panier" : "Ajouter au panier"}
    </button>
  );
}
