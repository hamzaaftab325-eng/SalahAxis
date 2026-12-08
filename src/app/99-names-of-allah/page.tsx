import type { Metadata } from "next";
import { NamesEngine } from "@/engines/names";
import { NamesPage } from "@/asma-ul-husna/names-page";
import "@/asma-ul-husna/names.css";

export const metadata: Metadata = {
  title: "99 Names of Allah (Asma ul Husna) | SalahAxis",
  description:
    "Explore the purpose of studying Asma ul Husna and the SalahAxis approach to source-reviewed Arabic names, transliterations and meanings.",
  alternates: { canonical: "/99-names-of-allah" },
  robots: { index: false, follow: false },
};

export default function AsmaUlHusnaPage() {
  const result = new NamesEngine().all();
  return (
    <NamesPage
      year={new Date().getUTCFullYear()}
      records={result.status === "available" ? result.data : []}
      source={result.status === "available" ? result.source : null}
    />
  );
}
