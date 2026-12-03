import { useCallback, useEffect, useRef, useState } from "react";

/** Browser speech recognition (Arabic). Appends each final phrase via onText. */
export function useSpeechToText(onText: (text: string) => void, lang = "ar-SA") {
  const Ctor = typeof window !== "undefined" ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) : null;
  const [listening, setListening] = useState(false);
  const recRef = useRef<any>(null);
  const cbRef = useRef(onText);
  cbRef.current = onText;

  const stop = useCallback(() => { recRef.current?.stop(); recRef.current = null; setListening(false); }, []);
  const start = useCallback(() => {
    if (!Ctor || recRef.current) return;
    const rec = new Ctor();
    rec.lang = lang; rec.continuous = true; rec.interimResults = false;
    rec.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) { const t = e.results[i][0].transcript.trim(); if (t) cbRef.current(t); }
      }
    };
    rec.onend = () => { recRef.current = null; setListening(false); };
    rec.onerror = () => { recRef.current = null; setListening(false); };
    recRef.current = rec; rec.start(); setListening(true);
  }, [Ctor, lang]);

  useEffect(() => () => recRef.current?.stop(), []);
  return { supported: !!Ctor, listening, start, stop };
}
