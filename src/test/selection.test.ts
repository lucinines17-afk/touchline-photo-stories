import { describe, expect, it } from "vitest";

import type { Photo } from "@/data/bodart";
import { countSelectedAndCartPhotos, togglePhotoSelection } from "@/lib/selection";

const photo: Photo = {
  id: "jogo-1-foto-001",
  gameId: "jogo-1",
  src: "/images/hero-football.jpg",
  alt: "Finalização",
  number: 1,
};

describe("seleção de fotografias", () => {
  it("atualiza o contador ao adicionar e remover fotos, sem duplicar itens já no carrinho", () => {
    const cart = [{ photoId: "salva" }];
    const selected = togglePhotoSelection({}, photo);
    expect(countSelectedAndCartPhotos([], cart)).toBe(1);
    expect(countSelectedAndCartPhotos(Object.values(selected), cart)).toBe(2);
    expect(countSelectedAndCartPhotos([{ id: "salva" }, photo], cart)).toBe(2);
    expect(countSelectedAndCartPhotos(Object.values(togglePhotoSelection(selected, photo)), cart)).toBe(1);
  });
  it("adiciona uma foto que ainda não estava selecionada", () => {
    expect(togglePhotoSelection({}, photo)).toEqual({ [photo.id]: photo });
  });

  it("remove a mesma foto ao selecionar novamente", () => {
    expect(togglePhotoSelection({ [photo.id]: photo }, photo)).toEqual({});
  });
});
