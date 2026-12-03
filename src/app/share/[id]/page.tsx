import React, { Suspense } from "react";
import { ShareViewClient } from "@/components/ShareViewClient";

export default async function SharedWishlistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="card-surface h-52 animate-pulse" />
        </div>
      }
    >
      <ShareViewClient slug={decodeURIComponent(id)} />
    </Suspense>
  );
}
