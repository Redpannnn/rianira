import { Suspense } from "react";
import { WeddingRoot } from "@/components/wedding/wedding-root";

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-[#efe6d6]" />}>
      <WeddingRoot />
    </Suspense>
  );
}
