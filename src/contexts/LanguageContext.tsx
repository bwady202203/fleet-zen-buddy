import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { parseUiLanguage, translateLabel, UI_LANGUAGE_STORAGE_KEY, type UiLanguage } from "@/lib/uiLanguage";

type LanguageContextValue = {
  language: UiLanguage;
  toggleLanguage: () => void;
  /** Translates an Arabic navigation label into the chosen language. */
  t: (label: string) => string;
};

const LanguageContext = createContext<LanguageContextValue>({
  language: "ar",
  toggleLanguage: () => undefined,
  t: (label) => label,
});

const readStoredLanguage = (): UiLanguage => {
  try {
    return parseUiLanguage(localStorage.getItem(UI_LANGUAGE_STORAGE_KEY));
  } catch {
    return "ar";
  }
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<UiLanguage>(readStoredLanguage);

  const toggleLanguage = useCallback(() => {
    setLanguage((current) => {
      const next: UiLanguage = current === "ar" ? "en" : "ar";
      try {
        localStorage.setItem(UI_LANGUAGE_STORAGE_KEY, next);
      } catch {
        // The choice still applies for this visit when storage is unavailable.
      }
      return next;
    });
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({ language, toggleLanguage, t: (label) => translateLabel(label, language) }),
    [language, toggleLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);
