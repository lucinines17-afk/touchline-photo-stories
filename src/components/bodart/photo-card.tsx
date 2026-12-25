import { Check, Expand, Plus } from "lucide-react";

import { useBodart } from "@/components/bodart/bodart-provider";
import { Button } from "@/components/ui/button";
import type { Photo } from "@/data/bodart";

export function PhotoCard({ photo, onOpen }: { photo: Photo; onOpen: () => void }) {
  const { selectedPhotos, togglePhoto, cartItems } = useBodart();
  const added = cartItems.some(item => item.photoId === photo.id);
  const selected = selectedPhotos.some((item) => item.id === photo.id);

  return (
    <article className={`group overflow-hidden rounded-lg border bg-card ${selected ? "ring-2 ring-brand ring-offset-2 ring-offset-background" : ""}`}>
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
        <span className="pointer-events-none absolute inset-0 grid -rotate-12 place-items-center text-photo-foreground/75">
          <span className="border-y border-photo-foreground/50 bg-photo-overlay/20 px-4 py-1.5 text-center font-sans text-[0.58rem] font-bold uppercase tracking-[0.22em] sm:text-xs">
            Bodart · Prévia
          </span>
        </span>
        <span className="absolute bottom-2 left-2 grid size-8 place-items-center rounded bg-card/90">
          <Expand className="size-3.5" />
        </span>
      </button>
      <Button
        type="button"
        variant={selected ? "default" : "secondary"}
        size="sm"
        className="h-11 w-full rounded-none text-[0.65rem] uppercase tracking-wider"
        disabled={added}
        onClick={() => togglePhoto(photo)}
        aria-pressed={selected}
      >
        {selected ? <Check /> : <Plus />}
        {added ? "No carrinho" : selected ? "Selecionada" : "Selecionar · R$ 12"}
      </Button>
    </article>
  );
}
