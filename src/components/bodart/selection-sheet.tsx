import { Check, Image as ImageIcon, Trash2, X } from "lucide-react";
import { useState } from "react";

import { useBodart } from "@/components/bodart/bodart-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function SelectionSheet() {
  const {
    selectedPhotos,
    selectionOpen,
    setSelectionOpen,
    removePhoto,
    clearSelection,
  } = useBodart();
  const [finished, setFinished] = useState(false);

  function handleOpenChange(open: boolean) {
    setSelectionOpen(open);
    if (!open) setFinished(false);
  }

  return (
    <Sheet open={selectionOpen} onOpenChange={handleOpenChange}>
      <SheetContent className="flex w-[94%] flex-col border-input bg-background p-0 sm:max-w-md">
        <SheetHeader className="border-b p-6 text-left">
          <SheetTitle className="display-type text-3xl">Minha seleção</SheetTitle>
          <SheetDescription>
            {selectedPhotos.length === 0
              ? "Suas fotos favoritas ficam reunidas aqui."
              : `${selectedPhotos.length} ${selectedPhotos.length === 1 ? "foto selecionada" : "fotos selecionadas"}`}
          </SheetDescription>
        </SheetHeader>

        {finished ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="mb-6 grid size-16 place-items-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-7" />
            </span>
            <h3 className="display-type text-4xl">Seleção revisada</h3>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Você concluiu a revisão das suas fotos. Compras ainda não estão disponíveis; nenhum pedido foi enviado e nenhuma cobrança foi realizada.
            </p>
            <Button
              className="mt-8 rounded-none"
              onClick={() => {
                clearSelection();
                handleOpenChange(false);
              }}
            >
              Concluir demonstração
            </Button>
          </div>
        ) : selectedPhotos.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <ImageIcon className="mb-5 size-10 text-muted-foreground" strokeWidth={1.2} />
            <h3 className="display-type text-3xl">Sua seleção está vazia</h3>
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
              Explore uma galeria e use o botão “Selecionar” nas fotografias que você mais gostar.
            </p>
            <Button variant="outline" className="mt-7 rounded-none bg-transparent" onClick={() => setSelectionOpen(false)}>
              Explorar fotografias
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="mb-4 flex justify-end">
                <Button variant="ghost" size="sm" className="rounded-none text-muted-foreground" onClick={clearSelection}>
                  <Trash2 /> Limpar seleção
                </Button>
              </div>
              <ul className="space-y-3">
                {selectedPhotos.map((photo) => (
                  <li key={photo.id} className="grid grid-cols-[88px_minmax(0,1fr)_auto] items-center gap-3 border bg-card p-2.5">
                    <img src={photo.src} alt="" className="aspect-[4/3] w-[88px] object-cover" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">Foto #{String(photo.number).padStart(3, "0")}</p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">Prévia com marca d’água</p>
                    </div>
                    <Button variant="ghost" size="icon-sm" className="rounded-none" onClick={() => removePhoto(photo.id)} aria-label={`Remover foto ${photo.number}`}>
                      <X />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
            <SheetFooter className="border-t p-5">
              <p className="mb-4 text-xs leading-5 text-muted-foreground">
                Suas fotos ficam reunidas nesta sessão. A compra será disponibilizada em uma próxima etapa, sem pagamentos agora.
              </p>
              <Button className="h-12 w-full rounded-none uppercase tracking-wider" onClick={() => setFinished(true)}>
                Concluir revisão <Check />
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
