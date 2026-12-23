import { ArrowRight, ArrowUpRight, Camera, Check, Images, Search, Trophy, X } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { useBodart } from "@/components/bodart/bodart-provider";
import { GameCard } from "@/components/bodart/game-card";
import { formatGameDate, getFeaturedGame } from "@/data/bodart";
import { publicAlbumsOptions, championshipOptions, PAGE_SIZE } from "@/lib/albums";
import { filterGames } from "@/lib/game-search";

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
  loaderDeps: ({search}) => ({page:Math.max(0,Math.floor(search.page ?? 0)),q:search.q ?? "",championship:search.championship ?? ""}),
  loader: async ({ context, deps }) => { const [pageData, championships] = await Promise.all([context.queryClient.ensureQueryData(publicAlbumsOptions(deps.page,deps.q,deps.championship)), context.queryClient.ensureQueryData(championshipOptions())]); return {pageData, championships}; },
  errorComponent: () => <p className="px-5 pt-32">Não foi possível carregar os álbuns. Atualize para tentar novamente.</p>,
  notFoundComponent: () => <p className="px-5 pt-32">Página não encontrada.</p>,
  component: Index,
});

function Index() {
  const { page, setPage } = useBodart();
  const loaded = Route.useLoaderData();
  const { q = "", championship = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const query = useQuery(publicAlbumsOptions(page,q,championship));
  const championshipQuery = useQuery(championshipOptions());
  const { games, total } = query.data ?? loaded.pageData;
  const championships = championshipQuery.data ?? loaded.championships;
  const loading = false;
  const error = query.error ? "Não foi possível atualizar os álbuns. Tente novamente." : null;
  const featuredGame = getFeaturedGame(games);
  const filteredGames = games;
  const filtering = q.trim() !== "" || championship !== "";

  return (
    <>
      <section id="jogos" className="scroll-mt-20 pt-[104px] sm:pt-32">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
          <div className="mb-7 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="eyebrow mb-3 text-brand">Fotografia esportiva · BODART</p>
              <h1 className="display-type text-[3rem] leading-[0.95] sm:text-7xl">Seu jogo.<br className="sm:hidden" /> Suas fotos.</h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">Encontre sua partida e selecione os momentos que são seus.</p>
            </div>
            <div className="flex items-center gap-4 text-[0.65rem] font-semibold text-muted-foreground sm:gap-6">
              <span className="flex items-center gap-2"><span className="grid size-6 place-items-center rounded-full bg-brand-soft text-brand">1</span>Encontre</span>
              <span className="flex items-center gap-2"><span className="grid size-6 place-items-center rounded-full bg-brand-soft text-brand">2</span>Explore</span>
              <span className="flex items-center gap-2"><span className="grid size-6 place-items-center rounded-full bg-brand-soft text-brand">3</span>Selecione</span>
            </div>
          </div>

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

          {!filtering && featuredGame ? (
            <Link to="/galerias/$gameId" params={{ gameId: featuredGame.id }} className="group mb-9 grid overflow-hidden rounded-xl border bg-card md:grid-cols-[1.3fr_1fr]">
              <div className="relative aspect-[16/9] overflow-hidden bg-muted md:aspect-auto md:min-h-72">
                <img src={featuredGame.cover} alt={`Fotografia da partida ${featuredGame.home} x ${featuredGame.away}`} width={1536} height={1024} fetchPriority="high" className="size-full object-cover md:absolute md:inset-0" />
                <span className="absolute left-4 top-4 rounded-full bg-photo-overlay/85 px-3 py-2 text-[0.6rem] font-bold uppercase tracking-wider text-photo-foreground">Último álbum</span>
              </div>
              <div className="flex flex-col justify-center p-5 sm:p-8">
                <p className="eyebrow mb-3 text-brand">{formatGameDate(featuredGame.date)} · {featuredGame.round}</p>
                <h2 className="display-type text-3xl leading-tight sm:text-4xl">{featuredGame.home} <span className="text-brand">×</span> {featuredGame.away}</h2>
                <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Camera className="size-4" />{featuredGame.photoCount ?? featuredGame.photos.length} fotos para explorar</p>
                <span className="mt-5 flex min-h-11 items-center justify-between border-t pt-4 text-xs font-bold">Abrir galeria <ArrowUpRight className="size-5 text-brand" /></span>
              </div>
            </Link>
          ) : null}

          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="display-type text-3xl sm:text-4xl">{filtering ? "Resultados da busca" : "Últimos eventos"}</h2>
            <span className="shrink-0 text-xs text-muted-foreground" aria-live="polite">{filteredGames.length} {filteredGames.length === 1 ? "jogo" : "jogos"}</span>
          </div>
          {filtering ? <button type="button" onClick={() => void navigate({ search: {}, resetScroll: false })} className="mb-5 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-muted-foreground"><X className="size-4" />Limpar filtros</button> : null}
          {loading ? <p role="status" className="py-8">Carregando álbuns...</p> : error ? <p role="alert" className="py-8">{error}</p> : filteredGames.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">{filteredGames.map((game) => <GameCard key={game.id} game={game} />)}</div>
          ) : (
            <div className="rounded-xl border border-dashed px-6 py-12 text-center">
              <Search className="mx-auto mb-4 size-7 text-brand" />
              <h3 className="text-lg font-semibold">{filtering ? "Nenhum jogo encontrado" : "Nenhum álbum publicado ainda"}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{filtering ? "Tente outro nome de equipe ou remova os filtros." : "As fotografias aparecerão aqui quando o administrador publicar o primeiro álbum."}</p>
              <button type="button" onClick={() => void navigate({ search: {}, resetScroll: false })} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground">Ver todos os jogos <ArrowRight className="size-4" /></button>
            </div>
          )}
          {total > PAGE_SIZE ? <div className="mt-6 flex items-center justify-between gap-3"><button className="min-h-11 rounded-lg border px-4 text-sm" disabled={page === 0} onClick={() => setPage(page-1)}>Página anterior</button><span className="text-xs">Página {page+1}</span><button className="min-h-11 rounded-lg border px-4 text-sm" disabled={(page+1)*PAGE_SIZE >= total} onClick={() => setPage(page+1)}>Próxima página</button></div> : null}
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
