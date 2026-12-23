import { ArrowUpRight, Camera, MapPin } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { formatGameDate, type Game } from "@/data/bodart";

export function GameCard({ game }: { game: Game }) {
  return (
    <article className="group border-t pt-4">
      <Link to="/galerias/$gameId" params={{ gameId: game.id }} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          <img
            src={game.cover}
            alt={`${game.home} x ${game.away}`}
            loading="lazy"
            className="image-zoom size-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-background/75 via-transparent to-transparent" />
          <span className="absolute left-4 top-4 bg-background/85 px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] backdrop-blur-md">
            {game.round}
          </span>
          <span className="absolute bottom-4 right-4 grid size-11 translate-y-2 place-items-center bg-primary text-primary-foreground opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="size-5" />
          </span>
        </div>
        <div className="pt-5">
          <div className="flex items-center justify-between gap-3 text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
            <span>{formatGameDate(game.date)}</span>
            <span className="inline-flex items-center gap-1.5"><Camera className="size-3.5" /> {game.photos.length} fotos</span>
          </div>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
            <h3 className="display-type truncate text-right text-2xl sm:text-3xl">{game.home}</h3>
            <span className="display-type min-w-16 text-center text-3xl text-muted-foreground sm:text-4xl">
              {game.homeScore === null ? "×" : `${game.homeScore} : ${game.awayScore ?? 0}`}
            </span>
            <h3 className="display-type truncate text-2xl sm:text-3xl">{game.away}</h3>
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <MapPin className="size-3.5" /> {game.venue}
          </p>
        </div>
      </Link>
    </article>
  );
}
