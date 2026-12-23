import { describe, expect, it } from "vitest";

import { getFeaturedGame, initialGames, type Game } from "@/data/bodart";

const previousGame = initialGames[0]!;
const rioBranco: Game = {
  ...previousGame,
  id: "rio-branco-porto",
  home: "Rio Branco",
  away: "PORTO",
  cover: "/images/rio-branco-porto.jpg",
  photos: [{ id: "rio-foto-1", gameId: "rio-branco-porto", src: "/images/rio-branco-porto.jpg", alt: "Rio Branco x PORTO", number: 1 }],
};

describe("álbum na abertura", () => {
  it("usa a capa da partida do álbum mais recente com fotos", () => {
    expect(getFeaturedGame([rioBranco, previousGame])?.cover).toBe("/images/rio-branco-porto.jpg");
  });

  it("mantém o álbum anterior enquanto o novo não tem fotografias", () => {
    expect(getFeaturedGame([{ ...rioBranco, photos: [] }, previousGame])?.id).toBe(previousGame.id);
  });

  it("não escolhe um álbum vazio quando não há fotos", () => {
    expect(getFeaturedGame([{ ...rioBranco, photos: [] }])).toBeUndefined();
  });
});