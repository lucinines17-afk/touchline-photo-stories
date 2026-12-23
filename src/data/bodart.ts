export type Championship = {
  id: string;
  name: string;
  category: string;
  season: string;
  location: string;
  image: string;
};

export type Photo = {
  id: string;
  gameId: string;
  src: string;
  alt: string;
  number: number;
};

export type Game = {
  title?: string;
  description?: string;
  time?: string;
  photoCount?: number;
  id: string;
  championshipId: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
  date: string;
  round: string;
  venue: string;
  cover: string;
  photos: Photo[];
};

const images = {
  hero: "/images/hero-football.jpg",
  goalkeeper: "/images/gallery-goalkeeper.jpg",
  celebration: "/images/gallery-celebration.jpg",
  women: "/images/gallery-women.jpg",
  womenCelebration: "/images/gallery-women-celebration.jpg",
  womenSave: "/images/gallery-women-save.jpg",
  stadium: "/images/gallery-stadium.jpg",
  academy: "/images/gallery-academy.jpg",
  youthDuel: "/images/gallery-youth-duel.jpg",
  duel: "/images/gallery-duel.jpg",
  fans: "/images/gallery-fans.jpg",
  details: "/images/gallery-details.jpg",
  winger: "/images/gallery-winger.jpg",
} as const;

function makePhotos(gameId: string, sources: string[], label: string): Photo[] {
  return sources.map((src, index) => ({
    id: `${gameId}-foto-${String(index + 1).padStart(3, "0")}`,
    gameId,
    src,
    alt: `${label} — fotografia ${String(index + 1).padStart(3, "0")}`,
    number: index + 1,
  }));
}

export const initialChampionships: Championship[] = [
  {
    id: "copa-metropolitana",
    name: "Copa Metropolitana",
    category: "Futebol profissional",
    season: "Temporada 2026",
    location: "São Paulo, SP",
    image: images.hero,
  },
  {
    id: "liga-nacional-feminina",
    name: "Liga Nacional Feminina",
    category: "Futebol feminino",
    season: "Temporada 2026",
    location: "Sudeste, Brasil",
    image: images.women,
  },
  {
    id: "circuito-base",
    name: "Circuito Base Sub-17",
    category: "Categorias de base",
    season: "Temporada 2026",
    location: "Grande São Paulo, SP",
    image: images.academy,
  },
];

export const initialGames: Game[] = [
  {
    id: "atletico-central-uniao",
    championshipId: "copa-metropolitana",
    home: "Atlético Central",
    away: "União FC",
    homeScore: 2,
    awayScore: 1,
    date: "2026-12-20",
    round: "Semifinal",
    venue: "Arena Central",
    cover: images.hero,
    photos: makePhotos(
      "atletico-central-uniao",
      [
        images.hero,
        images.winger,
        images.celebration,
        images.goalkeeper,
        images.duel,
        images.stadium,
        images.fans,
        images.details,
        images.hero,
        images.winger,
        images.celebration,
        images.fans,
      ],
      "Atlético Central x União FC",
    ),
  },
  {
    id: "aurora-estrela",
    championshipId: "liga-nacional-feminina",
    home: "Aurora FC",
    away: "Estrela do Sul",
    homeScore: 3,
    awayScore: 0,
    date: "2026-12-18",
    round: "8ª rodada",
    venue: "Estádio Aurora",
    cover: images.women,
    photos: makePhotos(
      "aurora-estrela",
      [
        images.women,
        images.womenCelebration,
        images.womenSave,
        images.stadium,
        images.fans,
        images.details,
        images.women,
        images.womenSave,
        images.womenCelebration,
        images.stadium,
        images.fans,
        images.details,
      ],
      "Aurora FC x Estrela do Sul",
    ),
  },
  {
    id: "real-oeste-porto",
    championshipId: "copa-metropolitana",
    home: "Real Oeste",
    away: "Porto EC",
    homeScore: 1,
    awayScore: 1,
    date: "2026-12-15",
    round: "Quartas de final",
    venue: "Estádio do Oeste",
    cover: images.goalkeeper,
    photos: makePhotos(
      "real-oeste-porto",
      [
        images.goalkeeper,
        images.hero,
        images.duel,
        images.winger,
        images.stadium,
        images.celebration,
        images.details,
        images.fans,
        images.goalkeeper,
        images.duel,
        images.winger,
        images.stadium,
      ],
      "Real Oeste x Porto EC",
    ),
  },
  {
    id: "futuro-norte",
    championshipId: "circuito-base",
    home: "Futuro Academy",
    away: "Norte Sub-17",
    homeScore: 2,
    awayScore: 2,
    date: "2026-12-12",
    round: "6ª rodada",
    venue: "Centro de Treinamento Norte",
    cover: images.academy,
    photos: makePhotos(
      "futuro-norte",
      [
        images.academy,
        images.youthDuel,
        images.stadium,
        images.details,
        images.fans,
        images.academy,
        images.youthDuel,
        images.details,
        images.stadium,
        images.fans,
        images.academy,
        images.youthDuel,
      ],
      "Futuro Academy x Norte Sub-17",
    ),
  },
];

export function getFeaturedGame(games: Game[]) {
  return games.find((game) => (game.photoCount ?? game.photos.length) > 0);
}

export function formatGameDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(new Date(`${date}T00:00:00Z`))
    .replaceAll(".", "");
}

export { images };
