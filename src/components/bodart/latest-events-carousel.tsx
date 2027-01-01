import { useCallback, useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { type Game } from "@/data/bodart";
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
    const timer = window.setInterval(() => api.scrollNext(), 3000);
    return () => window.clearInterval(timer);
  }, [api, eventCount, playing]);

  const goTo = useCallback((index: number) => {
    setPlaying(false);
    api?.scrollTo(index);
  }, [api]);

  return (
    <div>
      <Carousel
        setApi={setApi}
        opts={{ align: "start", loop: eventCount > 1, duration: 40 }}
        aria-label="Álbuns publicados mais recentes"
      >
        <CarouselContent className="ml-0">
          {games.map((game, index) => (
            <CarouselItem
              key={game.id}
              className="pl-0"
              aria-label={`${index + 1} de ${eventCount}`}
            >
              <article className="overflow-hidden rounded-xl bg-muted">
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
                    className="aspect-[16/10] w-full object-cover md:aspect-[2/1]"
                  />
                </Link>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {eventCount > 1 ? (
        <div className="mt-3 flex items-center justify-center gap-3">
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
