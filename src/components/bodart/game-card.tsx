import { ArrowUpRight, Camera } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { formatGameDate, type Game } from "@/data/bodart";

export function GameCard({ game }: { game: Game }) {
  return (
    <article className="group overflow-hidden rounded-xl border bg-card">
      <Link to="/galerias/$gameId" params={{ gameId: game.id }} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted sm:aspect-[16/10]">
          <img
            src={game.cover}
            alt={`${game.home} x ${game.away}`}
            loading="lazy"
            className="image-zoom size-full object-cover"
          />
          <span className="absolute left-2 top-2 rounded-full bg-card/95 px-2 py-1 text-[0.55rem] font-semibold sm:left-3 sm:top-3 sm:text-[0.65rem]">
            {game.round}
          </span>
        </div>
        <div className="p-3 sm:p-5">
          <p className="text-[0.6rem] text-muted-foreground sm:text-xs">{formatGameDate(game.date)}</p>
          <h3 className="mt-2 min-h-14 text-sm font-bold leading-5 sm:text-lg sm:leading-6">{game.home} <span className="text-brand">×</span> {game.away}</h3>
          <p className="mt-2 inline-flex items-center gap-1.5 text-[0.6rem] text-muted-foreground sm:text-xs"><Camera className="size-3.5 shrink-0" /> {(game.photoCount ?? game.photos.length)} fotos</p>
          <span className="mt-3 flex min-h-11 items-center justify-between gap-1 border-t pt-2 text-[0.65rem] font-bold sm:text-xs">Ver galeria <ArrowUpRight className="size-4 shrink-0 text-brand" /></span>
        </div>
      </Link>
    </article>
  );
}
