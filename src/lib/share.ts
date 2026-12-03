import type { Wishlist } from "@/types/wishlist";

export function buildShareUrl(origin: string, wishlist: Wishlist): string {
  return `${origin}/share/${encodeURIComponent(wishlist.shareSlug)}`;
}
