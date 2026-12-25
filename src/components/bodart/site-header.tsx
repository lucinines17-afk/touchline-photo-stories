import { ArrowUpRight, Images, Menu, Settings2, Trophy } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { accountOptions } from "@/lib/account";
import { useState } from "react";
import bodartLogo from "@/assets/bodart-sport-logo.png.asset.json";

import { useBodart } from "@/components/bodart/bodart-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navigation = [
  { label: "Encontrar meu jogo", to: "/", hash: "jogos" },
  { label: "Campeonatos", to: "/", hash: "campeonatos" },
] as const;

export function Brand() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img src={bodartLogo.url} alt="Logo BODART SPORT" width={56} height={56} className="size-14 shrink-0 rounded-md object-contain" fetchPriority="high" />
      <span className="display-type text-[1.65rem] leading-none tracking-[0.12em]">Bodart</span>
    </span>
  );
}

export function SiteHeader() {
  const { selectedPhotos, cartItems, setSelectionOpen } = useBodart();
  const [menuOpen, setMenuOpen] = useState(false);
  const account = useQuery(accountOptions());

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link to="/" aria-label="BODART — página inicial" className="shrink-0">
          <Brand />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Navegação principal">
          {navigation.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              {...(item.hash ? { hash: item.hash } : {})}
              className="text-[0.7rem] font-semibold uppercase tracking-[0.13em] text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
              activeOptions={{ exact: true }}
            >
              {item.label}
            </Link>
          ))}
          <Link to="/compras" className="text-xs font-semibold uppercase tracking-wider">Minhas compras</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            className="h-10 gap-2 rounded-none px-2.5 text-xs uppercase tracking-wider sm:px-3"
            onClick={() => setSelectionOpen(true)}
            aria-label={`Abrir minha seleção, ${(selectedPhotos.length + cartItems.length)} fotos`}
          >
            <Images className="size-4" />
            <span className="hidden sm:inline">Carrinho</span>
            <span className="grid min-w-5 place-items-center rounded-full bg-brand-soft px-1.5 py-0.5 text-[0.65rem] font-bold text-brand">
              {(selectedPhotos.length + cartItems.length)}
            </span>
          </Button>
          <Button
            asChild
            variant="outline"
            className="hidden h-10 rounded-none border-input bg-transparent px-4 text-xs uppercase tracking-wider md:inline-flex"
          >
            <Link to={account.data ? "/painel" : "/auth"}>
              <Settings2 className="size-4" /> {account.data ? "Painel" : "Entrar"}
            </Link>
          </Button>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-none lg:hidden" aria-label="Abrir menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent className="w-[88%] border-input bg-background p-0 sm:max-w-sm">
              <SheetHeader className="border-b p-6 text-left">
                <SheetTitle><Brand /></SheetTitle>
                <SheetDescription className="eyebrow pt-2">Fotografia esportiva</SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col p-6" aria-label="Navegação móvel">
                {navigation.map((item, index) => (
                  <SheetClose asChild key={item.label}>
                    <Link
                      to={item.to}
                      {...(item.hash ? { hash: item.hash } : {})}
                      className="group flex items-center justify-between border-b py-5"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span className="display-type text-3xl">{item.label}</span>
                      <span className="text-xs text-muted-foreground">0{index + 1}</span>
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <Link to={account.data ? "/painel" : "/auth"} className="group flex items-center justify-between border-b py-5">
                    <span className="display-type text-3xl">{account.data ? "Painel" : "Entrar"}</span>
                    <ArrowUpRight className="size-5" />
                  </Link>
                </SheetClose>
                {account.data ? <SheetClose asChild><Link to="/compras" className="flex min-h-14 items-center border-b text-lg font-semibold">Minhas compras</Link></SheetClose> : null}
                {account.data ? <SheetClose asChild><Link to="/carrinho" className="flex min-h-14 items-center border-b text-lg font-semibold">Meu carrinho</Link></SheetClose> : null}
                {account.data ? <SheetClose asChild><Link to="/perfil" className="flex min-h-14 items-center border-b text-lg font-semibold">Minha conta</Link></SheetClose> : null}
              </nav>
               <p className="absolute bottom-6 left-6 text-xs text-muted-foreground">Seu jogo. Suas fotos.</p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
    <nav aria-label="Atalhos do atleta" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      <Link to="/" hash="jogos" className="flex min-h-16 flex-col items-center justify-center gap-1 text-[0.65rem] font-semibold"><Images className="size-5 text-brand" />Jogos</Link>
      <Link to="/" hash="campeonatos" className="flex min-h-16 flex-col items-center justify-center gap-1 text-[0.65rem] font-semibold"><Trophy className="size-5 text-brand" />Campeonatos</Link>
      <button type="button" onClick={() => setSelectionOpen(true)} className="flex min-h-16 flex-col items-center justify-center gap-1 text-[0.65rem] font-semibold"><Images className="size-5 text-brand" />Carrinho ({(selectedPhotos.length + cartItems.length)})</button>
    </nav>
    </>
  );
}
