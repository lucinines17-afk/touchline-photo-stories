import { describe, expect, it } from "vitest";
import { publicationError, validateImage } from "@/lib/albums";

describe("publicação de álbuns",()=>{
  it("não permite publicar antes de enviar fotografias",()=>expect(publicationError(0)).toBe("Adicione pelo menos uma foto antes de publicar."));
  it("permite publicar um álbum com fotografias",()=>expect(publicationError(2)).toBeNull());
});
describe("fotografias enviadas",()=>{
  it("aceita fotografias JPG dentro do limite",()=>expect(()=>validateImage({type:"image/jpeg",size:1024})).not.toThrow());
  it("recusa arquivos que não são fotografias",()=>expect(()=>validateImage({type:"text/html",size:1024})).toThrow("Use imagens JPG, PNG ou WebP."));
  it("recusa uma foto maior que 25 MB",()=>expect(()=>validateImage({type:"image/jpeg",size:25*1024*1024+1})).toThrow("25 MB"));
});
