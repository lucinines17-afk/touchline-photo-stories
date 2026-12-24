const MAX_PREVIEW_SIZE = 1600;

export async function createWatermarkedPreview(source: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(source);
  try {
    const scale = Math.min(
      1,
      MAX_PREVIEW_SIZE / Math.max(bitmap.width, bitmap.height),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Não foi possível preparar a prévia da fotografia.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const fontSize = Math.max(24, Math.round(canvas.width * 0.038));
    context.save();
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(-Math.PI / 10);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = `600 ${fontSize}px Manrope, Arial, sans-serif`;
    context.fillStyle = "rgba(255,255,255,0.78)";
    context.shadowColor = "rgba(0,0,0,0.32)";
    context.shadowBlur = 8;
    context.fillText("BODART · PRÉVIA", 0, 0);
    context.restore();

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error("Falha ao gerar a prévia.")),
        "image/jpeg",
        0.84,
      );
    });
  } finally {
    bitmap.close();
  }
}
