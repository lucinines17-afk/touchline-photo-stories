import { ArrowRight, ArrowUpRight, Check, Images, Search, Trophy, X } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { useBodart } from "@/components/bodart/bodart-provider";
import { GameCard } from "@/components/bodart/game-card";
import { LatestEventsCarousel } from "@/components/bodart/latest-events-carousel";
import {
  championshipOptions,
  latestAlbumsOptions,
  PAGE_SIZE,
  publicAlbumsOptions,
} from "@/lib/albums";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ q: z.string().optional(), championship: z.string().optional(), page: z.number().optional() }),
  head: () => ({
    meta: [
      { title: "BODART — Encontre suas fotos de jogo" },
      { name: "description", content: "Busque sua equipe ou campeonato, encontre a galeria do jogo e selecione suas fotos na BODART." },
      { property: "og:title", content: "BODART — Encontre suas fotos de jogo" },
      { property: "og:description", content: "Seu jogo. Suas fotos. Encontre sua partida e selecione seus melhores momentos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loaderDeps: ({ search }) => ({ page: Math.max(0, Math.floor(search.page ?? 0)), q: search.q ?? "", championship: search.championship ?? "" }),
  loader: async ({ context, deps }) => {
    const [pageData, latestData, championships] = await Promise.all([
      context.queryClient.ensureQueryData(publicAlbumsOptions(deps.page, deps.q, deps.championship)),
      context.queryClient.ensureQueryData(latestAlbumsOptions()),
      context.queryClient.ensureQueryData(championshipOptions()),
    ]);
    return { pageData, latestData, championships };
  },
  errorComponent: () => <p className="px-5 pt-32">Não foi possível carregar os álbuns. Atualize para tentar novamente.</p>,
  notFoundComponent: () => <p className="px-5 pt-32">Página não encontrada.</p>,
  component: Index,
});

function Index() {
  const { page, setPage } = useBodart();
  const loaded = Route.useLoaderData();
  const { q = "", championship = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = useQuery(publicAlbumsOptions(page, q, championship));
  const latestQuery = useQuery(latestAlbumsOptions());
  const championshipQuery = useQuery(championshipOptions());
  const { games, total } = query.data ?? loaded.pageData;
  const latestGames = (latestQuery.data ?? loaded.latestData).games.slice(0, 6);
  const championships = championshipQuery.data ?? loaded.championships;
  const error = query.error ? "Não foi possível atualizar os álbuns. Tente novamente." : null;
  const latestError = latestQuery.error ? "Não foi possível atualizar os últimos eventos." : null;
  const filtering = q.trim() !== "" || championship !== "";

  return (
    <>
      <section id="jogos" aria-labelledby="ultimos-eventos-titulo" className="scroll-mt-20 pt-[104px] sm:pt-32">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
          <div className="mb-5 flex items-end justify-between gap-3">
            <h1 id="ultimos-eventos-titulo" className="display-type text-3xl sm:text-4xl">Últimos eventos</h1>
            {latestGames.length ? <span className="shrink-0 text-xs text-muted-foreground">Mais recentes primeiro</span> : null}
          </div>

          {latestError ? (
            <p role="alert" className="rounded-xl border border-dashed px-6 py-12 text-center text-sm">{latestError}</p>
          ) : latestGames.length ? (
            <LatestEventsCarousel games={latestGames} />
          ) : (
            <div className="rounded-xl border border-dashed px-6 py-12 text-center">
              <Search className="mx-auto mb-4 size-7 text-brand" />
              <h2 className="text-lg font-semibold">Nenhum álbum publicado ainda</h2>
              <p className="mt-2 text-sm text-muted-foreground">As fotografias aparecerão aqui quando o administrador publicar o primeiro álbum.</p>
            </div>
          )}

          <div className="mt-10 border-t pt-8">
            <h2 className="display-type mb-5 text-3xl sm:text-4xl">Encontre seu jogo</h2>
            <div role="search" className="mb-5 flex h-14 items-center gap-3 rounded-lg border bg-card px-4 focus-within:ring-2 focus-within:ring-ring">
              <Search className="size-5 shrink-0 text-brand" />
              <input
                type="search"
                aria-label="Buscar equipe, jogo ou campeonato"
                placeholder="Busque sua equipe ou campeonato"
                value={q}
                onChange={(event) => { const value = event.target.value; void navigate({ search: (prev) => ({ ...prev, q: value || undefined, page: undefined }), replace: true, resetScroll: false }); }}
                className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>

            <div className="mb-7 flex flex-wrap gap-2" aria-label="Filtrar por campeonato">
              <button type="button" aria-pressed={!championship} onClick={() => void navigate({ search: (prev) => ({ ...prev, championship: undefined, page: undefined }), resetScroll: false })} className={`min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors ${!championship ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent"}`}>Todos os jogos</button>
              {championships.map((item) => (
                <button key={item.id} type="button" aria-pressed={championship === item.id} onClick={() => void navigate({ search: (prev) => ({ ...prev, championship: item.id, page: undefined }), resetScroll: false })} className={`min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors ${championship === item.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent"}`}>{item.name}</button>
              ))}
            </div>

            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="display-type text-3xl sm:text-4xl">{filtering ? "Resultados da busca" : "Todos os álbuns"}</h2>
              <span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{games.length} {games.length === 1 ? "jogo" : "jogos"}</span>
            </div>
            {filtering ? <button type="button" onClick={() => void navigate({ search: {}, resetScroll: false })} className="mb-5 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-muted-foreground"><X className="size-4" />Limpar filtros</button> : null}
            {error ? <p role="alert" className="py-8">{error}</p> : games.length ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">{games.map((game) => <GameCard key={game.id} game={game} />)}</div>
            ) : filtering ? (
              <div className="rounded-xl border border-dashed px-6 py-12 text-center">
                <Search className="mx-auto mb-4 size-7 text-brand" />
                <h3 className="text-lg font-semibold">Nenhum jogo encontrado</h3>
                <p className="mt-2 text-sm text-muted-foreground">Tente outro nome de equipe ou remova os filtros.</p>
                <button type="button" onClick={() => void navigate({ search: {}, resetScroll: false })} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground">Ver todos os jogos <ArrowRight className="size-4" /></button>
              </div>
            ) : null}
            {total > PAGE_SIZE ? <div className="mt-6 flex items-center justify-between gap-3"><button className="min-h-11 rounded-lg border px-4 text-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Página anterior</button><span className="text-xs">Página {page + 1}</span><button className="min-h-11 rounded-lg border px-4 text-sm" disabled={(page + 1) * PAGE_SIZE >= total} onClick={() => setPage(page + 1)}>Próxima página</button></div> : null}
          </div>
        </div>
      </section>

      <section id="campeonatos" className="scroll-mt-24 py-12 sm:py-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
          <div className="mb-6 flex items-center gap-3"><Trophy className="size-6 text-brand" /><h2 className="display-type text-3xl sm:text-4xl">Explore por campeonato</h2></div>
          <div className="grid gap-3 sm:grid-cols-3">
            {championships.map((item) => {
              const count = games.filter((game) => game.championshipId === item.id).length;
              return <Link key={item.id} to="/" search={{ championship: item.id, page: undefined }} hash="jogos" className="flex items-center justify-between gap-3 rounded-xl border bg-card p-5 transition-colors hover:border-brand"><div className="min-w-0"><p className="mb-2 text-[0.6rem] font-semibold uppercase tracking-wider text-brand">{item.category}</p><h3 className="text-sm font-bold">{item.name}</h3><p className="mt-2 text-xs text-muted-foreground">{count} {count === 1 ? "jogo" : "jogos"} · {item.season}</p></div><ArrowUpRight className="size-5 shrink-0 text-brand" /></Link>;
            })}
          </div>
          <div className="mt-9 flex items-start gap-3 rounded-xl bg-brand-soft p-5">
            <Check className="mt-0.5 size-5 shrink-0 text-brand" />
            <div><h3 className="text-sm font-semibold">Escolha suas fotos com calma</h3><p className="mt-2 text-xs leading-6 text-muted-foreground">Abra a galeria, amplie as imagens e reúna suas favoritas em Minha seleção. Compras estarão disponíveis em uma próxima etapa; nenhuma cobrança é feita agora.</p></div>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[0.65rem] text-muted-foreground"><Images className="size-3.5" />Álbuns publicados pela BODART. Sua seleção fica disponível nesta sessão; pagamentos ainda não estão disponíveis.</p>
        </div>
      </section>
    </>
  );
}
