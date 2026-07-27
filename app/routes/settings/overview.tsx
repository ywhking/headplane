import { ArrowRight } from "lucide-react";
import { useLocation, useSubmit } from "react-router";

import Link from "~/components/link";
import PageError from "~/components/page-error";
import Select from "~/components/select";
import { useTranslation } from "~/i18n/client";
import { LANGUAGE_LABELS, SUPPORTED_LANGUAGES } from "~/i18n/types";
import { headscaleConfigContext, oidcContext } from "~/server/context";

import type { Route } from "./+types/overview";

const languageOptions = SUPPORTED_LANGUAGES.map((lang) => ({
  value: lang,
  label: LANGUAGE_LABELS[lang],
}));

export async function loader({ context }: Route.LoaderArgs) {
  const headscaleConfig = context.get(headscaleConfigContext);
  const oidc = context.get(oidcContext);

  return {
    config: headscaleConfig.writable(),
    isOidcEnabled: oidc.state === "enabled" && oidc.value.status().state === "ready",
  };
}

export default function Page({ loaderData: { config, isOidcEnabled } }: Route.ComponentProps) {
  const { t, lang } = useTranslation();
  const submit = useSubmit();
  const location = useLocation();
  const returnTo = location.pathname + location.search;

  const handleLanguageChange = (value: string | null) => {
    if (value && value !== lang) {
      submit({ language: value, returnTo }, { action: "/api/language", method: "POST" });
    }
  };

  return (
    <div className="flex max-w-(--breakpoint-lg) flex-col gap-8">
      <div className="flex w-full flex-col sm:w-2/3">
        <h1 className="mb-4 text-2xl font-medium">{t("settings.title")}</h1>
        <p>{t("settings.description")}</p>
      </div>

      {/* Language Selector */}
      <div className="flex w-full flex-col sm:w-2/3">
        <h1 className="mb-4 text-2xl font-medium">{t("settings.language.title")}</h1>
        <p>{t("settings.language.description")}</p>
      </div>
      <div className="w-full sm:w-2/3">
        <Select
          label={t("settings.language.label")}
          items={languageOptions}
          value={lang}
          onValueChange={handleLanguageChange}
        />
      </div>

      <div className="flex w-full flex-col sm:w-2/3">
        <h1 className="mb-4 text-2xl font-medium">{t("settings.preAuthKeys.title")}</h1>
        <p>
          {t("settings.preAuthKeys.description")}{" "}
          <Link external styled to="https://tailscale.com/kb/1085/auth-keys/">
            {t("settings.preAuthKeys.tailscaleDocs")}
          </Link>
        </p>
      </div>
      <Link to="/settings/auth-keys">
        <div className="flex items-center text-lg font-medium">
          {t("settings.preAuthKeys.manage")}
          <ArrowRight className="ml-2 h-5 w-5" />
        </div>
      </Link>
      <div className="flex w-full flex-col sm:w-2/3">
        <h1 className="mb-4 text-2xl font-medium">{t("settings.agent.title")}</h1>
        <p>{t("settings.agent.description")}</p>
      </div>
      <Link to="/settings/agent">
        <div className="flex items-center text-lg font-medium">
          {t("settings.agent.settings")}
          <ArrowRight className="ml-2 h-5 w-5" />
        </div>
      </Link>
      {config && isOidcEnabled ? (
        <>
          <div className="flex w-full flex-col sm:w-2/3">
            <h1 className="mb-4 text-2xl font-medium">{t("settings.restrictions.title")}</h1>
            <p>
              {t("settings.restrictions.description")}{" "}
              <Link external styled to="https://headscale.net/stable/ref/oidc/#basic-configuration">
                {t("settings.restrictions.learnMore")}
              </Link>
            </p>
          </div>
          <Link to="/settings/restrictions">
            <div className="flex items-center text-lg font-medium">
              {t("settings.restrictions.manage")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </div>
          </Link>
        </>
      ) : undefined}
    </div>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return <PageError error={error} page="Settings" />;
}
