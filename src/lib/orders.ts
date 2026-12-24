import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { signPhotos } from "@/lib/albums";

export const PHOTO_PRICE_CENTS = 1200;

export type OrderStatus =
  | "waiting_payment"
  | "under_review"
  | "payment_approved"
  | "payment_rejected";

export const orderStatusLabels: Record<OrderStatus, string> = {
  waiting_payment: "Aguardando pagamento",
  under_review: "Em análise",
  payment_approved: "Pagamento aprovado",
  payment_rejected: "Pagamento recusado",
};

export type CartItem = {
  id: string;
  photoId: string;
  albumId: string;
  albumTitle: string;
  filename: string;
  src: string;
  unitPriceCents: number;
};

export type Order = {
  id: string;
  orderNumber: number;
  userId: string;
  fullName: string;
  cpf: string;
  phone: string;
  status: OrderStatus;
  pixKey: string;
  totalCents: number;
  photoCount: number;
  createdAt: string;
};

export type OrderItem = {
  id: string;
  photoId: string;
  albumId: string;
  originalPath: string;
  previewPath: string;
  filename: string;
  albumTitle: string;
  unitPriceCents: number;
  src: string;
};

export type OrderWithItems = Order & { items: OrderItem[] };

export function formatPrice(cents: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

export function formatOrderNumber(orderNumber: number) {
  return `#${String(orderNumber).padStart(6, "0")}`;
}

export function formatCpf(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 10) {
    return digits.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3");
  }
  return digits.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3");
}

export function isValidCpf(value: string) {
  const cpf = value.replace(/\D/g, "");
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  const digit = (length: number) => {
    let sum = 0;
    for (let index = 0; index < length; index += 1) {
      sum += Number(cpf[index]) * (length + 1 - index);
    }
    const result = (sum * 10) % 11;
    return result === 10 ? 0 : result;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

export function isValidPhone(value: string) {
  return /^[0-9]{10,11}$/.test(value.replace(/\D/g, ""));
}

async function fetchCart(): Promise<CartItem[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: cart, error: cartError } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (cartError) throw cartError;
  if (!cart) return [];

  const { data: items, error: itemsError } = await supabase
    .from("cart_items")
    .select("id, photo_id")
    .eq("cart_id", cart.id)
    .order("created_at", { ascending: true });
  if (itemsError) throw itemsError;
  if (!items.length) return [];

  const photoIds = items.map((item) => item.photo_id);
  const { data: photos, error: photosError } = await supabase
    .from("album_photos")
    .select("id, album_id, storage_path, filename")
    .in("id", photoIds);
  if (photosError) throw photosError;
  if (!photos.length) return [];

  const signedPhotos = await signPhotos(photos);
  const albumIds = [...new Set(photos.map((photo) => photo.album_id))];
  const { data: albums, error: albumsError } = await supabase
    .from("albums")
    .select("id, title")
    .in("id", albumIds);
  if (albumsError) throw albumsError;
  const albumsById = new Map(albums.map((album) => [album.id, album.title]));
  const photosById = new Map(signedPhotos.map((photo) => [photo.id, photo]));

  return items.flatMap((item) => {
    const photo = photosById.get(item.photo_id);
    if (!photo) return [];
    return [{
      id: item.id,
      photoId: photo.id,
      albumId: photo.album_id,
      albumTitle: albumsById.get(photo.album_id) ?? "Álbum",
      filename: photo.filename,
      src: photo.src,
      unitPriceCents: PHOTO_PRICE_CENTS,
    }];
  });
}

export const cartOptions = () =>
  queryOptions({
    queryKey: ["cart"],
    queryFn: fetchCart,
    staleTime: 10_000,
  });

function mapOrder(row: {
  id: string;
  order_number: number;
  user_id: string;
  full_name: string;
  cpf: string;
  phone: string;
  status: OrderStatus;
  pix_key_snapshot: string;
  total_cents: number;
  photo_count: number;
  created_at: string;
}): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    fullName: row.full_name,
    cpf: row.cpf,
    phone: row.phone,
    status: row.status,
    pixKey: row.pix_key_snapshot,
    totalCents: row.total_cents,
    photoCount: row.photo_count,
    createdAt: row.created_at,
  };
}

async function fetchOrders(admin: boolean): Promise<Order[]> {
  const rows = [];
  let from = 0;
  const pageSize = 100;
  while (true) {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < pageSize) break;
    from += data.length;
  }
  return rows.map(mapOrder);
}

export const myOrdersOptions = () =>
  queryOptions({ queryKey: ["orders", "mine"], queryFn: () => fetchOrders(false) });

export const adminOrdersOptions = () =>
  queryOptions({ queryKey: ["orders", "admin"], queryFn: () => fetchOrders(true) });

async function fetchOrder(id: string): Promise<OrderWithItems> {
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();
  if (orderError) throw orderError;
  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("*")
    .eq("order_id", id)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (itemsError) throw itemsError;
  const signedItems = await signPhotos(items.map((item) => ({
    ...item,
    storage_path: item.preview_path,
  })));
  return {
    ...mapOrder(order),
    items: signedItems.map((item) => ({
      id: item.id,
      photoId: item.photo_id,
      albumId: item.album_id,
      originalPath: item.original_path,
      previewPath: item.preview_path,
      filename: item.filename,
      albumTitle: item.album_title,
      unitPriceCents: item.unit_price_cents,
      src: item.src,
    })),
  };
}

export const orderOptions = (id: string) =>
  queryOptions({ queryKey: ["orders", "detail", id], queryFn: () => fetchOrder(id) });

export const pixKeyOptions = () =>
  queryOptions({
    queryKey: ["site-settings", "pix-key"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("pix_key")
        .eq("id", 1)
        .single();
      if (error) throw error;
      return data.pix_key;
    },
  });

export async function savePixKey(pixKey: string) {
  const { error } = await supabase
    .from("site_settings")
    .update({ pix_key: pixKey.trim(), updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) throw error;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const { error } = await supabase
    .from("orders")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}
