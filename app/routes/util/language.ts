import { data, redirect } from "react-router";

import { isValidLanguage, setLanguage } from "~/utils/language";

import type { Route } from "./+types/language";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const language = formData.get("language");
  const returnTo = safeRedirect(formData.get("returnTo"));

  if (!language || !isValidLanguage(language)) {
    throw data("Bad Request", { status: 400 });
  }

  return redirect(returnTo, {
    headers: {
      "Set-Cookie": await setLanguage(language),
    },
  });
}

// Stolen from react-router thanks!
function safeRedirect(to: FormDataEntryValue | null) {
  if (!to || typeof to !== "string") {
    return "/";
  }

  if (!to.startsWith("/") || to.startsWith("//")) {
    return "/";
  }

  return to;
}
