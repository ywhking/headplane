import type { TranslationSchema } from "./types";

// Dynamic imports enable Vite code-splitting per language.
// Each language file is a separate chunk, loaded on demand.
const translationModules: Record<string, () => Promise<{ default: TranslationSchema }>> = {
  en: () => import("./translations/en.json"),
  zh: () => import("./translations/zh.json"),
};

// In-memory cache avoids re-importing on every request.
const cache = new Map<string, TranslationSchema>();

/**
 * Load translation data for the given language.
 * Falls back to English for unknown languages.
 * Results are cached in-memory for the process lifetime.
 */
export async function loadTranslations(lang: string): Promise<TranslationSchema> {
  const loader = translationModules[lang];
  if (!loader) {
    // Unknown language -- fall back to English
    return loadTranslations("en");
  }

  const cached = cache.get(lang);
  if (cached) return cached;

  const mod = await loader();
  cache.set(lang, mod.default);
  return mod.default;
}
