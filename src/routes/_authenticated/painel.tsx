import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminOrders } from "@/components/bodart/admin-orders";
import { Plus, Pencil, Trash2, Images } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { adminAlbumsOptions, checkAdmin, deleteAlbum } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/albums";
import { formatGameDate } from "@/data/bodart";
export const Route=createFileRoute("/_authenticated/painel")({
  beforeLoad:async()=>{if(!await checkAdmin())throw redirect({to:"/acesso-negado"});},
  head:()=>({meta:[{title:"Gerenciar álbuns | BODART"},{name:"description",content:"Painel exclusivo de administração dos álbuns BODART."},{name:"robots",content:"noindex"},{property:"og:title",content:"Painel BODART"},{property:"og:description",content:"Gerenciamento de álbuns."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),
  component:AdminPage,
});
function AdminPage(){
  const [page,setPage]=useState(0);const query=useQuery(adminAlbumsOptions(page));const client=useQueryClient();
  const remove=useMutation({mutationFn:deleteAlbum,onSuccess:()=>{void client.invalidateQueries({queryKey:["albums"]});toast.success("Álbum excluído");},onError:e=>toast.error(e.message)});
  return <section className="mx-auto min-h-screen max-w-6xl px-4 pb-12 pt-28 sm:px-8">
    <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="eyebrow text-brand">Administração exclusiva</p><h1 className="display-type mt-2 text-5xl">Seus álbuns</h1><p className="mt-3 text-sm text-muted-foreground">Crie álbuns e confira os pedidos com Pix manual.</p></div><Button asChild className="h-12"><Link to="/album/novo"><Plus/>Novo álbum</Link></Button></div>
    <AdminOrders/>
    <div className="mb-6 flex items-center justify-between rounded-xl border bg-card p-5"><span className="flex items-center gap-2 text-sm"><Images className="text-brand"/> {query.data?.total ?? 0} álbuns cadastrados</span><Link to="/perfil" className="text-sm underline">Meu perfil</Link></div>
    {query.isPending ? <p role="status">Carregando álbuns...</p> : query.error ? <p role="alert">Não foi possível carregar o painel. Atualize para tentar novamente.</p> : !query.data?.albums.length ? <div className="rounded-xl border border-dashed p-10 text-center"><h2 className="text-lg font-semibold">Seu primeiro álbum começa aqui</h2><p className="mt-3 text-sm text-muted-foreground">Cadastre a partida e envie suas fotografias antes de publicar.</p></div> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{query.data.albums.map((album,index)=><article key={album.id} className="overflow-hidden rounded-xl border bg-card">
      <div className="aspect-video bg-muted">{query.data.games[index]?.cover ? <img src={query.data.games[index]?.cover} alt={album.title} loading="lazy" className="size-full object-cover"/> : <div className="grid h-full place-items-center text-muted-foreground"><Images/></div>}</div>
      <div className="p-5"><span className="rounded-full bg-brand-soft px-3 py-1 text-xs text-brand">{album.status==="draft" ? "Rascunho" : "Publicado"}</span><h2 className="mt-3 text-lg font-bold">{album.title}</h2><p className="mt-1 text-xs text-muted-foreground">{album.home_team} × {album.away_team}</p><p className="mt-3 text-xs">{formatGameDate(album.match_date)} · {album.photo_count} fotos</p><div className="mt-4 flex gap-2"><Button asChild variant="outline" className="h-11 flex-1"><Link to="/album/$albumId" params={{albumId:album.id}}><Pencil/>Editar álbum</Link></Button><Button variant="outline" className="h-11" aria-label={`Excluir álbum ${album.title}`} disabled={remove.isPending} onClick={()=>{if(window.confirm(`Excluir o álbum “${album.title}” e todas as suas fotos? Essa ação não pode ser desfeita.`))remove.mutate(album.id);}}><Trash2/></Button></div></div>
    </article>)}</div>}
    {(query.data?.total ?? 0)>PAGE_SIZE ? <div className="mt-6 flex justify-between"><Button variant="outline" disabled={!page} onClick={()=>setPage(page-1)}>Página anterior</Button><Button variant="outline" disabled={(page+1)*PAGE_SIZE >= (query.data?.total ?? 0)} onClick={()=>setPage(page+1)}>Próxima página</Button></div> : null}
  </section>;
}
