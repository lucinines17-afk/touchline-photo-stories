import { useQuery } from "@tanstack/react-query";
import { CalendarDays, DollarSign, Images, ShoppingBag } from "lucide-react";
import { adminFinancialOptions, formatPrice } from "@/lib/orders";

export function AdminFinancial() {
  const query = useQuery(adminFinancialOptions());
  const month = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(new Date());
  const summary = query.data;

  return <section aria-labelledby="financial-title" className="space-y-6">
    <div>
      <p className="eyebrow text-brand">Visão geral</p>
      <h2 id="financial-title" className="display-type mt-2 text-3xl">Financeiro</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Acompanhe as vendas concluídas. Os valores consideram somente pedidos com pagamento aprovado.</p>
    </div>
    {query.isPending ? <p role="status" className="rounded-xl border bg-card p-6">Carregando resumo financeiro...</p> : query.error ? <p role="alert" className="rounded-xl border bg-card p-6">Não foi possível carregar o resumo financeiro. Atualize a página para tentar novamente.</p> : summary ? <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><span>Faturamento total</span><DollarSign className="size-5 text-brand" /></div>
          <p className="mt-5 text-3xl font-semibold tracking-tight">{formatPrice(summary.totalRevenueCents)}</p>
          <p className="mt-2 text-xs text-muted-foreground">Todos os pagamentos aprovados</p>
        </article>
        <article className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><span>Faturamento mensal</span><CalendarDays className="size-5 text-brand" /></div>
          <p className="mt-5 text-3xl font-semibold tracking-tight">{formatPrice(summary.monthlyRevenueCents)}</p>
          <p className="mt-2 text-xs capitalize text-muted-foreground">{month}</p>
        </article>
        <article className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><span>Vendas</span><ShoppingBag className="size-5 text-brand" /></div>
          <p className="mt-5 text-3xl font-semibold tracking-tight">{summary.salesCount.toLocaleString("pt-BR")}</p>
          <p className="mt-2 text-xs text-muted-foreground">Pedidos com pagamento aprovado</p>
        </article>
        <article className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground"><span>Fotos vendidas</span><Images className="size-5 text-brand" /></div>
          <p className="mt-5 text-3xl font-semibold tracking-tight">{summary.photosSold.toLocaleString("pt-BR")}</p>
          <p className="mt-2 text-xs text-muted-foreground">Fotografias dos pedidos aprovados</p>
        </article>
      </div>
      <div className="rounded-xl border bg-card p-5">
        <h3 className="font-semibold">Critério dos valores</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Pedidos aguardando pagamento, em análise ou recusados não entram no faturamento. O resumo mensal usa a data de criação dos pedidos aprovados no mês atual.</p>
      </div>
    </> : null}
  </section>;
}
