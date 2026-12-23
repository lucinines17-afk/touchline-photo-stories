import type { Photo } from "@/data/bodart";

export function togglePhotoSelection(current: Record<string, Photo>, photo: Photo) {
  const next = { ...current };
  if (next[photo.id]) {
    delete next[photo.id];
  } else {
    next[photo.id] = photo;
  }
  return next;
}
