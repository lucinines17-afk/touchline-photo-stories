import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pixKeyOptions, savePixKey } from "@/lib/orders";

export function AdminSettings() {
  const pix = useQuery(pixKeyOptions());
  const [key, setKey] = useState<string | null>(null);
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: () => savePixKey(key ?? pix.data ?? ""),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["site-settings"] });
      setKey(null);
      toast.success("Chave Pix atualizada");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível salvar a chave Pix."),
  });

  return <section aria-labelledby="settings-title" className="space-y-6">
    <div>
      <p className="eyebrow text-brand">Preferências do site</p>
      <h2 id="settings-title" className="display-type mt-2 text-3xl">Configurações</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Gerencie as configurações gerais sem alterar o fluxo de compra dos atletas.</p>
    </div>
    <div className="rounded-xl border bg-card p-5 sm:p-6">
      <h3 className="text-xl font-semibold">Chave Pix dos pedidos</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">Confira os recebimentos na Nubank e aprove manualmente. Alterações da chave valem para novos pedidos.</p>
      <Label htmlFor="pix-key" className="mt-5 block">Chave Pix</Label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <Input id="pix-key" className="h-12" maxLength={255} value={key ?? pix.data ?? ""} onChange={(event) => setKey(event.target.value)} />
        <Button className="h-12 shrink-0" disabled={save.isPending || pix.isPending} onClick={() => save.mutate()}>{save.isPending ? "Salvando..." : "Salvar chave Pix"}</Button>
      </div>
      {pix.error ? <p role="alert" className="mt-3 text-sm text-destructive">Não foi possível carregar a chave Pix.</p> : null}
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <h3 className="text-lg font-semibold">Perfil do administrador</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Atualize seu nome e sua foto de perfil na área da conta.</p>
        <Button asChild variant="outline" className="mt-5 h-12"><Link to="/perfil">Abrir meu perfil</Link></Button>
      </div>
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <h3 className="text-lg font-semibold">Pagamento manual</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Os clientes não enviam comprovante. A aprovação continua sendo feita manualmente na aba Pedidos, após a conferência do Pix.</p>
      </div>
    </div>
  </section>;
}
