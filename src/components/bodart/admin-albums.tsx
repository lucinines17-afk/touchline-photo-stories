import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Eye, EyeOff, Images, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { adminAlbumsOptions, deleteAlbum, saveAlbum } from "@/lib/admin";
import { editableAlbumFields, PAGE_SIZE, type Album } from "@/lib/albums";
import { formatGameDate } from "@/data/bodart";

export function AdminAlbums() {
  const [page, setPage] = useState(0);
  const query = useQuery(adminAlbumsOptions(page));
  const client = useQueryClient();
  const remove = useMutation({
    mutationFn: deleteAlbum,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["albums"] });
      toast.success("Álbum excluído");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível excluir o álbum."),
  });
  const visibility = useMutation({
    mutationFn: ({ album, status }: { album: Album; status: "draft" | "published" }) => saveAlbum(album.id, editableAlbumFields(album), status, album.photo_count),
    onSuccess: async (_data, variables) => {
      await client.invalidateQueries({ queryKey: ["albums"] });
      toast.success(variables.status === "draft" ? "Álbum ocultado dos atletas" : "Álbum publicado");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Não foi possível alterar a visibilidade."),
  });
  const busy = remove.isPending || visibility.isPending;

  return <section aria-labelledby="albums-title">
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="eyebrow text-brand">Gestão de conteúdo</p>
        <h2 id="albums-title" className="display-type mt-2 text-3xl">Álbuns</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Crie, edite, publique ou oculte coberturas. Rascunhos ficam visíveis somente para o administrador.</p>
      </div>
      <Button asChild className="h-12 shrink-0"><Link to="/album/novo"><Plus />Novo álbum</Link></Button>
    </div>
    <div className="mt-6 flex items-center gap-2 rounded-xl border bg-card p-5 text-sm"><Images className="size-5 text-brand" /> {query.data?.total ?? 0} álbuns cadastrados</div>
    <div className="mt-6">
      {query.isPending ? <p role="status" className="rounded-xl border bg-card p-6">Carregando álbuns...</p> : query.error ? <p role="alert" className="rounded-xl border bg-card p-6">Não foi possível carregar os álbuns. Atualize para tentar novamente.</p> : !query.data?.albums.length ? <div className="rounded-xl border border-dashed p-10 text-center"><h3 className="text-lg font-semibold">Seu primeiro álbum começa aqui</h3><p className="mt-3 text-sm text-muted-foreground">Cadastre a partida e envie suas fotografias antes de publicar.</p></div> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {query.data.albums.map((album, index) => <article key={album.id} className="overflow-hidden rounded-xl border bg-card">
          <div className="aspect-video bg-muted">{query.data.games[index]?.cover ? <img src={query.data.games[index]?.cover} alt={album.title} loading="lazy" className="size-full object-cover" /> : <div className="grid h-full place-items-center text-muted-foreground"><Images /></div>}</div>
          <div className="p-5">
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs text-brand">{album.status === "draft" ? "Rascunho" : "Publicado"}</span>
            <h3 className="mt-3 text-lg font-bold">{album.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{album.home_team} × {album.away_team}</p>
            <p className="mt-3 text-xs">{formatGameDate(album.match_date)} · {album.photo_count} fotos</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button asChild variant="outline" className="h-11"><Link to="/album/$albumId" params={{ albumId: album.id }}><Pencil />Editar álbum</Link></Button>
              <Button variant="outline" className="h-11" disabled={busy} onClick={() => visibility.mutate({ album, status: album.status === "published" ? "draft" : "published" })}>{album.status === "published" ? <><EyeOff />Ocultar</> : <><Eye />Publicar</>}</Button>
              <Button variant="ghost" className="h-11 text-destructive sm:col-span-2" disabled={busy} aria-label={`Excluir álbum ${album.title}`} onClick={() => { if (window.confirm(`Excluir o álbum “${album.title}” e todas as suas fotos? Essa ação não pode ser desfeita.`)) remove.mutate(album.id); }}><Trash2 />Excluir álbum</Button>
            </div>
          </div>
        </article>)}
      </div>}
    </div>
    {(query.data?.total ?? 0) > PAGE_SIZE ? <div className="mt-6 flex justify-between gap-3"><Button variant="outline" disabled={!page || busy} onClick={() => setPage(page - 1)}>Página anterior</Button><Button variant="outline" disabled={(page + 1) * PAGE_SIZE >= (query.data?.total ?? 0) || busy} onClick={() => setPage(page + 1)}>Próxima página</Button></div> : null}
  </section>;
}
