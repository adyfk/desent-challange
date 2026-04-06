import { Suspense } from "react";

import { SetupPage, SetupPageFallback } from "@/components/setup-page";

export default function SetupRoute() {
  return (
    <Suspense fallback={<SetupPageFallback />}>
      <SetupPage />
    </Suspense>
  );
}
