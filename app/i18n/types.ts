import en from "./translations/en.json";

/** The JSON shape of a translation file. All language files must match this structure. */
export type TranslationSchema = typeof en;

export type Language = "en" | "zh";

/** All supported languages, in display order. Add new languages here. */
export const SUPPORTED_LANGUAGES: readonly Language[] = ["en", "zh"];

/** Human-readable labels for each language (shown in the language selector). */
export const LANGUAGE_LABELS: Record<Language, string> = {
  en: "English",
  zh: "中文",
};
