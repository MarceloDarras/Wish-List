export type Currency = "CLP" | "USD" | "ARS" | "EUR" | "MXN";

export type WishCategory =
  | "Tecnología"
  | "Hogar"
  | "Moda"
  | "Libros"
  | "Experiencias"
  | "Otros";

export type WishPriority = "alta" | "media" | "baja";

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export interface WishItem {
  id: string;
  title: string;
  price?: number;
  currency: Currency;
  category: WishCategory;
  priority: WishPriority;
  url?: string;
  imageUrl?: string;
  notes?: string;
  reservedBy?: string;
  reservedAt?: string;
  createdAt: string;
}

export interface Wishlist {
  id: string;
  shareSlug: string;
  ownerId: string;
  ownerName: string;
  title: string;
  occasion: string;
  description: string;
  isPublic: boolean;
  isCreated: boolean;
  showReserved: boolean;
  items: WishItem[];
  updatedAt: string;
}

export interface SharedWishlistPayload {
  v: 1;
  id: string;
  s: string;
  n: string;
  t: string;
  o: string;
  d: string;
  u: string;
  i: Array<{
    id: string;
    t: string;
    p?: number;
    c: Currency;
    cat: WishCategory;
    pr: WishPriority;
    url?: string;
    img?: string;
    no?: string;
    rb?: string;
    ra?: string;
    ca: string;
  }>;
}
