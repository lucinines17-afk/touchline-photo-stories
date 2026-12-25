export async function deliverFile(blob: Blob, filename: string): Promise<void> {
  const file=new File([blob],filename,{type:blob.type});
  if(matchMedia("(pointer: coarse)").matches && navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file],title:filename});return;}catch(e){if(e instanceof DOMException && e.name==="AbortError")return;}
  }
  const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download=filename;link.rel="noopener";document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
