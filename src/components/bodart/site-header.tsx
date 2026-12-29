import { ArrowUpRight, Banknote, Heart, MoreHorizontal, ShoppingBag, ShoppingCart } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { accountOptions } from "@/lib/account";
import { countSelectedAndCartPhotos } from "@/lib/selection";
import bodartLogo from "@/assets/bodart-comunicacao-esportiva.png.asset.json";
import { useBodart } from "@/components/bodart/bodart-provider";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const navigation = [
  { label: "Encontrar meu jogo", to: "/", hash: "jogos" },
  { label: "Campeonatos", to: "/", hash: "campeonatos" },
] as const;

export function Brand() {
  return <span className="inline-flex items-center"><img src={bodartLogo.url} alt="BODART — Comunicação esportiva" width={1060} height={280} className="h-auto w-[190px] shrink-0 object-contain sm:w-[220px]" fetchPriority="high" /></span>;
}

function Counter({ count }: { count: number }) {
  return <span aria-hidden="true" className="absolute -right-3 -top-1 grid min-w-4 place-items-center rounded-full bg-brand px-1 text-[0.6rem] font-bold text-primary-foreground">{count}</span>;
}

export function SiteHeader() {
  const { selectedPhotos, cartItems, setSelectionOpen } = useBodart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const account = useQuery(accountOptions());
  const count = countSelectedAndCartPhotos(selectedPhotos, cartItems);
  const pending = selectedPhotos.some(photo => !cartItems.some(item => item.photoId === photo.id));
  const shortcut = "flex min-h-[72px] min-w-0 flex-col items-center justify-center gap-1.5 text-[0.58rem] font-semibold tracking-wide transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-ring sm:text-xs";

  return <>
    <header className="fixed inset-x-0 top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link to="/" aria-label="BODART — página inicial" className="shrink-0"><Brand /></Link>
        <Button asChild variant="outline" className="h-11 rounded-none border-input bg-transparent px-5 text-xs font-semibold tracking-wider"><Link to="/auth">ENTRAR</Link></Button>
      </div>
    </header>
    <nav aria-label="Atalhos do atleta" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-3xl grid-cols-5">
        <Sheet open={currencyOpen} onOpenChange={setCurrencyOpen}>
          <SheetTrigger asChild><button type="button" className={shortcut} aria-label="BRL — moeda do site"><Banknote className="size-5 text-brand" /><span>BRL</span></button></SheetTrigger>
          <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
            <div className="mx-auto max-w-lg"><SheetHeader><SheetTitle>Moeda do site</SheetTitle><SheetDescription>BRL — Real brasileiro</SheetDescription></SheetHeader><p className="mt-5 text-sm leading-7">Todos os preços da BODART são em reais (R$). Os pedidos são pagos por Pix. Não há outras moedas disponíveis.</p><Button className="mt-5 h-11 w-full" onClick={() => setCurrencyOpen(false)}>Entendi</Button></div>
          </SheetContent>
        </Sheet>
        <button type="button" disabled className={`${shortcut} cursor-not-allowed opacity-50`} aria-label="FAVORITOS — indisponível por enquanto" title="Favoritos indisponíveis por enquanto"><span className="relative"><Heart className="size-5 text-brand" /><Counter count={0} /></span><span>FAVORITOS</span></button>
        {pending ? <button type="button" className={shortcut} onClick={() => setSelectionOpen(true)} aria-label={`CARRINHO, ${count} fotos`}><span className="relative"><ShoppingCart className="size-5 text-brand" /><Counter count={count} /></span><span>CARRINHO</span></button> : <Link to="/carrinho" className={shortcut} aria-label={`CARRINHO, ${count} fotos`}><span className="relative"><ShoppingCart className="size-5 text-brand" /><Counter count={count} /></span><span>CARRINHO</span></Link>}
        <Link to="/compras" className={shortcut}><ShoppingBag className="size-5 text-brand" /><span>PEDIDOS</span></Link>
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild><button type="button" className={shortcut} aria-label="MENU"><MoreHorizontal className="size-5 text-brand" /><span>MENU</span></button></SheetTrigger>
          <SheetContent className="flex w-[88%] flex-col border-input bg-background p-0 sm:max-w-sm">
            <SheetHeader className="border-b p-6 pr-10 text-left"><SheetTitle>Menu BODART</SheetTitle><SheetDescription>Seu jogo. Suas fotos.</SheetDescription></SheetHeader>
            <nav className="flex-1 overflow-y-auto px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]" aria-label="Menu BODART">
              {navigation.map(item => <SheetClose asChild key={item.label}><Link to={item.to} hash={item.hash} className="flex min-h-16 items-center justify-between border-b text-lg font-semibold"><span>{item.label}</span><ArrowUpRight className="size-4 text-brand" /></Link></SheetClose>)}
              <SheetClose asChild><Link to={account.data ? "/painel" : "/auth"} className="flex min-h-16 items-center justify-between border-b text-lg font-semibold"><span>{account.data ? "Painel" : "Entrar"}</span><ArrowUpRight className="size-4 text-brand" /></Link></SheetClose>
              <SheetClose asChild><Link to="/compras" className="flex min-h-16 items-center border-b text-lg font-semibold">Minhas compras</Link></SheetClose>
              <SheetClose asChild><Link to="/carrinho" className="flex min-h-16 items-center border-b text-lg font-semibold">Meu carrinho</Link></SheetClose>
              {account.data ? <SheetClose asChild><Link to="/perfil" className="flex min-h-16 items-center border-b text-lg font-semibold">Minha conta</Link></SheetClose> : null}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  </>;
}
