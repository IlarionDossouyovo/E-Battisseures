"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function InstallButton() {
  const [deferred, setDeferred] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as InstallPrompt);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!deferred) {
      document.getElementById("etapes-installation")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    await deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.origin + "/installer");
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={install} className="btn btn-primary !px-5 !py-3">
        <Icon name={installed ? "check" : "download"} size={17} />
        {installed ? "Application installée" : "Installer maintenant"}
      </button>
      <button type="button" onClick={copyLink} className="btn !px-4 !py-3">
        <Icon name={copied ? "check" : "doc"} size={16} /> {copied ? "Lien copié" : "Copier le lien"}
      </button>
    </div>
  );
}
