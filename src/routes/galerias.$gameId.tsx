import { ArrowLeft, ArrowRight, Camera, Check, ChevronLeft, ChevronRight, Images, MapPin, Plus } from "lucide-react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { galleryOptions } from "@/lib/albums";
import { useState } from "react";

import { useBodart } from "@/components/bodart/bodart-provider";
import { GameCard } from "@/components/bodart/game-card";
import { PhotoCard } from "@/components/bodart/photo-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatGameDate } from "@/data/bodart";

export const Route = createFileRoute("/galerias/$gameId")({
  head: () => ({
    meta: [
      { title: "Galeria do jogo | BODART" },
      { name: "description", content: "Explore as fotografias desta partida, amplie os momentos e monte sua seleção BODART." },
      { property: "og:title", content: "Galeria do jogo | BODART" },
      { property: "og:description", content: "Cada lance, cada emoção. Explore e selecione suas fotografias favoritas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(galleryOptions(params.gameId)),
  errorComponent: () => <p className="px-5 pt-32">Não foi possível carregar a galeria. Atualize para tentar novamente.</p>,
  notFoundComponent: () => <p className="px-5 pt-32">Galeria não encontrada.</p>,
  component: GalleryPage,
});

function GalleryPage() {
  const { gameId } = Route.useParams();
  const { games, championships, selectedPhotos, togglePhoto, setSelectionOpen } = useBodart();
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const { data: game, isPending, error } = useQuery(galleryOptions(gameId));
  if (isPending) return <p role="status" className="px-5 pt-32">Carregando galeria...</p>;
  if (error) return <p role="alert" className="px-5 pt-32">Não foi possível carregar as fotos. Atualize para tentar novamente.</p>;

  if (!game) {
    return (
      <section className="flex min-h-[75vh] items-center justify-center px-5 pt-[72px]">
        <div className="text-center">
          <p className="eyebrow text-muted-foreground">Galeria não encontrada</p>
          <h1 className="display-type mt-5 text-6xl">Esse jogo saiu de campo.</h1>
          <Link to="/" hash="jogos" className="mt-8 inline-flex items-center gap-2 bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
            <ArrowLeft className="size-4" /> Ver jogos recentes
          </Link>
        </div>
      </section>
    );
  }

  const championship = championships.find((item) => item.id === game.championshipId);
  const currentPhoto = currentIndex === null ? undefined : game.photos[currentIndex];
  const selectedInGame = selectedPhotos.filter((photo) => photo.gameId === game.id);
  const allSelected = game.photos.length > 0 && selectedInGame.length === game.photos.length;
  const relatedGames = games.filter((item) => item.championshipId === game.championshipId && item.id !== game.id).slice(0, 2);

  function toggleAll() {
    game?.photos.forEach((photo) => {
      const isSelected = selectedPhotos.some((item) => item.id === photo.id);
      if (allSelected || !isSelected) togglePhoto(photo);
    });
  }

  function moveLightbox(direction: number) {
    if (!game || game.photos.length === 0) return;
    setCurrentIndex((current) => {
      if (current === null) return 0;
      return (current + direction + game.photos.length) % game.photos.length;
    });
  }

  return (
    <>
      <section className="border-b pt-[72px]">
        <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-10 sm:px-8 lg:px-12 lg:pb-16 lg:pt-14">
          <Link to="/" hash="jogos" className="mb-6 inline-flex min-h-11 items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Voltar para jogos
          </Link>
          {game.description ? <p className="mb-6 max-w-2xl whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{game.description}</p> : null}
          <div className="grid gap-9 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className="mb-5 flex flex-wrap items-center gap-3 text-[0.65rem] uppercase tracking-[0.15em] text-muted-foreground">
                <span>{championship?.name ?? "Cobertura especial"}</span>
                <span className="size-1 rounded-full bg-muted-foreground" />
                <span>{game.round}</span>
              </div>
              <h1 className="display-type text-[clamp(2.4rem,6vw,5rem)] leading-[0.95]">
                <span className="block">{game.home}</span>
                <span className="my-2 block text-brand">
                  {game.homeScore === null ? "contra" : `${game.homeScore} : ${game.awayScore ?? 0}`}
                </span>
                <span className="block">{game.away}</span>
              </h1>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted-foreground">
                <span>{formatGameDate(game.date)} · {game.time}</span>
                <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />{game.venue}</span>
                <span className="inline-flex items-center gap-1.5"><Camera className="size-4" />{game.photos.length} fotografias</span>
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Button variant="outline" className="h-12 rounded-none bg-transparent px-5 text-xs uppercase tracking-wider" onClick={toggleAll} disabled={game.photos.length === 0}>
                {allSelected ? <Check /> : <Plus />}
                {allSelected ? "Limpar seleção do jogo" : "Selecionar todas"}
              </Button>
              <Button className="h-12 rounded-none px-5 text-xs uppercase tracking-wider" onClick={() => setSelectionOpen(true)}>
                <Images /> Revisar seleção ({selectedPhotos.length})
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className={`py-10 lg:py-14 ${selectedInGame.length > 0 ? "pb-28" : ""}`}>
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="mb-7 flex flex-col gap-3 border-b pb-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>{selectedInGame.length} de {game.photos.length} fotos selecionadas neste jogo</p>
            <p className="uppercase tracking-[0.12em]">Prévias com marca d’água</p>
          </div>
          {game.photos.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-4">
              {game.photos.map((photo, index) => (
                <PhotoCard key={photo.id} photo={photo} onOpen={() => setCurrentIndex(index)} />
              ))}
            </div>
          ) : (
            <div className="flex min-h-80 flex-col items-center justify-center border border-dashed text-center">
              <Camera className="mb-5 size-10 text-muted-foreground" strokeWidth={1.2} />
              <h2 className="display-type text-4xl">Galeria em preparação</h2>
              <p className="mt-3 max-w-sm text-sm leading-7 text-muted-foreground">As fotografias deste jogo ainda não foram adicionadas. Aguarde a próxima atualização do álbum.</p>
              
            </div>
          )}
        </div>
      </section>

      {selectedInGame.length > 0 ? (
        <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-1/2 z-30 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-center justify-between gap-4 rounded-xl border bg-popover p-3 pl-5 shadow-lg lg:bottom-4">
          <p className="text-sm"><strong>{selectedInGame.length}</strong> {selectedInGame.length === 1 ? "foto deste jogo" : "fotos deste jogo"}</p>
          <Button className="rounded-none text-xs uppercase tracking-wider" onClick={() => setSelectionOpen(true)}>Revisar <ArrowRight /></Button>
        </div>
      ) : null}

      {relatedGames.length > 0 ? (
        <section className="border-t bg-secondary/30 py-20">
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <p className="eyebrow mb-4 text-muted-foreground">Continue explorando</p>
            <h2 className="display-type mb-10 text-5xl sm:text-6xl">Mais jogos do campeonato</h2>
            <div className="grid gap-8 lg:grid-cols-2">{relatedGames.map((item) => <GameCard key={item.id} game={item} />)}</div>
          </div>
        </section>
      ) : null}

      <Dialog open={currentPhoto !== undefined} onOpenChange={(open) => { if (!open) setCurrentIndex(null); }}>
        <DialogContent className="block w-[96vw] max-w-6xl gap-0 overflow-hidden border-input bg-background p-0 sm:rounded-none">
          {currentPhoto ? (
            <>
              <div className="flex items-center justify-between gap-4 border-b p-4 sm:px-6">
                <div>
                  <DialogTitle className="display-type text-2xl">Foto #{String(currentPhoto.number).padStart(3, "0")}</DialogTitle>
                  <DialogDescription className="mt-1 text-xs">{game.home} x {game.away}</DialogDescription>
                </div>
                <div className="flex items-center gap-1 pr-8">
                  <Button variant="ghost" size="icon" className="rounded-none" onClick={() => moveLightbox(-1)} aria-label="Foto anterior"><ChevronLeft /></Button>
                  <span className="min-w-14 text-center text-xs text-muted-foreground">{currentIndex === null ? 0 : currentIndex + 1} / {game.photos.length}</span>
                  <Button variant="ghost" size="icon" className="rounded-none" onClick={() => moveLightbox(1)} aria-label="Próxima foto"><ChevronRight /></Button>
                </div>
              </div>
              <div className="relative max-h-[65vh] overflow-hidden bg-muted">
                <img src={currentPhoto.src} alt={currentPhoto.alt} className="mx-auto max-h-[65vh] w-full object-contain" />
                <span className="pointer-events-none absolute inset-0 grid -rotate-12 place-items-center text-photo-foreground/75">
                  <span className="border-y border-photo-foreground/50 bg-photo-overlay/20 px-6 py-2 text-center text-xs font-bold uppercase tracking-[0.25em] sm:text-lg">Bodart · Prévia</span>
                </span>
              </div>
              <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-xs text-muted-foreground">Imagem demonstrativa protegida por marca d’água.</p>
                <Button
                  variant={selectedPhotos.some((item) => item.id === currentPhoto.id) ? "secondary" : "default"}
                  className="rounded-none text-xs uppercase tracking-wider"
                  onClick={() => togglePhoto(currentPhoto)}
                >
                  {selectedPhotos.some((item) => item.id === currentPhoto.id) ? <Check /> : <Plus />}
                  {selectedPhotos.some((item) => item.id === currentPhoto.id) ? "Remover da seleção" : "Selecionar fotografia"}
                </Button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
