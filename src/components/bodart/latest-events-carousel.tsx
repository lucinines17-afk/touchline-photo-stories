import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { formatGameDate, type Game } from "@/data/bodart";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";

export function LatestEventsCarousel({ games }: { games: Game[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const eventCount = games.length;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPlaying(eventCount > 1 && !preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, [eventCount]);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    const stopOnManualSwipe = () => setPlaying(false);
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    api.on("pointerDown", stopOnManualSwipe);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
      api.off("pointerDown", stopOnManualSwipe);
    };
  }, [api]);

  useEffect(() => {
    if (!playing || !api || eventCount < 2) return;
    const timer = window.setInterval(() => api.scrollNext(), 5000);
    return () => window.clearInterval(timer);
  }, [api, eventCount, playing]);

  const goTo = useCallback((index: number) => {
    setPlaying(false);
    api?.scrollTo(index);
  }, [api]);

  const goPrevious = () => {
    setPlaying(false);
    api?.scrollPrev();
  };

  const goNext = () => {
    setPlaying(false);
    api?.scrollNext();
  };

  return (
    <div>
      <Carousel
        setApi={setApi}
        opts={{ align: "start", loop: eventCount > 1 }}
        aria-label="Álbuns publicados mais recentes"
      >
        <CarouselContent className="ml-0">
          {games.map((game, index) => (
            <CarouselItem
              key={game.id}
              className="pl-0"
              aria-label={`${index + 1} de ${eventCount}`}
            >
              <article className="overflow-hidden rounded-xl border bg-card md:grid md:grid-cols-[1.25fr_1fr]">
                <Link
                  to="/galerias/$gameId"
                  params={{ gameId: game.id }}
                  aria-label={`Abrir álbum: ${game.home} x ${game.away}`}
                  className="block bg-muted"
                >
                  <img
                    src={game.cover}
                    alt={`Fotografia da partida ${game.home} x ${game.away}`}
                    width={1536}
                    height={1024}
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "low"}
                    className="aspect-[16/10] w-full object-cover md:aspect-auto md:h-full md:min-h-[320px]"
                  />
                </Link>
                <div className="flex flex-col justify-center p-5 sm:p-8">
                  <p className="eyebrow text-brand">{game.championshipId}</p>
                  <h2 className="display-type mt-3 text-3xl leading-tight sm:text-4xl">
                    {game.home} <span className="text-brand">×</span> {game.away}
                  </h2>
                  <p className="mt-3 text-sm text-muted-foreground">{formatGameDate(game.date)}</p>
                  <Link
                    to="/galerias/$gameId"
                    params={{ gameId: game.id }}
                    aria-label={`Ver álbum: ${game.home} x ${game.away}`}
                    className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-primary px-5 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    VER ÁLBUM <ArrowRight className="size-4" />
                  </Link>
                </div>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {eventCount > 1 ? (
        <div className="mt-4 grid grid-cols-[auto_1fr_auto] items-center gap-3">
          <div className="flex gap-1">
            <button
              type="button"
              onClick={goPrevious}
              aria-label="Evento anterior"
              className="grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-accent"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Próximo evento"
              className="grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-accent"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>

          <div className="flex items-center justify-center" aria-label="Escolher evento">
            {games.map((game, index) => (
              <button
                key={game.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Ir para o evento ${index + 1}: ${game.home} x ${game.away}`}
                aria-current={current === index ? "true" : "false"}
                className="grid size-8 place-items-center"
              >
                <span className={`h-1.5 rounded-full transition-all ${current === index ? "w-6 bg-brand" : "w-2 bg-border"}`} />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPlaying((value) => !value)}
            aria-label={playing ? "Pausar carrossel" : "Reproduzir carrossel"}
            className="grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-accent"
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
        </div>
      ) : null}
    </div>
  );
}
