import React, { Suspense } from "react";
import { ShareViewClient } from "@/components/ShareViewClient";

export default function ShareFallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="card-surface h-52 animate-pulse" />
        </div>
      }
    >
      <ShareViewClient slug="shared" />
    </Suspense>
  );
}
