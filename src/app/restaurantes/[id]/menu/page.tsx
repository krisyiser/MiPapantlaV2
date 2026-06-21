// src/app/restaurantes/[id]/menu/page.tsx
import { fetchBusinesses } from "@/lib/fetchBusinesses";
import { businessInSection } from "@/lib/giros";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import RestaurantMenuClient from "./components/RestaurantMenuClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const all = await fetchBusinesses();
  const restaurantes = all.filter((b) => businessInSection(b, "restaurantes"));
  return restaurantes.map((r) => ({
    id: String(r.id),
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const all = await fetchBusinesses();
  const negocio = all.find((b) => String(b.id) === id && businessInSection(b, "restaurantes"));

  if (!negocio) {
    return {
      title: "Menú no encontrado | Mi Papantla",
    };
  }

  return {
    title: `Menú Digital - ${negocio.nombre} | Mi Papantla`,
    description: `Ordena en línea del menú digital de ${negocio.nombre} en Papantla.`,
  };
}

export default async function RestaurantMenuPage({ params }: PageProps) {
  const { id } = await params;
  const all = await fetchBusinesses();
  const negocio = all.find(
    (b) =>
      String(b.id) === id &&
      businessInSection(b, "restaurantes") &&
      b.menuDigitalActivo !== false
  );

  if (!negocio) {
    notFound();
  }

  return <RestaurantMenuClient business={negocio} />;
}
