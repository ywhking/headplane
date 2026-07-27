import { createCookie } from "react-router";

import type { Language } from "~/i18n/types";
import { SUPPORTED_LANGUAGES } from "~/i18n/types";

const cookie = createCookie("language", {
  maxAge: 34560000, // 400 days, same as color-scheme
  sameSite: "lax",
});

export function isValidLanguage(val: unknown): val is Language {
  return typeof val === "string" && (SUPPORTED_LANGUAGES as readonly string[]).includes(val);
}

export async function getLanguage(request: Request): Promise<Language> {
  const header = request.headers.get("Cookie");
  const vals = await cookie.parse(header);
  return isValidLanguage(vals?.language) ? vals.language : "zh";
}

export function setLanguage(language: Language): Promise<string> {
  return cookie.serialize({ language });
}
