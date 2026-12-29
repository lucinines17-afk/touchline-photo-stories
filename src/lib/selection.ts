import type { Photo } from "@/data/bodart";

export function countSelectedAndCartPhotos(selected: Pick<Photo, "id">[], cart: { photoId: string }[]) {
  return new Set([...selected.map(photo => photo.id), ...cart.map(item => item.photoId)]).size;
}

export function togglePhotoSelection(current: Record<string, Photo>, photo: Photo) {
  const next = { ...current };
  if (next[photo.id]) {
    delete next[photo.id];
  } else {
    next[photo.id] = photo;
  }
  return next;
}
