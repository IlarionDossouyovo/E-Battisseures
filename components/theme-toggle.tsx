"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const current = (document.documentElement.dataset.theme as "light" | "dark" | undefined) ?? "light";
    setTheme(current);
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("ebat_theme", next);
  }

  return (
    <button type="button" onClick={toggle} className="btn btn-ghost !p-2" aria-label="Changer de thème">
      <Icon name={theme === "dark" ? "sun" : "moon"} size={19} />
    </button>
  );
}
