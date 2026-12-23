import { describe, expect, it } from "vitest";
import { initialChampionships, initialGames } from "@/data/bodart";
import { filterGames } from "@/lib/game-search";

describe("Busca de jogos do atleta", () => {
  it("encontra a equipe sem exigir acentos ou letras maiúsculas", () => {
    expect(filterGames(initialGames, initialChampionships, "  ATLETICO central ", "").map((game) => game.id)).toEqual(["atletico-central-uniao"]);
  });
  it("encontra o jogo pelo adversário", () => {
    expect(filterGames(initialGames, initialChampionships, "Porto", "").map((game) => game.id)).toEqual(["real-oeste-porto"]);
  });
  it("encontra os jogos pelo nome do campeonato", () => {
    expect(filterGames(initialGames, initialChampionships, "Liga Nacional Feminina", "").map((game) => game.id)).toEqual(["aurora-estrela"]);
  });
  it("combina a busca com o campeonato selecionado", () => {
    expect(filterGames(initialGames, initialChampionships, "Porto", "liga-nacional-feminina")).toEqual([]);
  });
  it("retorna todos os jogos quando os filtros são removidos", () => {
    expect(filterGames(initialGames, initialChampionships, "", "")).toEqual(initialGames);
  });
  it("não mostra jogos quando a busca não tem correspondência", () => {
    expect(filterGames(initialGames, initialChampionships, "equipe inexistente", "")).toEqual([]);
  });
});
