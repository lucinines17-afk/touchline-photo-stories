import { ArrowDown, ArrowRight, ArrowUpRight, Camera, Images, MapPin } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";

import { useBodart } from "@/components/bodart/bodart-provider";
import { GameCard } from "@/components/bodart/game-card";
import { formatGameDate, getFeaturedGame, images } from "@/data/bodart";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BODART — O jogo vive. A imagem permanece." },
      { name: "description", content: "Fotografia esportiva autoral. Explore campeonatos, jogos recentes e galerias de futebol BODART." },
      { property: "og:title", content: "BODART — O jogo vive. A imagem permanece." },
      { property: "og:description", content: "Coberturas de futebol com olhar autoral. Encontre seu jogo e selecione suas fotografias." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { championships, games } = useBodart();
  const featuredGame = getFeaturedGame(games);

  return (
    <>
      <section className="relative flex min-h-[760px] items-center overflow-hidden pt-[72px] lg:min-h-[900px] lg:h-[100svh]">
        <img
          src={featuredGame?.cover ?? images.hero}
          alt={featuredGame ? `Fotografia da partida ${featuredGame.home} x ${featuredGame.away}` : "Fotografia esportiva BODART"}
          width={1536}
          height={1024}
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[68%_center]"
        />
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/65 to-background/5" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-transparent to-background/30" />

        <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-40 pt-20 sm:px-8 lg:px-12 lg:pb-28 lg:pt-12">
          <div className="max-w-3xl">
            <div className="mb-7 flex items-center gap-3">
              <span className="h-px w-10 bg-foreground" />
              <p className="eyebrow">Fotografia esportiva · São Paulo</p>
            </div>
            <h1 className="display-type text-[clamp(4.4rem,10vw,9.5rem)] leading-[0.78]">
              O jogo vive.<br />
              <span className="text-muted-foreground">A imagem</span><br />
              permanece.
            </h1>
            <p className="mt-8 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
              A intensidade de cada lance, a emoção de cada conquista. Fotografia de futebol com olhar autoral e presença em campo.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/"
                hash="jogos"
                className="inline-flex h-13 items-center justify-center gap-3 bg-primary px-6 text-xs font-bold uppercase tracking-[0.12em] text-primary-foreground transition-opacity hover:opacity-85"
              >
                Explorar galerias <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/fotografo"
                className="inline-flex h-13 items-center justify-center gap-3 border border-input bg-background/20 px-6 text-xs font-bold uppercase tracking-[0.12em] backdrop-blur-sm transition-colors hover:bg-accent"
              >
                Conheça o fotógrafo <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 border-t bg-background/60 backdrop-blur-lg">
          <div className="mx-auto grid max-w-[1440px] grid-cols-[1fr_auto] items-center gap-5 px-5 py-5 sm:px-8 lg:grid-cols-[1fr_1fr_auto] lg:px-12">
            <div className="hidden items-center gap-3 text-muted-foreground lg:flex">
              <ArrowDown className="size-4" />
              <span className="eyebrow">Role para descobrir</span>
            </div>
            {featuredGame ? (
              <Link to="/galerias/$gameId" params={{ gameId: featuredGame.id }} className="group min-w-0">
                <p className="eyebrow mb-2 text-muted-foreground">Última cobertura · {formatGameDate(featuredGame.date)}</p>
                <p className="display-type truncate text-xl transition-colors group-hover:text-muted-foreground sm:text-2xl">
                  {featuredGame.home} <span className="mx-2 text-muted-foreground">×</span> {featuredGame.away}
                </p>
              </Link>
            ) : null}
            {featuredGame ? (
              <Link
                to="/galerias/$gameId"
                params={{ gameId: featuredGame.id }}
                className="grid size-11 place-items-center border border-input transition-colors hover:bg-accent"
                aria-label="Abrir última galeria"
              >
                <ArrowUpRight className="size-5" />
              </Link>
            ) : (
              <Link to="/admin" className="grid size-11 place-items-center border border-input" aria-label="Abrir painel">
                <ArrowUpRight className="size-5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      <section id="campeonatos" className="scroll-mt-16 py-24 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-12 grid items-end gap-6 md:grid-cols-2">
            <div>
              <p className="eyebrow mb-4 text-muted-foreground">01 · Em campo</p>
              <h2 className="display-type text-6xl leading-[0.9] sm:text-7xl lg:text-8xl">Campeonatos</h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-muted-foreground md:justify-self-end">
              Coberturas completas, do apito inicial à comemoração. Escolha uma competição e encontre cada partida.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {championships.map((championship, index) => {
              const championshipGames = games.filter((game) => game.championshipId === championship.id);
              const firstGame = championshipGames[0];
              const totalPhotos = championshipGames.reduce((total, game) => total + game.photos.length, 0);
              return (
                <article key={championship.id} className="group relative min-h-[430px] overflow-hidden bg-card sm:min-h-[500px]">
                  <img src={championship.image} alt={championship.name} loading="lazy" className="image-zoom absolute inset-0 size-full object-cover grayscale-[35%]" />
                  <div className="absolute inset-0 bg-linear-to-t from-background via-background/35 to-background/10" />
                  <div className="relative flex min-h-[430px] flex-col justify-between p-6 sm:min-h-[500px] sm:p-7">
                    <div className="flex items-start justify-between">
                      <span className="display-type text-2xl text-muted-foreground">0{index + 1}</span>
                      <span className="eyebrow border border-input bg-background/25 px-3 py-2 backdrop-blur-md">{championship.season}</span>
                    </div>
                    <div>
                      <p className="eyebrow mb-3 text-muted-foreground">{championship.category}</p>
                      <h3 className="display-type max-w-xs text-5xl leading-[0.9]">{championship.name}</h3>
                      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" />{championship.location}</span>
                        <span className="inline-flex items-center gap-1.5"><Images className="size-3.5" />{totalPhotos} fotos</span>
                      </div>
                      {firstGame ? (
                        <Link to="/galerias/$gameId" params={{ gameId: firstGame.id }} className="mt-7 flex items-center justify-between border-t pt-5 text-xs font-bold uppercase tracking-[0.14em]">
                          Ver {championshipGames.length} {championshipGames.length === 1 ? "jogo" : "jogos"}
                          <ArrowUpRight className="size-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                        </Link>
                      ) : (
                        <Link to="/admin" className="mt-7 flex items-center justify-between border-t pt-5 text-xs font-bold uppercase tracking-[0.14em]">
                          Cadastrar primeiro jogo <ArrowUpRight className="size-5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="jogos" className="scroll-mt-16 border-y bg-secondary/35 py-24 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow mb-4 text-muted-foreground">02 · Cobertura recente</p>
              <h2 className="display-type text-6xl leading-[0.9] sm:text-7xl lg:text-8xl">Jogos recentes</h2>
            </div>
            <p className="max-w-xs text-sm leading-7 text-muted-foreground">Encontre sua partida. Reviva cada momento. Selecione suas melhores memórias.</p>
          </div>
          <div className="grid gap-x-6 gap-y-14 lg:grid-cols-2">
            {games.slice(0, 4).map((game) => <GameCard key={game.id} game={game} />)}
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-12 grid gap-6 md:grid-cols-[1fr_0.65fr] md:items-end">
            <div>
              <p className="eyebrow mb-4 text-muted-foreground">03 · Olhar BODART</p>
              <h2 className="display-type text-6xl leading-[0.88] sm:text-7xl lg:text-8xl">Um jogo.<br /><span className="text-muted-foreground">Mil histórias.</span></h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-muted-foreground md:justify-self-end">Do movimento decisivo aos detalhes que quase ninguém vê. Uma narrativa visual dentro e fora das quatro linhas.</p>
          </div>
          {featuredGame ? (
            <Link to="/galerias/$gameId" params={{ gameId: featuredGame.id }} className="group grid auto-rows-[210px] grid-cols-2 gap-2 sm:auto-rows-[280px] lg:grid-cols-12 lg:grid-rows-2">
              {[
                { src: "/images/gallery-duel.jpg", alt: "Disputa intensa pela bola", className: "col-span-2 lg:col-span-7 lg:row-span-2" },
                { src: "/images/gallery-fans.jpg", alt: "Torcida vista das arquibancadas", className: "lg:col-span-5" },
                { src: "/images/gallery-details.jpg", alt: "Chuteiras e bola no gramado", className: "lg:col-span-2" },
                { src: "/images/gallery-women-celebration.jpg", alt: "Jogadoras celebrando um gol", className: "col-span-2 lg:col-span-2" },
              ].map((image, index) => (
                <div key={image.src} className={`relative overflow-hidden bg-muted ${image.className}`}>
                  <img src={image.src} alt={image.alt} loading="lazy" className="image-zoom size-full object-cover" />
                  <span className="absolute bottom-3 left-3 bg-background/75 px-2 py-1 text-[0.6rem] uppercase tracking-[0.15em] backdrop-blur-sm">Quadro 0{index + 1}</span>
                </div>
              ))}
              <div className="col-span-2 flex items-center justify-between bg-primary p-4 text-primary-foreground lg:col-span-1 lg:col-start-12 lg:row-start-2 lg:flex-col lg:items-start">
                <span className="display-type text-3xl leading-none">Ver<br />galeria</span>
                <ArrowUpRight className="size-7" />
              </div>
            </Link>
          ) : null}
        </div>
      </section>

      <section className="border-t bg-card">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
          <div className="relative min-h-[520px] overflow-hidden lg:min-h-[680px]">
            <img src="/images/rafael-bodart.jpg" alt="Retrato do fotógrafo esportivo Rafael Bodart" loading="lazy" className="absolute inset-0 size-full object-cover object-center" />
            <div className="absolute inset-0 bg-linear-to-t from-background/50 to-transparent" />
            <p className="eyebrow absolute bottom-6 left-6 bg-background/70 px-3 py-2 backdrop-blur-md">Rafael Bodart · Fotógrafo</p>
          </div>
          <div className="flex flex-col justify-center px-5 py-20 sm:px-12 lg:px-20">
            <p className="eyebrow mb-5 text-muted-foreground">Por trás das lentes</p>
            <h2 className="display-type text-6xl leading-[0.9] sm:text-7xl">Precisão técnica.<br /><span className="text-muted-foreground">Olhar humano.</span></h2>
            <p className="mt-7 max-w-lg text-sm leading-8 text-muted-foreground">
              Há oito anos transformando velocidade em memória. Rafael Bodart combina leitura de jogo, sensibilidade e técnica para registrar imagens que continuam contando a partida muito depois do apito final.
            </p>
            <div className="mt-9 grid grid-cols-3 gap-4 border-y py-6">
              <div><strong className="display-type block text-4xl">08+</strong><span className="mt-1 block text-[0.6rem] uppercase tracking-wider text-muted-foreground">Anos em campo</span></div>
              <div><strong className="display-type block text-4xl">420</strong><span className="mt-1 block text-[0.6rem] uppercase tracking-wider text-muted-foreground">Jogos cobertos</span></div>
              <div><strong className="display-type block text-4xl">86K</strong><span className="mt-1 block text-[0.6rem] uppercase tracking-wider text-muted-foreground">Fotos entregues</span></div>
            </div>
            <Link to="/fotografo" className="mt-8 inline-flex w-fit items-center gap-3 text-xs font-bold uppercase tracking-[0.14em]">
              Conhecer minha história <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
