import { createWatermarkedPreview } from "@/lib/image-preview";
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
    const preview=await createWatermarkedPreview(file);
    const previewPath=`${id}/${crypto.randomUUID()}.jpg`;
    const original=await supabase.storage.from("original-photos").upload(path,file,{contentType:file.type});if(original.error)throw original.error;
    const uploaded=await supabase.storage.from("album-photos").upload(previewPath,preview,{contentType:"image/jpeg"});
    if(uploaded.error){await supabase.storage.from("original-photos").remove([path]);throw uploaded.error;}
    const saved=await supabase.from("album_photos").insert({album_id:id,storage_path:previewPath,original_path:path,filename:file.name});
    if(saved.error){await supabase.storage.from("album-photos").remove([previewPath]);await supabase.storage.from("original-photos").remove([path]);throw saved.error;}progress(i+1);
  }
}
export async function deletePhoto(id:string,path:string){
  const purchased=await supabase.from("order_items").select("id",{count:"exact",head:true}).eq("photo_id",id);
  if(purchased.error)throw purchased.error;if(purchased.count)throw new Error("Esta foto pertence a um pedido e deve ser preservada.");
  const photo=await supabase.from("album_photos").select("original_path").eq("id",id).single();if(photo.error)throw photo.error;
  if(photo.data.original_path){const original=await supabase.storage.from("original-photos").remove([photo.data.original_path]);if(original.error)throw original.error;}
  const file=await supabase.storage.from("album-photos").remove([path]);if(file.error)throw file.error;
  const row=await supabase.from("album_photos").delete().eq("id",id);if(row.error)throw row.error;
}
export async function deleteAlbum(id:string){
  const purchased=await supabase.from("order_items").select("id",{count:"exact",head:true}).eq("album_id",id);
  if(purchased.error)throw purchased.error;if(purchased.count)throw new Error("Este álbum possui pedidos e não pode ser excluído. Você pode salvá-lo como rascunho.");
  const hidden=await supabase.from("albums").update({status:"draft"}).eq("id",id);if(hidden.error)throw hidden.error;
  const {rows}=await fetchPhotos(id);
  for(let i=0;i<rows.length;i+=100){const files=await supabase.storage.from("album-photos").remove(rows.slice(i,i+100).map(p=>p.storage_path));if(files.error)throw files.error;}
  const originals=rows.flatMap(p=>p.original_path ? [p.original_path] : []);
  for(let i=0;i<originals.length;i+=100){const result=await supabase.storage.from("original-photos").remove(originals.slice(i,i+100));if(result.error)throw result.error;}
  const row=await supabase.from("albums").delete().eq("id",id);if(row.error)throw row.error;
}

export async function prepareLegacyPhotos(id:string){
  const {rows}=await fetchPhotos(id);
  for(const row of rows.filter(photo=>!photo.original_path)){
    const source=await supabase.storage.from("album-photos").download(row.storage_path);if(source.error)throw source.error;
    const path=`${id}/${crypto.randomUUID()}-${row.filename.replace(/[^a-zA-Z0-9.\-]/g,"_")}`;
    const original=await supabase.storage.from("original-photos").upload(path,source.data);if(original.error)throw original.error;
    const preview=await createWatermarkedPreview(source.data);
    const uploaded=await supabase.storage.from("album-photos").update(row.storage_path,preview,{contentType:"image/jpeg",cacheControl:"0"});if(uploaded.error)throw uploaded.error;
    const saved=await supabase.from("album_photos").update({original_path:path}).eq("id",row.id);if(saved.error)throw saved.error;
  }
}
