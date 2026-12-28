"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { allowed, configured, session, requireAdmin } from "../../lib/store";
import sharp from "sharp";

export async function activate(
  access_token: string,
  refresh_token: string,
  password: string,
  token_hash?: string,
) {
  if (!configured || typeof password !== "string" || password.length < 10)
    return "Use pelo menos 10 caracteres.";
  const db = await session();
  const { error } = token_hash
    ? await db.auth.verifyOtp({ token_hash, type: "invite" })
    : await db.auth.setSession({ access_token, refresh_token });
  if (error || !(await allowed(db))) {
    await db.auth.signOut({ scope: "local" });
    return "Convite inválido ou expirado.";
  }
  const result = await db.auth.updateUser({ password });
  return result.error
    ? "Não foi possível definir a senha. Tente uma senha diferente."
    : "";
}

export async function login(form: FormData) {
  if (!configured) redirect("/admin/login");
  const db = await session();
  const { error } = await db.auth.signInWithPassword({
    email: String(form.get("email")).trim(),
    password: String(form.get("password")),
  });
  if (error || !(await allowed(db))) {
    if (!error) await db.auth.signOut();
    redirect("/admin/login?erro=1");
  }
  redirect("/admin");
}
export async function logout() {
  const db = await session();
  await db.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export async function save(form: FormData) {
  const db = await requireAdmin();
  const field = (key: string) => String(form.get(key) ?? "").trim();
  const action = field("action"),
    id = field("id"),
    name = field("name");
  const fail = "Não foi possível salvar. Atualize a página e tente novamente.";
  if (action === "category" || action === "removeCategory") {
    if (
      action === "category" &&
      (!name || name.length > 80 || name.toLowerCase() === "todos")
    )
      return "Escolha um nome válido para a categoria.";
    const table = db.from("categories");
    const query =
      action === "removeCategory"
        ? table.delete().eq("id", id)
        : id
          ? table.update({ name }).eq("id", id)
          : table.insert({ name });
    const { error } = await query.select("id").single();
    if (error)
      return error.code === "23503"
        ? "Transfira os produtos para outra categoria antes de excluir."
        : error.code === "23505"
          ? "Esta categoria já existe."
          : fail;
  } else {
    const table = db.from("products");
    const bucket = db.storage.from("catalog");
    const old = id
      ? (await table.select("image_path,updated_at").eq("id", id).single()).data
      : null;
    if (id && !old) return fail;
    const published = field("published") === "on";
    let path = old?.image_path;
    if (action === "product") {
      const price = Number(field("price"));
      const category_id = field("category"),
        description = field("description");
      if (
        !category_id ||
        !name ||
        name.length > 120 ||
        !description ||
        description.length > 1200 ||
        !Number.isSafeInteger(price) ||
        price < 1 ||
        price > 2147483647
      )
        return "Confira os campos e informe um valor positivo.";
      const file = form.get("photo");
      if (file instanceof File && file.size) {
        if (file.size > 5242880) return "O arquivo excede 5 MB.";
        let bytes;
        try {
          const input = sharp(Buffer.from(await file.arrayBuffer()), {
            limitInputPixels: 40000000,
          });
          const meta = await input.metadata();
          if (!["jpeg", "png", "webp"].includes(meta.format))
            return "Use uma imagem JPG, PNG ou WebP.";
          bytes = await input
            .rotate()
            .resize({
              width: 1400,
              height: 1400,
              fit: "inside",
              withoutEnlargement: true,
            })
            .webp({ quality: 87 })
            .toBuffer();
        } catch {
          return "Não foi possível ler a imagem.";
        }
        path = crypto.randomUUID() + ".webp";
        const { error } = await bucket.upload(path, bytes, {
          contentType: "image/webp",
        });
        if (error) return "Falha ao enviar a imagem. Tente novamente.";
      }
      if (!path) return "Selecione uma foto.";
      const row = {
        name,
        price,
        description,
        category_id,
        image_path: path,
        is_published: published,
        updated_at: new Date().toISOString(),
      };
      const query = id
        ? table.update(row).eq("id", id).eq("updated_at", old!.updated_at)
        : table.insert(row);
      const { error } = await query.select("id").single();
      if (error) {
        if (path !== old?.image_path) await bucket.remove([path]);
        return fail;
      }
    } else if (old && (action === "remove" || action === "publish")) {
      const query =
        action === "remove"
          ? table.delete()
          : table.update({
              is_published: published,
              updated_at: new Date().toISOString(),
            });
      const { error } = await query
        .eq("id", id)
        .eq("updated_at", old.updated_at)
        .select("id")
        .single();
      if (error) return fail;
    } else return fail;
    if (
      old &&
      !old.image_path.startsWith("/") &&
      (action === "remove" || path !== old.image_path)
    )
      await bucket.remove([old.image_path]);
  }
  revalidatePath("/admin", "layout");
  return "";
}
