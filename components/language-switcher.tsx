"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { LANGUAGES } from "@/lib/languages";

declare global {
  interface Window {
    google?: { translate: { TranslateElement: new (options: Record<string, unknown>, elementId: string) => unknown } };
    __ebatGoogleTranslateInit?: () => void;
  }
}

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function readCookie(name: string) {
  return document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

export function LanguageSwitcher() {
  const [language, setLanguage] = useState("fr");

  useEffect(() => {
    const current = readCookie("ebat_lang") ?? "fr";
    setLanguage(current);
    document.documentElement.lang = current === "fr" ? "fr" : current;
    if (current === "fr" || document.getElementById("ebat-google-translate-script")) return;

    if (readCookie("googtrans") !== `/fr/${current}`) {
      document.cookie = `googtrans=/fr/${current};path=/;max-age=${COOKIE_MAX_AGE};SameSite=Lax`;
      window.location.reload();
      return;
    }

    window.__ebatGoogleTranslateInit = () => {
      if (!window.google) return;
      new window.google.translate.TranslateElement(
        {
          pageLanguage: "fr",
          includedLanguages: LANGUAGES.map((item) => item.code).join(","),
          autoDisplay: false,
        },
        "ebat-google-translate",
      );
    };

    const script = document.createElement("script");
    script.id = "ebat-google-translate-script";
    script.src = "https://translate.google.com/translate_a/element.js?cb=__ebatGoogleTranslateInit";
    script.async = true;
    document.body.appendChild(script);

    const hideTranslateChrome = () => {
      document.querySelectorAll<HTMLIFrameElement>("iframe").forEach((frame) => {
        const src = frame.getAttribute("src") ?? "";
        if (frame.className.includes("goog") || frame.className.includes("VIpgJd") || frame.id.startsWith(":") || src.includes("translate.google")) {
          frame.style.setProperty("display", "none", "important");
        }
      });
      document.body.style.setProperty("top", "0", "important");
    };
    hideTranslateChrome();
    const timer = window.setInterval(hideTranslateChrome, 400);
    window.setTimeout(() => window.clearInterval(timer), 8000);
  }, []);

  function change(next: string) {
    document.cookie = `ebat_lang=${next};path=/;max-age=${COOKIE_MAX_AGE};SameSite=Lax`;
    document.cookie =
      next === "fr"
        ? "googtrans=;path=/;max-age=0;SameSite=Lax"
        : `googtrans=/fr/${next};path=/;max-age=${COOKIE_MAX_AGE};SameSite=Lax`;
    window.location.reload();
  }

  return (
    <>
    <label className="language-switcher" title="Traduire cette page">
      <Icon name="globe" size={16} />
      <span className="sr-only">Langue</span>
      <select value={language} onChange={(event) => change(event.target.value)} aria-label="Choisir la langue">
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>{item.label}</option>
        ))}
      </select>
    </label>
    <div id="ebat-google-translate" aria-hidden="true" />
    </>
  );
}
