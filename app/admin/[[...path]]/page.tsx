import { readProducts, requireAdmin } from "../../../lib/store";
import Admin from "../../../components/admin/Admin";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Administração • Le Truffée",
  robots: { index: false },
};
export default async function Panel({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const db = await requireAdmin();
  const { path = [] } = await params;
  const [page, id] = path;
  if (
    path.length > 2 ||
    (page && page !== "produtos" && page !== "categorias") ||
    (id && page !== "produtos")
  )
    notFound();
  const [products, { data: categories, error }] = await Promise.all([
    readProducts(db, true),
    db.from("categories").select("id,name").order("name"),
  ]);
  if (error) throw new Error("Falha ao consultar categorias");
  if (id && id !== "novo" && !products.some((p) => p.id === id)) notFound();
  return (
    <Admin page={page} id={id} categories={categories} products={products} />
  );
}
