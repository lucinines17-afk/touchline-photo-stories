import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { BodartProvider } from "@/components/bodart/bodart-provider";
import { SelectionSheet } from "@/components/bodart/selection-sheet";
import { SiteFooter } from "@/components/bodart/site-footer";
import { SiteHeader } from "@/components/bodart/site-header";
import { supabase } from "@/integrations/supabase/client";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 pt-20">
      <div className="max-w-xl text-center">
        <p className="eyebrow text-muted-foreground">Erro 404</p>
        <h1 className="display-type mt-5 text-7xl sm:text-9xl">Fora de campo</h1>
        <p className="mt-5 text-sm leading-7 text-muted-foreground">
          A página que você procura não existe ou foi movida.
        </p>
        <Link to="/" className="mt-8 inline-flex bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5">
      <div className="max-w-md text-center">
        <h1 className="display-type text-5xl">Não foi possível carregar</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          Algo saiu do esperado. Tente atualizar a página para continuar.
        </p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-7 bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "BODART — Encontre suas fotos de jogo" },
      { name: "description", content: "Encontre seu jogo, abra a galeria e selecione suas fotografias esportivas na BODART." },
      { name: "author", content: "BODART" },
      { property: "og:title", content: "BODART — Encontre suas fotos de jogo" },
      { property: "og:description", content: "Seu jogo. Suas fotos. Encontre sua partida e selecione seus melhores momentos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Manrope:wght@400;500;600;700&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function ScrollManager() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const hash = useRouterState({ select: (state) => state.location.hash });

  useEffect(() => {
    if (hash) {
      document.getElementById(hash)?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event === "SIGNED_OUT") queryClient.clear();
      else void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <BodartProvider>
        <ScrollManager />
        <SiteHeader />
        <main><Outlet /></main>
        <div className="pb-[calc(5.5rem+env(safe-area-inset-bottom))]"><SiteFooter /></div>
        <SelectionSheet />
        <Toaster position="bottom-right" />
      </BodartProvider>
    </QueryClientProvider>
  );
}
