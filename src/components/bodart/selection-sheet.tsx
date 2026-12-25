import { ShoppingCart, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useBodart } from "@/components/bodart/bodart-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { accountOptions } from "@/lib/account";
import { formatPrice, PHOTO_PRICE_CENTS } from "@/lib/orders";
import { addPhotosToCartFn, removePhotoFromCartFn } from "@/lib/orders.functions";

export function SelectionSheet(){
 const {selectedPhotos,cartItems,selectionOpen,setSelectionOpen,removePhoto,clearSelection}=useBodart();
 const account=useQuery(accountOptions());const client=useQueryClient();
 const add=useServerFn(addPhotosToCartFn);const remove=useServerFn(removePhotoFromCartFn);
 const save=useMutation({mutationFn:()=>add({data:{photoIds:selectedPhotos.map(p=>p.id)}}),onSuccess:async()=>{clearSelection();await client.invalidateQueries({queryKey:["cart"]});toast.success("Fotos salvas no carrinho");},onError:e=>toast.error(e.message)});
 const discard=useMutation({mutationFn:(photoId:string)=>remove({data:{photoId}}),onSuccess:()=>client.invalidateQueries({queryKey:["cart"]}),onError:e=>toast.error(e.message)});
 const pending=selectedPhotos.filter(p=>!cartItems.some(item=>item.photoId===p.id));
 return <Sheet open={selectionOpen} onOpenChange={setSelectionOpen}><SheetContent className="flex w-[94%] flex-col bg-background p-0 sm:max-w-md"><SheetHeader className="border-b p-5 text-left"><SheetTitle className="display-type text-3xl">Minha seleção e carrinho</SheetTitle><SheetDescription>Cada foto custa R$ 12,00. Seus itens ficam salvos na sua conta.</SheetDescription></SheetHeader>
 <div className="flex-1 overflow-y-auto p-5">
 {pending.length ? <><h2 className="mb-3 text-sm font-semibold">Selecionadas para adicionar ({pending.length})</h2><ul className="space-y-3">{pending.map(photo=><li key={photo.id} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border p-2"><img src={photo.src} alt="" className="aspect-square w-16 object-cover"/><div className="min-w-0"><p className="truncate text-sm">Foto #{photo.number}</p><p className="text-xs">R$ 12,00</p></div><Button variant="ghost" size="icon" aria-label={`Remover foto ${photo.number}`} onClick={()=>removePhoto(photo.id)}><X/></Button></li>)}</ul>{account.data ? <Button className="mt-4 h-12 w-full" disabled={save.isPending} onClick={()=>save.mutate()}>{save.isPending ? "Salvando..." : "Adicionar ao carrinho"}</Button> : <Button asChild className="mt-4 h-12 w-full"><Link to="/auth" onClick={()=>setSelectionOpen(false)}>Entrar para salvar no carrinho</Link></Button>}</> : null}
 {cartItems.length ? <><h2 className="mb-3 mt-5 text-sm font-semibold">No carrinho ({cartItems.length})</h2><ul className="space-y-3">{cartItems.map(item=><li key={item.id} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border p-2"><img src={item.src} alt="" loading="lazy" className="aspect-square w-16 object-cover"/><div className="min-w-0"><p className="truncate text-sm font-semibold">{item.albumTitle}</p><p className="truncate text-xs text-muted-foreground">{item.filename}</p><p className="text-xs">R$ 12,00</p></div><Button variant="ghost" size="icon" disabled={discard.isPending} aria-label={`Remover ${item.filename} do carrinho`} onClick={()=>discard.mutate(item.photoId)}><X/></Button></li>)}</ul></> : null}
 {!pending.length&&!cartItems.length ? <div className="py-14 text-center"><ShoppingCart className="mx-auto mb-4 size-10 text-brand"/><h2 className="text-lg font-semibold">Escolha suas fotografias</h2><p className="mt-3 text-sm text-muted-foreground">Abra um álbum, selecione as fotos e adicione ao carrinho.</p></div> : null}
 </div><SheetFooter className="border-t p-5"><p className="mb-3 flex justify-between text-sm"><span>{cartItems.length} fotos no carrinho</span><strong>{formatPrice(cartItems.length*PHOTO_PRICE_CENTS)}</strong></p>{cartItems.length ? <Button asChild className="h-12 w-full"><Link to="/carrinho" onClick={()=>setSelectionOpen(false)}>Ver carrinho e finalizar</Link></Button> : null}<Button variant="outline" className="h-11 w-full" onClick={()=>setSelectionOpen(false)}>Continuar escolhendo</Button></SheetFooter></SheetContent></Sheet>;
}
