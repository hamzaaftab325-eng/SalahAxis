import { Suspense } from "react";
import { Viewer } from "@/home/viewer";
import "@/home/home.css";
export default function ApiViewer() {
  return (
    <Suspense fallback={<main className="home-wrap">Loading API viewer…</main>}>
      <Viewer />
    </Suspense>
  );
}
