import { describe, expect, it } from "vitest";
import { editableAlbumFields, publicationError, validateImage, type Album } from "@/lib/albums";

describe("publicação de álbuns",()=>{
  it("não permite publicar antes de enviar fotografias",()=>expect(publicationError(0)).toBe("Adicione pelo menos uma foto antes de publicar."));
  it("permite publicar um álbum com fotografias",()=>expect(publicationError(2)).toBeNull());
});
describe("fotografias enviadas",()=>{
  it("aceita fotografias JPG dentro do limite",()=>expect(()=>validateImage({type:"image/jpeg",size:1024})).not.toThrow());
  it("recusa arquivos que não são fotografias",()=>expect(()=>validateImage({type:"text/html",size:1024})).toThrow("Use imagens JPG, PNG ou WebP."));
  it("recusa uma foto maior que 25 MB",()=>expect(()=>validateImage({type:"image/jpeg",size:25*1024*1024+1})).toThrow("25 MB"));
});

describe("edição de álbum",()=>{it("salvar os dados da partida não sobrescreve a capa nem a contagem de fotos",()=>{const album:Album={id:"a",title:"Partida",home_team:"Time 1",away_team:"Time 2",championship:"Copa",match_date:"2026-12-23",match_time:"15:00",description:"",status:"draft",photo_count:3,cover_path:"a/foto.jpg",created_at:"",updated_at:"",published_at:null};const input=editableAlbumFields(album);expect(input).not.toHaveProperty("photo_count");expect(input).not.toHaveProperty("cover_path");expect(input.home_team).toBe("Time 1");});});
