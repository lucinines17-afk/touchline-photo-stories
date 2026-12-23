import { describe, expect, it } from "vitest";

import type { Photo } from "@/data/bodart";
import { togglePhotoSelection } from "@/lib/selection";

const photo: Photo = {
  id: "jogo-1-foto-001",
  gameId: "jogo-1",
  src: "/images/hero-football.jpg",
  alt: "Finalização",
  number: 1,
};

describe("seleção de fotografias", () => {
  it("adiciona uma foto que ainda não estava selecionada", () => {
    expect(togglePhotoSelection({}, photo)).toEqual({ [photo.id]: photo });
  });

  it("remove a mesma foto ao selecionar novamente", () => {
    expect(togglePhotoSelection({ [photo.id]: photo }, photo)).toEqual({});
  });
});
