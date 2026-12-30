import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const LANGS = ["en", "ja"] as const;
export type Lang = (typeof LANGS)[number];

/** One piece of content in every supported language. */
export type Bi<V = string> = Readonly<Record<Lang, V>>;

const STORAGE_KEY = "lang";

function initialLang(): Lang {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "en" || saved === "ja") return saved;
  return navigator.language.toLowerCase().startsWith("ja") ? "ja" : "en";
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

/** Returns a picker for the current language: `t({ en: "Add", ja: "足す" })`. */
export function useT() {
  const lang = useLang();
  return <V,>(b: Bi<V>): V => b[lang];
}

/** Writes words as text: with spaces between them in English, and run together in Japanese. */
export const joinWords = (lang: Lang, words: readonly string[]) => words.join(lang === "ja" ? "" : " ");

/** Inline bilingual JSX: `<T en={<>An <b>AND</b> gate</>} ja={<><b>AND</b> ゲート</>} />`. */
export function T(props: Bi<ReactNode>) {
  return <>{props[useLang()]}</>;
}
