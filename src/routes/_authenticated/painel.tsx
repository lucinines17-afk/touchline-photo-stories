import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { BarChart3, ClipboardList, Images, Settings2 } from "lucide-react";
import { z } from "zod";
import { AdminFinancial } from "@/components/bodart/admin-financial";
import { AdminOrders } from "@/components/bodart/admin-orders";
import { AdminAlbums } from "@/components/bodart/admin-albums";
import { AdminSettings } from "@/components/bodart/admin-settings";
import { checkAdmin } from "@/lib/admin";
import { Button } from "@/components/ui/button";

const tabs = [
  { id: "financeiro", label: "Financeiro", icon: BarChart3 },
  { id: "pedidos", label: "Pedidos", icon: ClipboardList },
  { id: "albuns", label: "Álbuns", icon: Images },
  { id: "configuracoes", label: "Configurações", icon: Settings2 },
] as const;

export const Route = createFileRoute("/_authenticated/painel")({
  validateSearch: z.object({ tab: z.string().default("financeiro").catch("financeiro") }),
  beforeLoad: async () => { if (!await checkAdmin()) throw redirect({ to: "/acesso-negado" }); },
  head: () => ({ meta: [{ title: "Painel administrativo | BODART" }, { name: "description", content: "Administração BODART de financeiro, pedidos, álbuns e configurações." }, { name: "robots", content: "noindex" }, { property: "og:title", content: "Painel administrativo BODART" }, { property: "og:description", content: "Gestão exclusiva da plataforma BODART." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { tab } = Route.useSearch();
  const activeTab = tabs.some((item) => item.id === tab) ? tab : "financeiro";
  return <main className="admin-theme min-h-screen"><section className="mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-8">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div><p className="eyebrow text-brand">Administração exclusiva</p><h1 className="display-type mt-2 text-5xl">Painel administrativo</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Gerencie vendas, pedidos, álbuns e configurações em um só lugar.</p></div>
      <Button asChild variant="outline" className="h-12 shrink-0"><Link to="/perfil">Meu perfil</Link></Button>
    </div>
    <nav aria-label="Seções do painel" className="mt-8 grid grid-cols-2 gap-2 rounded-xl border bg-card p-2 sm:grid-cols-4">
      {tabs.map((item) => { const Icon = item.icon; const active = activeTab === item.id; return <Link key={item.id} to="/painel" search={{ tab: item.id }} aria-current={active ? "page" : undefined} className={`flex min-h-12 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"}`}><Icon className="size-4 shrink-0" />{item.label}</Link>; })}
    </nav>
    <div className="mt-8">
      {activeTab === "financeiro" ? <AdminFinancial /> : activeTab === "pedidos" ? <AdminOrders /> : activeTab === "albuns" ? <AdminAlbums /> : <AdminSettings />}
    </div>
  </section></main>;
}
