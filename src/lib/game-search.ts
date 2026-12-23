import type { Championship, Game } from "@/data/bodart";

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function filterGames(games: Game[], championships: Championship[], query: string, championshipId: string) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return games.filter((game) => {
    if (championshipId && game.championshipId !== championshipId) return false;
    const championship = championships.find((item) => item.id === game.championshipId);
    const text = normalize(`${game.title ?? ""} ${game.home} ${game.away} ${championship?.name ?? ""} ${game.venue}`);
    return terms.every((term) => text.includes(term));
  });
}
