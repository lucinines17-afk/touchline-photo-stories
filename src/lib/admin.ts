import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { albumFields, fetchAlbumPage, fetchPhotos, publicationError, validateImage, type AlbumInput } from "@/lib/albums";
export async function checkAdmin(){
  const {data,error}=await supabase.auth.getUser();
  if(error || !data.user)return false;
  const role=await supabase.rpc("has_role",{_user_id:data.user.id,_role:"admin"});
  if(role.error)throw role.error;return role.data;
}
export function adminAlbumsOptions(page:number){return queryOptions({queryKey:["albums","admin",page],queryFn:()=>fetchAlbumPage(page,true)});}
export function adminAlbumOptions(id:string){return queryOptions({queryKey:["albums","edit",id],queryFn:async()=>{
  const {data,error}=await supabase.from("albums").select(albumFields).eq("id",id).single();if(error)throw error;
  const photos=await fetchPhotos(id);return {album:data,...photos};
}});}
export async function createAlbum(input:AlbumInput){const {data,error}=await supabase.from("albums").insert({...input,status:"draft"}).select("id").single();if(error)throw error;return data.id;}
export async function saveAlbum(id:string,input:AlbumInput,status:"draft"|"published",count:number){if(status==="published"){const error=publicationError(count);if(error)throw new Error(error);}
  const {error}=await supabase.from("albums").update({...input,status}).eq("id",id);if(error)throw error;
}
export async function uploadAlbumPhotos(id:string,files:File[],progress:(n:number)=>void){
  files.forEach(file=>validateImage(file));
  for(let i=0;i<files.length;i++){
    const file=files[i];if(!file)continue;
    const extension=file.type==="image/jpeg" ? "jpg" : file.type==="image/png" ? "png" : "webp";
    const path=`${id}/${crypto.randomUUID()}.${extension}`;
    const uploaded=await supabase.storage.from("album-photos").upload(path,file,{contentType:file.type});if(uploaded.error)throw new Error(`${file.name}: ${uploaded.error.message}`);
    const saved=await supabase.from("album_photos").insert({album_id:id,storage_path:path,filename:file.name});
    if(saved.error){await supabase.storage.from("album-photos").remove([path]);throw saved.error;}progress(i+1);
  }
}
export async function deletePhoto(id:string,path:string){
  // Remove the private object first: a partial failure never exposes deleted media.
  const file=await supabase.storage.from("album-photos").remove([path]);if(file.error)throw file.error;
  const row=await supabase.from("album_photos").delete().eq("id",id);if(row.error)throw row.error;
}
export async function deleteAlbum(id:string){
  // Unpublish before removing files, so visitors cannot see a partially deleted album.
  const hidden=await supabase.from("albums").update({status:"draft"}).eq("id",id);if(hidden.error)throw hidden.error;
  const {rows}=await fetchPhotos(id);
  for(let i=0;i<rows.length;i+=100){const files=await supabase.storage.from("album-photos").remove(rows.slice(i,i+100).map(p=>p.storage_path));if(files.error)throw files.error;}
  const row=await supabase.from("albums").delete().eq("id",id);if(row.error)throw row.error;
}
