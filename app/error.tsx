"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  reset?: () => void;
  unstable_retry?: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const retry = unstable_retry ?? reset;

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-5xl">🧭</p>
      <h1 className="mt-4 font-display text-3xl font-semibold text-ink">
        We lost the trail for a moment
      </h1>
      <p className="mt-2 max-w-md text-ink-soft">
        Something went wrong rendering this page. Your data is safe and the rest
        of Wildscape is still running.
      </p>
      {retry ? (
        <Button className="mt-6" onClick={() => retry()}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
