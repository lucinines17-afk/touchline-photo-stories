import { Check, Expand, Plus } from "lucide-react";

import { useBodart } from "@/components/bodart/bodart-provider";
import { Button } from "@/components/ui/button";
import type { Photo } from "@/data/bodart";

export function PhotoCard({ photo, onOpen }: { photo: Photo; onOpen: () => void }) {
  const { selectedPhotos, togglePhoto } = useBodart();
  const selected = selectedPhotos.some((item) => item.id === photo.id);

  return (
    <article className={`group relative bg-muted transition-shadow ${selected ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}>
      <button
        type="button"
        className="relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden text-left"
        onClick={onOpen}
        aria-label={`Ampliar fotografia ${photo.number}`}
      >
        <img src={photo.src} alt={photo.alt} loading="lazy" className="image-zoom size-full object-cover" />
        <span className="absolute left-3 top-3 bg-background/75 px-2 py-1 text-[0.6rem] font-semibold tracking-[0.12em] backdrop-blur-sm">
          BDT—{String(photo.number).padStart(3, "0")}
        </span>
        <span className="pointer-events-none absolute inset-0 grid -rotate-12 place-items-center text-primary/45">
          <span className="border-y border-primary/35 px-4 py-1.5 text-center font-sans text-[0.58rem] font-bold uppercase tracking-[0.22em] sm:text-xs">
            Bodart · Prévia
          </span>
        </span>
        <span className="absolute bottom-3 left-3 grid size-8 place-items-center bg-background/75 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
          <Expand className="size-3.5" />
        </span>
      </button>
      <Button
        type="button"
        variant={selected ? "default" : "secondary"}
        size="sm"
        className="absolute bottom-3 right-3 rounded-none text-[0.65rem] uppercase tracking-wider shadow-lg"
        onClick={() => togglePhoto(photo)}
        aria-pressed={selected}
      >
        {selected ? <Check /> : <Plus />}
        {selected ? "Selecionada" : "Selecionar"}
      </Button>
    </article>
  );
}
