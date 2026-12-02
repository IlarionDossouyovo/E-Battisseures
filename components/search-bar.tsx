"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

export function SearchBar({ initialQuery = "", large = false }: { initialQuery?: string; large?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
  }

  function toggleVoice() {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
    const Recognition = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceError("Recherche vocale non disponible sur ce navigateur.");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition = new Recognition();
    recognition.lang = "fr-FR";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setQuery(transcript);
      setListening(false);
      if (transcript) router.push(`/catalogue?q=${encodeURIComponent(transcript)}`);
    };
    recognition.onerror = () => {
      setListening(false);
      setVoiceError("La dictée a échoué. Vérifiez l'autorisation micro.");
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
    setVoiceError(null);
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div
        className="flex items-center gap-2 rounded-full border p-1.5 pl-4"
        style={{ background: "var(--surface)", borderColor: "var(--border-strong)", boxShadow: "var(--shadow)" }}
      >
        <Icon name="search" size={large ? 20 : 18} style={{ color: "var(--text-faint)" }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={large ? "Ciment, fer à béton, carrelage, outillage…" : "Rechercher un produit"}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          style={{ color: "var(--text)" }}
          aria-label="Rechercher un produit"
        />
        <button
          type="button"
          onClick={toggleVoice}
          className="btn btn-ghost !p-2"
          aria-label="Recherche vocale"
          title="Recherche vocale"
          style={listening ? { color: "var(--danger)" } : undefined}
        >
          <Icon name="mic" size={18} />
        </button>
        <button type="submit" className="btn btn-primary btn-sm">Chercher</button>
      </div>
      {listening && <p className="mt-2 pl-4 text-xs" style={{ color: "var(--accent-strong)" }}>Écoute en cours… parlez maintenant.</p>}
      {voiceError && <p className="mt-2 pl-4 text-xs" style={{ color: "var(--danger)" }}>{voiceError}</p>}
    </form>
  );
}
