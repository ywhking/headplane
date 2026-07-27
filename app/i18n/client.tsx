import { createContext, useCallback, useContext } from "react";

interface I18nContextValue {
  lang: string;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * Provides translation context to all child components.
 * Wrap this around the app root (inside LiveDataProvider, outside <html>).
 */
export function TranslationProvider({
  children,
  lang,
  translations,
}: {
  children: React.ReactNode;
  lang: string;
  translations: Record<string, unknown>;
}) {
  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      const keys = key.split(".");
      let value: unknown = translations;
      for (const k of keys) {
        if (value === null || typeof value !== "object") return key;
        value = (value as Record<string, unknown>)[k];
      }
      if (typeof value !== "string") return key;

      if (params) {
        return value.replace(/\{(\w+)\}/g, (_, k: string) => String(params[k] ?? `{${k}}`));
      }
      return value;
    },
    [translations],
  );

  return <I18nContext.Provider value={{ lang, t }}>{children}</I18nContext.Provider>;
}

/**
 * Hook to access translation functionality.
 * Returns the current language and a translation function.
 *
 * @example
 * const { t, lang } = useTranslation();
 * return <h1>{t("settings.title")}</h1>;
 */
export function useTranslation(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useTranslation must be used within a TranslationProvider");
  }
  return ctx;
}
