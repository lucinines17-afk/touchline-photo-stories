import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isValidCpf, isValidPhone, canDownloadOrder } from "@/lib/orders";

const cartSchema = z.object({
  photoIds: z.array(z.string().uuid()).min(1).max(100),
});

export const addPhotosToCartFn = createServerFn({ method: "POST" })
  .inputValidator(cartSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const photoIds = [...new Set(data.photoIds)];
    const { data: photos, error: photosError } = await context.supabase
      .from("album_photos")
      .select("id, album_id, original_path")
      .in("id", photoIds);
    if (photosError) throw photosError;
    const albumIds = [...new Set(photos.map((photo) => photo.album_id))];
    const { data: albums, error: albumsError } = await context.supabase
      .from("albums")
      .select("id")
      .in("id", albumIds.length ? albumIds : ["00000000-0000-0000-0000-000000000000"])
      .eq("status", "published");
    if (albumsError) throw albumsError;
    const publishedAlbums = new Set(albums.map((album) => album.id));
    const available = photos.filter(
      (photo) => photo.original_path && publishedAlbums.has(photo.album_id),
    );
    if (available.length !== photoIds.length) {
      throw new Error(
        "Algumas fotografias ainda não estão disponíveis para compra. Atualize a galeria e tente novamente.",
      );
    }

    const { data: cart, error: cartError } = await context.supabase
      .from("carts")
      .upsert({ user_id: context.userId }, { onConflict: "user_id" })
      .select("id")
      .single();
    if (cartError) throw cartError;
    const { error } = await context.supabase.from("cart_items").upsert(
      photoIds.map((photoId) => ({ cart_id: cart.id, photo_id: photoId })),
      { onConflict: "cart_id,photo_id", ignoreDuplicates: true },
    );
    if (error) throw error;
    return { added: photoIds.length };
  });

const removeSchema = z.object({ photoId: z.string().uuid() });

export const removePhotoFromCartFn = createServerFn({ method: "POST" })
  .inputValidator(removeSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: cart, error: cartError } = await context.supabase
      .from("carts")
      .select("id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (cartError) throw cartError;
    if (cart) {
      const { error } = await context.supabase
        .from("cart_items")
        .delete()
        .eq("cart_id", cart.id)
        .eq("photo_id", data.photoId);
      if (error) throw error;
    }
    return { removed: true };
  });

export const clearCartFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({}).optional())
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { error } = await context.supabase
      .from("carts")
      .delete()
      .eq("user_id", context.userId);
    if (error) throw error;
    return { cleared: true };
  });

const checkoutSchema = z.object({
  fullName: z.string().trim().min(3, "Informe seu nome completo.").max(120),
  cpf: z.string().refine(isValidCpf, "Informe um CPF válido."),
  phone: z.string().refine(isValidPhone, "Informe um telefone válido com DDD."),
});

export const checkoutCartFn = createServerFn({ method: "POST" })
  .inputValidator(checkoutSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: order, error } = await context.supabase.rpc("create_photo_order", {
      p_full_name: data.fullName,
      p_cpf: data.cpf,
      p_phone: data.phone,
    });
    if (error) throw new Error(error.message);
    return order;
  });

const downloadsSchema = z.object({
  orderId: z.string().uuid(),
  photoId: z.string().uuid().optional(),
});

export const createOrderDownloadsFn = createServerFn({ method: "POST" })
  .inputValidator(downloadsSchema)
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    const { data: order, error: orderError } = await context.supabase
      .from("orders")
      .select("id, status, user_id")
      .eq("id", data.orderId)
      .eq("user_id", context.userId)
      .single();
    if (orderError) throw orderError;
    if (!canDownloadOrder(order.status, order.user_id, context.userId)) {
      throw new Error("Os downloads ficam disponíveis após a aprovação do pagamento.");
    }
    let query = context.supabase
      .from("order_items")
      .select("photo_id, original_path, filename")
      .eq("order_id", data.orderId);
    if (data.photoId) query = query.eq("photo_id", data.photoId);
    const { data: items, error: itemsError } = await query;
    if (itemsError) throw itemsError;
    if (!items.length) throw new Error("Nenhuma fotografia encontrada neste pedido.");
    const files = [];
    for (const item of items) {
        const { data: signed, error } = await context.supabase.storage
          .from("original-photos")
          .createSignedUrl(item.original_path, 60, { download: item.filename });
        if (error) throw error;
        files.push({ photoId: item.photo_id, filename: item.filename, url: signed.signedUrl });
    }
    return { files };
  });
