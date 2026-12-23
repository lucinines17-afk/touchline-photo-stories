import { Camera, ChevronRight, Images, LayoutDashboard, Settings2, Trophy } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

import { ChampionshipDialog, GameDialog, PhotoDialog } from "@/components/bodart/admin-dialogs";
import { useBodart } from "@/components/bodart/bodart-provider";
import { formatGameDate } from "@/data/bodart";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Painel administrativo | BODART" },
      { name: "description", content: "Gerencie campeonatos, jogos e fotografias no painel administrativo demonstrativo BODART." },
      { property: "og:title", content: "Painel administrativo | BODART" },
      { property: "og:description", content: "Uma visão simples e visual do acervo esportivo BODART." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

const tabs = [
  { id: "overview", label: "Visão geral", icon: LayoutDashboard },
  { id: "championships", label: "Campeonatos", icon: Trophy },
  { id: "games", label: "Jogos", icon: Camera },
  { id: "photos", label: "Fotografias", icon: Images },
] as const;

function AdminPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { championships, games, selectedPhotos } = useBodart();
  const activeTab = tabs.some((tab) => tab.id === search.tab) ? (search.tab ?? "overview") : "overview";
  const totalPhotos = games.reduce((total, game) => total + game.photos.length, 0);
  const allPhotos = games.flatMap((game) => game.photos);
  const maxPhotos = Math.max(1, ...games.map((game) => game.photos.length));

  function setTab(tab: string) {
    if (tab === "overview") {
      navigate({ to: ".", search: {} });
    } else {
      navigate({ to: ".", search: { tab } });
    }
  }

  return (
    <div className="min-h-screen pt-[72px]">
      <div className="border-b bg-card/45">
        <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-12">
          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-4 flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-foreground" /> Ambiente de demonstração
              </div>
              <h1 className="display-type text-6xl leading-none sm:text-7xl">Painel BODART</h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">Gerencie seu acervo de forma simples. Cadastros e uploads ficam disponíveis durante esta sessão.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ChampionshipDialog />
              <GameDialog />
              <PhotoDialog />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid min-w-0 max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-12 lg:py-14">
        <aside className="min-w-0">
          <nav className="flex w-full gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0" aria-label="Seções do painel">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTab(tab.id)}
                className={`flex h-12 shrink-0 items-center gap-3 px-4 text-left text-xs font-semibold uppercase tracking-wider transition-colors lg:w-full ${activeTab === tab.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
                aria-current={activeTab === tab.id ? "page" : undefined}
              >
                <tab.icon className="size-4" />{tab.label}
              </button>
            ))}
          </nav>
          <div className="mt-8 hidden border-t pt-6 lg:block">
            <Settings2 className="mb-3 size-5 text-muted-foreground" />
            <p className="text-xs leading-6 text-muted-foreground">Sem integração de pagamentos. Nenhuma informação é enviada para servidores.</p>
          </div>
        </aside>

        <div className="min-w-0">
          {activeTab === "overview" ? (
            <div className="space-y-10">
              <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                {[
                  { label: "Campeonatos", value: championships.length, note: "ativos no acervo", icon: Trophy },
                  { label: "Jogos", value: games.length, note: "galerias criadas", icon: Camera },
                  { label: "Fotografias", value: totalPhotos, note: "imagens publicadas", icon: Images },
                  { label: "Selecionadas", value: selectedPhotos.length, note: "na seleção atual", icon: ChevronRight },
                ].map((stat) => (
                  <article key={stat.label} className="border bg-card p-5 lg:p-6">
                    <div className="flex items-center justify-between text-muted-foreground"><p className="text-[0.62rem] font-semibold uppercase tracking-[0.13em]">{stat.label}</p><stat.icon className="size-4" /></div>
                    <strong className="display-type mt-6 block text-5xl">{String(stat.value).padStart(2, "0")}</strong>
                    <p className="mt-2 text-xs text-muted-foreground">{stat.note}</p>
                  </article>
                ))}
              </div>

              <section>
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div><p className="eyebrow mb-2 text-muted-foreground">Acervo</p><h2 className="display-type text-4xl">Coberturas recentes</h2></div>
                  <button onClick={() => setTab("games")} className="hidden items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground sm:flex">Ver todos <ChevronRight className="size-4" /></button>
                </div>
                <div className="border-t">
                  {games.slice(0, 4).map((game) => (
                    <Link key={game.id} to="/galerias/$gameId" params={{ gameId: game.id }} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 border-b py-4 transition-colors hover:bg-secondary/30 sm:grid-cols-[76px_minmax(0,1fr)_150px_auto]">
                      <img src={game.cover} alt="" className="aspect-[4/3] w-16 object-cover sm:w-[76px]" />
                      <div className="min-w-0"><h3 className="truncate text-sm font-semibold">{game.home} x {game.away}</h3><p className="mt-1.5 text-xs text-muted-foreground">{formatGameDate(game.date)}</p></div>
                      <p className="hidden text-xs text-muted-foreground sm:block">{game.photos.length} fotografias</p>
                      <ChevronRight className="size-4 text-muted-foreground" />
                    </Link>
                  ))}
                </div>
              </section>

              <section className="grid gap-8 border bg-card p-6 lg:grid-cols-[0.7fr_1.3fr] lg:p-8">
                <div><p className="eyebrow mb-3 text-muted-foreground">Distribuição</p><h2 className="display-type text-4xl">Fotos por partida</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">Um retrato rápido do volume de imagens em cada galeria.</p></div>
                <div className="space-y-5">
                  {games.slice(0, 4).map((game) => (
                    <div key={game.id}>
                      <div className="mb-2 flex justify-between gap-4 text-xs"><span className="truncate">{game.home} x {game.away}</span><span className="text-muted-foreground">{game.photos.length}</span></div>
                      <div className="h-1 bg-muted"><div className="h-full bg-primary" style={{ width: `${(game.photos.length / maxPhotos) * 100}%` }} /></div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : null}

          {activeTab === "championships" ? (
            <section>
              <div className="mb-7"><p className="eyebrow mb-2 text-muted-foreground">Organização</p><h2 className="display-type text-5xl">Campeonatos</h2></div>
              <div className="grid gap-4 xl:grid-cols-2">
                {championships.map((championship) => {
                  const championshipGames = games.filter((game) => game.championshipId === championship.id);
                  return (
                    <article key={championship.id} className="grid grid-cols-[120px_minmax(0,1fr)] border bg-card sm:grid-cols-[160px_minmax(0,1fr)]">
                      <img src={championship.image} alt="" className="size-full min-h-44 object-cover" />
                      <div className="flex min-w-0 flex-col justify-between p-5">
                        <div><p className="text-[0.6rem] uppercase tracking-wider text-muted-foreground">{championship.category}</p><h3 className="display-type mt-2 text-3xl leading-none">{championship.name}</h3><p className="mt-3 text-xs text-muted-foreground">{championship.location}</p></div>
                        <p className="mt-5 border-t pt-3 text-xs text-muted-foreground">{championshipGames.length} {championshipGames.length === 1 ? "jogo" : "jogos"} · {championship.season}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : null}

          {activeTab === "games" ? (
            <section>
              <div className="mb-7"><p className="eyebrow mb-2 text-muted-foreground">Partidas e galerias</p><h2 className="display-type text-5xl">Jogos cadastrados</h2></div>
              <div className="grid gap-4 md:grid-cols-2">
                {games.map((game) => (
                  <Link key={game.id} to="/galerias/$gameId" params={{ gameId: game.id }} className="group border bg-card">
                    <div className="aspect-[16/8] overflow-hidden"><img src={game.cover} alt={`${game.home} x ${game.away}`} className="image-zoom size-full object-cover" /></div>
                    <div className="p-5"><p className="text-[0.6rem] uppercase tracking-wider text-muted-foreground">{game.round} · {formatGameDate(game.date)}</p><h3 className="display-type mt-3 text-3xl">{game.home} <span className="text-muted-foreground">×</span> {game.away}</h3><div className="mt-4 flex items-center justify-between border-t pt-4 text-xs text-muted-foreground"><span>{game.photos.length} fotografias</span><span className="inline-flex items-center gap-1">Abrir galeria <ChevronRight className="size-4" /></span></div></div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {activeTab === "photos" ? (
            <section>
              <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow mb-2 text-muted-foreground">Acervo visual</p><h2 className="display-type text-5xl">Fotografias</h2></div><p className="text-xs text-muted-foreground">{allPhotos.length} imagens no total</p></div>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                {allPhotos.slice(0, 24).map((photo) => {
                  const game = games.find((item) => item.id === photo.gameId);
                  return (
                    <Link key={photo.id} to="/galerias/$gameId" params={{ gameId: photo.gameId }} className="group relative aspect-[4/3] overflow-hidden bg-muted">
                      <img src={photo.src} alt={photo.alt} loading="lazy" className="image-zoom size-full object-cover" />
                      <div className="absolute inset-0 grid -rotate-12 place-items-center text-primary/45"><span className="border-y border-primary/30 px-2 py-1 text-[0.45rem] font-bold uppercase tracking-[0.18em]">Bodart · Prévia</span></div>
                      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background to-transparent p-3 pt-8"><p className="truncate text-[0.6rem] font-semibold">#{String(photo.number).padStart(3, "0")} · {game?.home} x {game?.away}</p></div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
