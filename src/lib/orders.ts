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

export function canDownloadOrder(status: OrderStatus, ownerId: string, callerId: string) {
  return status === "payment_approved" && ownerId === callerId;
}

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

  const urls = await signPhotos(photos.map(photo => photo.storage_path));
  const albumIds = [...new Set(photos.map((photo) => photo.album_id))];
  const { data: albums, error: albumsError } = await supabase
    .from("albums")
    .select("id, title")
    .in("id", albumIds);
  if (albumsError) throw albumsError;
  const albumsById = new Map(albums.map((album) => [album.id, album.title]));
  const photosById = new Map(photos.map((photo) => [photo.id, photo]));

  return items.flatMap((item) => {
    const photo = photosById.get(item.photo_id);
    if (!photo) return [];
    return [{
      id: item.id,
      photoId: photo.id,
      albumId: photo.album_id,
      albumTitle: albumsById.get(photo.album_id) ?? "Álbum",
      filename: photo.filename,
      src: urls.get(photo.storage_path) ?? "",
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
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Entre na sua conta.");
  const rows = [];
  let from = 0;
  const pageSize = 100;
  while (true) {
    let query = supabase.from("orders").select("*");
    if (!admin) query = query.eq("user_id", user.id);
    const { data, error } = await query
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    rows.push(...data);
    if (!data.length) break;
    from += data.length;
  }
  return rows.map(mapOrder);
}

export const myOrdersOptions = () =>
  queryOptions({ queryKey: ["orders", "mine"], queryFn: () => fetchOrders(false) });

export const adminOrdersOptions = () =>
  queryOptions({ queryKey: ["orders", "admin"], queryFn: () => fetchOrders(true) });


export type FinancialSummary = {
  totalRevenueCents: number;
  monthlyRevenueCents: number;
  salesCount: number;
  photosSold: number;
};

export function getMonthRange(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

function aggregateNumber(data: unknown, key: string) {
  const row = (Array.isArray(data) ? data[0] : data) as Record<string, unknown> | null | undefined;
  const value = row?.[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function buildFinancialSummary(totalData: unknown, monthlyData: unknown, salesCount: number): FinancialSummary {
  return {
    totalRevenueCents: aggregateNumber(totalData, "total_revenue"),
    monthlyRevenueCents: aggregateNumber(monthlyData, "monthly_revenue"),
    salesCount,
    photosSold: aggregateNumber(totalData, "photos_sold"),
  };
}

async function fetchFinancialSummary(): Promise<FinancialSummary> {
  const { start, end } = getMonthRange();
  const [total, monthly, sales] = await Promise.all([
    supabase
      .from("orders")
      .select("total_revenue:total_cents.sum(),photos_sold:photo_count.sum()")
      .eq("status", "payment_approved")
      .maybeSingle(),
    supabase
      .from("orders")
      .select("monthly_revenue:total_cents.sum()")
      .eq("status", "payment_approved")
      .gte("created_at", start)
      .lt("created_at", end)
      .maybeSingle(),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "payment_approved"),
  ]);
  if (total.error) throw total.error;
  if (monthly.error) throw monthly.error;
  if (sales.error) throw sales.error;
  return buildFinancialSummary(total.data, monthly.data, sales.count ?? 0);
}

export const adminFinancialOptions = () =>
  queryOptions({
    queryKey: ["orders", "financial"],
    queryFn: fetchFinancialSummary,
    staleTime: 30_000,
  });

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
  const urls = await signPhotos(items.map(item => item.preview_path));
  return {
    ...mapOrder(order),
    items: items.map((item) => ({
      id: item.id,
      photoId: item.photo_id,
      albumId: item.album_id,
      originalPath: item.original_path,
      previewPath: item.preview_path,
      filename: item.filename,
      albumTitle: item.album_title,
      unitPriceCents: item.unit_price_cents,
      src: urls.get(item.preview_path) ?? "",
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
  if (!pixKey.trim() || pixKey.trim().length > 255) throw new Error("Informe uma chave Pix de até 255 caracteres.");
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
