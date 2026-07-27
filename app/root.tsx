import type { MetaFunction } from "react-router";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  unstable_useRoute as useRoute,
} from "react-router";

import { LiveDataProvider } from "~/utils/live-data";
import ToastProvider from "~/utils/toast-provider";

import type { Route } from "./+types/root";
import { ErrorBanner } from "./components/error-banner";

import "@fontsource-variable/inter/opsz.css";
import "./tailwind.css";
import { TranslationProvider } from "./i18n/client";
import { loadTranslations } from "./i18n/server";
import { getColorScheme } from "./utils/color-scheme";
import { getLanguage } from "./utils/language";

export const meta: MetaFunction = () => [
  { title: "Headplane" },
  {
    name: "description",
    content: "A frontend for the headscale coordination server",
  },
];

export async function loader({ request }: Route.LoaderArgs) {
  const colorScheme = await getColorScheme(request);
  const lang = await getLanguage(request);
  const translations = await loadTranslations(lang);
  return { colorScheme, lang, translations };
}

export function Layout({ children }: { readonly children: React.ReactNode }) {
  const { loaderData } = useRoute("root");

  // Safe defaults for error boundary cases where loaderData may be absent
  const lang = loaderData?.lang ?? "en";
  const translations = loaderData?.translations ?? {};

  // LiveDataProvider is wrapped at the top level since dialogs and things
  // that control its state are usually open in portal containers which
  // are not a part of the normal React tree.
  return (
    <LiveDataProvider>
      <TranslationProvider lang={lang} translations={translations as Record<string, unknown>}>
        <html
          lang={lang}
          className={
            loaderData?.colorScheme === "dark"
              ? "dark"
              : loaderData?.colorScheme === "light"
                ? "light"
                : ""
          }
        >
          <head>
            <meta charSet="utf-8" />
            <meta content="width=device-width, initial-scale=1" name="viewport" />
            <Meta />
            <Links />
            <link href={`${__PREFIX__}/favicon.ico`} rel="icon" />
          </head>
          <body className="w-full overflow-x-hidden overscroll-none dark:bg-mist-900 dark:text-mist-50">
            {children}
            <ToastProvider />
            <ScrollRestoration />
            <Scripts />
          </body>
        </html>
      </TranslationProvider>
    </LiveDataProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return (
    <div className="flex h-screen w-screen items-center justify-center p-4">
      <ErrorBanner className="max-w-2xl" error={error} />
    </div>
  );
}

export default function App() {
  return <Outlet />;
}
