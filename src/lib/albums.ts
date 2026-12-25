import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { Game, Championship, Photo } from "@/data/bodart";

export type Album = Omit<Database["public"]["Tables"]["albums"]["Row"], "search_text">;
export type AlbumPhoto = Database["public"]["Tables"]["album_photos"]["Row"];
export type AlbumInput = Pick<Album, "title" | "home_team" | "away_team" | "championship" | "match_date" | "match_time" | "description">;
export function editableAlbumFields(album:Album):AlbumInput {return {title:album.title,home_team:album.home_team,away_team:album.away_team,championship:album.championship,match_date:album.match_date,match_time:album.match_time,description:album.description};}
export const albumFields = "id,title,home_team,away_team,championship,match_date,match_time,description,status,published_at,cover_path,photo_count,created_at,updated_at" as const;
export const PAGE_SIZE = 24;

export async function signPhotos(paths: string[]) {
  if (!paths.length) return new Map<string,string>();
  const { data, error } = await supabase.storage.from("album-photos").createSignedUrls(paths, 3600);
  if (error) throw error;
  return new Map((data ?? []).map(item => [item.path ?? "",item.signedUrl ?? ""]));
}
export function albumToGame(album: Album, cover: string, photos: Photo[] = []): Game {
  return { id:album.id,title:album.title,description:album.description,time:album.match_time.slice(0,5),photoCount:album.photo_count,championshipId:album.championship,home:album.home_team,away:album.away_team,homeScore:null,awayScore:null,date:album.match_date,round:album.championship,venue:"",cover,photos };
}
export async function fetchAlbumPage(page: number, admin = false, search = "", championship = "") {
  const albums: Album[] = []; let total=0; let offset=page*PAGE_SIZE;
  while(albums.length<PAGE_SIZE){
    let query=supabase.from("albums").select(albumFields,{count:"exact"});
    if(!admin)query=query.eq("status","published");
    if(championship)query=query.eq("championship",championship);
    const terms=search.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[%_]/g," ").trim().split(/\s+/).filter(Boolean);
    for(const term of terms)query=query.ilike("search_text",`%${term}%`);
    const {data,error,count}=await query.order(admin ? "created_at" : "published_at",{ascending:false}).order("id").range(offset,offset+PAGE_SIZE-albums.length-1);
    if(error)throw error;total=count ?? 0;
    if(!data?.length)break;albums.push(...data);offset+=data.length;if(offset>=total)break;
  }
  const urls=await signPhotos(albums.flatMap(a=>a.cover_path ? [a.cover_path]:[]));
  return {albums,games:albums.map(a=>albumToGame(a,urls.get(a.cover_path ?? "") ?? "")),total};
}
export function publicAlbumsOptions(page=0,search="",championship="") {return queryOptions({queryKey:["albums","public",page,search,championship],queryFn:()=>fetchAlbumPage(page,false,search,championship),staleTime:0});}
export function latestAlbumsOptions(){return queryOptions({queryKey:["albums","latest"],queryFn:()=>fetchAlbumPage(0),staleTime:0});}
export function championshipOptions(){return queryOptions({queryKey:["albums","championships"],queryFn:async()=>{
  const result:Championship[]=[];let offset=0;
  while(true){const {data,error}=await supabase.from("published_championships").select("championship,album_count").order("championship").range(offset,offset+99);if(error)throw error;if(!data?.length)break;
    for(const row of data){if(row.championship)result.push({id:row.championship,name:row.championship,category:"Campeonato",season:`${row.album_count ?? 0} álbuns publicados`,location:"",image:""});}offset+=data.length;
  }return result;
}});}
export async function fetchPhotos(albumId:string) {
  const photos:AlbumPhoto[]=[];
  let offset=0;
  while(true){
    const {data,error}=await supabase.from("album_photos").select("id,album_id,storage_path,original_path,filename,created_at").eq("album_id",albumId).order("created_at").order("id").range(offset,offset+99);
    if(error)throw error;
    if(!data?.length)break;
    photos.push(...data);offset+=data.length;
  }
  const urls=new Map<string,string>();
  for(let i=0;i<photos.length;i+=100){for(const [path,url] of await signPhotos(photos.slice(i,i+100).map(p=>p.storage_path)))urls.set(path,url);}
  return {rows:photos,photos:photos.map((p,index):Photo=>({id:p.id,gameId:p.album_id,src:urls.get(p.storage_path) ?? "",alt:p.filename,number:index+1}))};
}
export function galleryOptions(id:string){return queryOptions({queryKey:["albums","gallery",id],queryFn:async()=>{
  const {data,error}=await supabase.from("albums").select(albumFields).eq("id",id).eq("status","published").maybeSingle();
  if(error)throw error;if(!data)return null;
  const {photos}=await fetchPhotos(id);
  return albumToGame(data,photos[0]?.src ?? "",photos);
}});}
export function championshipsFromGames(games:Game[]):Championship[]{return [...new Set(games.map(g=>g.championshipId))].map(name=>({id:name,name,category:"Campeonato",season:"",location:"",image:""}));}
export function publicationError(photoCount:number){return photoCount>0 ? null : "Adicione pelo menos uma foto antes de publicar.";}
export function validateImage(file:Pick<File,"type"|"size">,limit=25*1024*1024){if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Use imagens JPG, PNG ou WebP.");if(file.size>limit)throw new Error(`Cada imagem deve ter no máximo ${limit/1024/1024} MB.`);}
