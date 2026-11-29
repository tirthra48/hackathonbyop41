import { Suspense } from "react";
import TripView from "./TripView";

export const metadata = { title: "Shared trip plan" };

export default function Page() {
  return (
    <Suspense fallback={<p role="status" className="p-10 text-center text-muted">Loading plan…</p>}>
      <TripView />
    </Suspense>
  );
}
