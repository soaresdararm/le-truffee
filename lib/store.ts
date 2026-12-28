import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Product } from "../app/catalogo";

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key =
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const configured = Boolean(
  url?.startsWith("https://") && key && key !== "[SENSITIVE]",
);

export async function session() {
  const jar = await cookies();
  return createServerClient(url!, key!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          for (const { name, value, options } of values)
            jar.set(name, value, {
              ...options,
              httpOnly: true,
              sameSite: "lax",
              secure: process.env.NODE_ENV === "production",
            });
        } catch {
          /* Server components cannot write refreshed cookies. */
        }
      },
    },
  });
}
export async function allowed(db: SupabaseClient) {
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return false;
  const { data } = await db
    .from("store_admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  return !!data;
}
export async function requireAdmin() {
  if (!configured) redirect("/admin/login");
  const db = await session();
  if (!(await allowed(db))) redirect("/admin/login");
  return db;
}
export type Category = { id: string; name: string };
export type AdminProduct = Product & {
  category_id: string;
  is_published: boolean;
};
export async function readProducts(db: SupabaseClient, admin = false) {
  let query = db
    .from("products")
    .select(
      "id,name,description,price,category_id,is_published,image_path,categories(name)",
    )
    .order("created_at")
    .order("id");
  if (!admin) query = query.eq("is_published", true);
  const { data, error } = await query;
  if (error) throw new Error("Falha ao consultar produtos");
  const paths = data
    .map((p) => p.image_path as string)
    .filter((path) => !path.startsWith("/fotos/"));
  const images = new Map<string, string>();
  if (paths.length) {
    const { data: links, error } = await db.storage
      .from("catalog")
      .createSignedUrls(paths, 86400);
    if (error) throw new Error("Falha ao consultar imagens");
    for (const file of links)
      if (file.path && file.signedUrl) images.set(file.path, file.signedUrl);
  }
  return data.map(({ categories, image_path, ...p }) => ({
    ...p,
    category: (categories as unknown as { name: string }).name,
    image: image_path.startsWith("/fotos/")
      ? image_path
      : (images.get(image_path) ?? "/placeholder.svg"),
  })) as AdminProduct[];
}
export async function publicCatalog() {
  if (!configured) return [];
  const db = createClient(url!, key!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return readProducts(db);
}
