import React from "react";
import { BookOpen, Home, Laptop, Shirt, Sparkles, Tag } from "lucide-react";
import type { WishCategory } from "@/types/wishlist";

export function CategoryIcon({
  category,
  className = "h-7 w-7",
}: {
  category: WishCategory;
  className?: string;
}) {
  switch (category) {
    case "Tecnología":
      return <Laptop className={className} />;
    case "Hogar":
      return <Home className={className} />;
    case "Moda":
      return <Shirt className={className} />;
    case "Libros":
      return <BookOpen className={className} />;
    case "Experiencias":
      return <Sparkles className={className} />;
    default:
      return <Tag className={className} />;
  }
}
