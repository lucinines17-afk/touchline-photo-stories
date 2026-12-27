import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { adminOrdersOptions, orderOptions, updateOrderStatus, orderStatusLabels, formatOrderNumber, formatPrice, formatCpf, formatPhone, type OrderStatus } from "@/lib/orders";

export function AdminOrders() {
  const query = useQuery(adminOrdersOptions());
  const [detail, setDetail] = useState<string | null>(null);
  return <section aria-labelledby="orders-title" className="space-y-6">
    <div>
      <p className="eyebrow text-brand">Gestão de vendas</p>
      <h2 id="orders-title" className="display-type mt-2 text-3xl">Pedidos</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Consulte os dados dos clientes e aprove manualmente os pagamentos Pix depois de conferir o recebimento.</p>
    </div>
    {query.isPending ? <p role="status" className="rounded-xl border bg-card p-6">Carregando pedidos...</p> : query.error ? <p role="alert" className="rounded-xl border bg-card p-6">Não foi possível carregar pedidos.</p> : !query.data?.length ? <p className="rounded-xl border border-dashed p-6">Nenhum pedido recebido.</p> : <div className="grid gap-4 sm:grid-cols-2">
      {query.data.map((order) => <article key={order.id} className="rounded-xl border bg-card p-5">
        <div className="flex flex-wrap justify-between gap-2"><h3 className="font-semibold">{formatOrderNumber(order.orderNumber)} · {order.fullName}</h3><span className="text-xs text-brand">{orderStatusLabels[order.status]}</span></div>
        <p className="mt-3 text-sm">{order.photoCount} fotos · {formatPrice(order.totalCents)}</p>
        <p className="mt-2 text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleString("pt-BR")}</p>
        <Button className="mt-4 h-12 w-full" variant="outline" onClick={() => setDetail(order.id)}>Consultar detalhes do pedido</Button>
      </article>)}
    </div>}
    {detail ? <OrderDialog id={detail} close={() => setDetail(null)} /> : null}
  </section>;
}

function OrderDialog({ id, close }: { id: string; close: () => void }) {
  const query = useQuery(orderOptions(id));
  const client = useQueryClient();
  const order = query.data;
  const update = useMutation({
    mutationFn: (status: OrderStatus) => updateOrderStatus(id, status),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Status atualizado manualmente");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível atualizar o pedido."),
  });
  return <Dialog open onOpenChange={(open) => { if (!open) close(); }}><DialogContent className="admin-theme max-h-[85vh] overflow-y-auto sm:max-w-3xl"><DialogTitle>Pedido {order ? formatOrderNumber(order.orderNumber) : ""}</DialogTitle><DialogDescription>Dados protegidos. Confira o pagamento na Nubank antes de aprovar.</DialogDescription>{query.isPending ? <p>Carregando...</p> : query.error ? <p role="alert">Não foi possível abrir este pedido.</p> : order ? <>
    <dl className="grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-muted-foreground">Nome completo</dt><dd>{order.fullName}</dd></div><div><dt className="text-muted-foreground">CPF</dt><dd>{formatCpf(order.cpf)}</dd></div><div><dt className="text-muted-foreground">Telefone</dt><dd>{formatPhone(order.phone)}</dd></div><div><dt className="text-muted-foreground">Data e horário</dt><dd>{new Date(order.createdAt).toLocaleString("pt-BR")}</dd></div><div><dt className="text-muted-foreground">Quantidade e total</dt><dd>{order.photoCount} fotos · {formatPrice(order.totalCents)}</dd></div><div><dt className="text-muted-foreground">Status</dt><dd>{orderStatusLabels[order.status]}</dd></div></dl>
    <div className="flex flex-col gap-3 sm:flex-row"><Button className="h-12" disabled={update.isPending} onClick={() => { if (window.confirm("Você conferiu o recebimento na Nubank? Aprovar libera os originais ao cliente.")) update.mutate("payment_approved"); }}>Aprovar pagamento</Button><Button variant="outline" className="h-12" disabled={update.isPending} onClick={() => update.mutate("under_review")}>Colocar em análise</Button><Button variant="outline" className="h-12" disabled={update.isPending} onClick={() => { if (window.confirm("Recusar pagamento deste pedido?")) update.mutate("payment_rejected"); }}>Recusar pagamento</Button></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{order.items.map((item) => <article key={item.id} className="overflow-hidden rounded-lg border"><img src={item.src} alt={item.filename} loading="lazy" className="aspect-[4/3] w-full object-cover" /><div className="p-3"><p className="text-sm font-semibold">{item.albumTitle}</p><p className="truncate text-xs">{item.filename}</p><p className="text-xs">{formatPrice(item.unitPriceCents)}</p></div></article>)}</div>
  </> : null}</DialogContent></Dialog>;
}
