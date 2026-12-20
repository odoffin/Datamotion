"use client";

import { useProgressHydrated, useStorageHealth } from "@/lib/hooks/use-progress-hydrated";

/** Says plainly when this browser will not keep progress. */
export function StorageNotice() {
  useProgressHydrated();
  const health = useStorageHealth();
  return (
    <div role="status" className="mx-auto w-full max-w-[1280px] px-4 sm:px-8">
      {health === "blocked" && (
        <p className="mb-4 rounded-card bg-paper px-4 py-3 text-base text-ink shadow-sheet">
          Progress can&apos;t be saved in this browser and will reset on reload.
        </p>
      )}
    </div>
  );
}
