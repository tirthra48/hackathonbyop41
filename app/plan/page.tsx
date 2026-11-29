import { Suspense } from "react";
import PlanApp from "@/components/plan/PlanApp";

export const metadata = { title: "Plan your trip" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status" className="p-10 text-center text-muted">Loading…</p>}>
      <PlanApp />
    </Suspense>
  );
}
