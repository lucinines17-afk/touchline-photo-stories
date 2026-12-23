import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { Brand } from "@/components/bodart/site-header";

export function SiteFooter() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link to="/" aria-label="BODART — página inicial"><Brand /></Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-muted-foreground">
              Fotografia esportiva autoral. Cada lance, cada emoção, cada história preservada em imagens.
            </p>
          </div>
          <div>
            <p className="eyebrow mb-5 text-muted-foreground">Navegue</p>
            <div className="flex flex-col items-start gap-3 text-sm">
              <Link to="/" hash="campeonatos" className="hover:text-muted-foreground">Campeonatos</Link>
              <Link to="/" hash="jogos" className="hover:text-muted-foreground">Jogos recentes</Link>
              <Link to="/fotografo" className="hover:text-muted-foreground">O fotógrafo</Link>
            </div>
          </div>
          <div>
            <p className="eyebrow mb-5 text-muted-foreground">Área profissional</p>
            <Link to="/admin" className="inline-flex items-center gap-2 text-sm hover:text-muted-foreground">
              Acessar painel <ArrowUpRight className="size-4" />
            </Link>
            <p className="mt-5 text-xs leading-6 text-muted-foreground">São Paulo, Brasil<br />Disponível para coberturas esportivas.</p>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t pt-6 text-[0.65rem] uppercase tracking-[0.15em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 BODART. Todos os direitos reservados.</p>
          <p>Imagens e informações demonstrativas</p>
        </div>
      </div>
    </footer>
  );
}
