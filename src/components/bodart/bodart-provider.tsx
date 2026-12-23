import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import {
  initialChampionships,
  initialGames,
  type Championship,
  type Game,
  type Photo,
} from "@/data/bodart";
import { images } from "@/data/bodart";
import { togglePhotoSelection } from "@/lib/selection";

type NewChampionship = Omit<Championship, "id" | "image">;
type NewGame = Omit<Game, "id" | "cover" | "photos" | "homeScore" | "awayScore" | "round"> & {
  round?: string;
};

type BodartContextValue = {
  championships: Championship[];
  games: Game[];
  selectedPhotos: Photo[];
  selectionOpen: boolean;
  setSelectionOpen: (open: boolean) => void;
  togglePhoto: (photo: Photo) => void;
  removePhoto: (photoId: string) => void;
  clearSelection: () => void;
  addChampionship: (input: NewChampionship) => void;
  addGame: (input: NewGame) => string;
  addPhotos: (gameId: string, files: File[]) => void;
};

const BodartContext = createContext<BodartContextValue | null>(null);

export function BodartProvider({ children }: { children: ReactNode }) {
  const [championships, setChampionships] = useState(initialChampionships);
  const [games, setGames] = useState(initialGames);
  const [selected, setSelected] = useState<Record<string, Photo>>({});
  const [selectionOpen, setSelectionOpen] = useState(false);

  const value = useMemo<BodartContextValue>(
    () => ({
      championships,
      games,
      selectedPhotos: Object.values(selected),
      selectionOpen,
      setSelectionOpen,
      togglePhoto: (photo) => setSelected((current) => togglePhotoSelection(current, photo)),
      removePhoto: (photoId) =>
        setSelected((current) => {
          const next = { ...current };
          delete next[photoId];
          return next;
        }),
      clearSelection: () => setSelected({}),
      addChampionship: (input) => {
        setChampionships((current) => [
          ...current,
          { ...input, id: `campeonato-${crypto.randomUUID()}`, image: images.stadium },
        ]);
      },
      addGame: (input) => {
        const id = `jogo-${crypto.randomUUID()}`;
        setGames((current) => [
          {
            ...input,
            id,
            round: input.round ?? "Rodada especial",
            homeScore: null,
            awayScore: null,
            cover: images.celebration,
            photos: [],
          },
          ...current,
        ]);
        return id;
      },
      addPhotos: (gameId, files) => {
        setGames((current) =>
          current.map((game) => {
            if (game.id !== gameId) return game;
            const newPhotos = files.map<Photo>((file, index) => ({
              id: `${gameId}-upload-${crypto.randomUUID()}`,
              gameId,
              src: URL.createObjectURL(file),
              alt: `${game.home} x ${game.away} — nova fotografia ${game.photos.length + index + 1}`,
              number: game.photos.length + index + 1,
            }));
            return {
              ...game,
              cover: game.photos.length === 0 && newPhotos[0] ? newPhotos[0].src : game.cover,
              photos: [...game.photos, ...newPhotos],
            };
          }),
        );
      },
    }),
    [championships, games, selected, selectionOpen],
  );

  return <BodartContext.Provider value={value}>{children}</BodartContext.Provider>;
}

export function useBodart() {
  const context = useContext(BodartContext);
  if (!context) throw new Error("useBodart deve ser usado dentro de BodartProvider");
  return context;
}
