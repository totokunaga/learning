import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const LANGS = ["en", "ja", "fr"] as const;
export type Lang = (typeof LANGS)[number];

/**
 * One piece of content in English and Japanese, and in French where a course has it.
 * `bun run lint:i18n` requires `fr` in the files listed in its `FRENCH` scope.
 */
export type Bi<V = string> = Readonly<{ en: V; ja: V; fr?: V }>;

/** Content in `lang`, or English where it has no French. */
export const pick = <V,>(b: Bi<V>, lang: Lang): V => b[lang] ?? b.en;

const STORAGE_KEY = "lang";

function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  const found = LANGS.find((l) => l === saved) ?? LANGS.find((l) => navigator.language.toLowerCase().startsWith(l));
  return found ?? "en";
}

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void } | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);
  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

function useLangContext() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("LangProvider is missing");
  return ctx;
}

export const useLang = () => useLangContext().lang;
export const useSetLang = () => useLangContext().setLang;

/** Returns a picker for the current language: `t({ en: "Add", ja: "足す", fr: "Additionner" })`. */
export function useT() {
  const lang = useLang();
  return <V,>(b: Bi<V>): V => pick(b, lang);
}

/** Inline translated JSX: `<T en={<>An <b>AND</b> gate</>} ja={<><b>AND</b> ゲート</>} fr={<>Une porte <b>AND</b></>} />`. */
export function T(props: Bi<ReactNode>) {
  return <>{pick(props, useLang())}</>;
}
