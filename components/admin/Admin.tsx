"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { logout, save } from "../../app/admin/actions";
import { money } from "../../app/money";
import type { AdminProduct, Category } from "../../lib/store";
import ProductForm from "./ProductForm";

const primary =
  "inline-flex items-center justify-center rounded-full bg-forest px-5 py-3 text-white font-bold hover:bg-forest-deep";
const panel = "rounded-2xl border border-line bg-white p-5";
const input = "min-w-0 rounded-xl border border-sage bg-white p-3 text-base";
const links = [
  ["", "Visão geral"],
  ["produtos", "Produtos"],
  ["categorias", "Categorias"],
];
export default function Admin({
  products,
  categories,
  page = "",
  id,
}: {
  products: AdminProduct[];
  categories: Category[];
  page?: string;
  id?: string;
}) {
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const active = products.filter((p) => p.is_published).length;
  const rows = products.filter((p) =>
    (p.name + " " + p.category)
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  async function run(form: FormData) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const error = await save(form);
      if (error) {
        setNotice(error);
        return;
      }
      setNotice("Alterações salvas.");
      if (form.get("action") === "product") router.push("/admin/produtos");
      else router.refresh();
    } catch {
      setNotice("Falha ao salvar. Verifique a conexão e tente de novo.");
    } finally {
      setBusy(false);
    }
  }
  function command(action: string, id: string, name: string, publish = false) {
    if (
      action.startsWith("remove") &&
      !confirm("Excluir “" + name + "”? Esta ação é permanente.")
    )
      return;
    const data = new FormData();
    data.set("action", action);
    data.set("id", id);
    if (publish) data.set("published", "on");
    void run(data);
  }
  function category(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    values.set("action", "category");
    void run(values);
  }
  return (
    <div className="mx-auto max-w-7xl gap-8 p-4 text-cocoa desktop:grid desktop:grid-cols-[230px_1fr] desktop:p-8 [&_button]:cursor-pointer [&_button:disabled]:opacity-50">
      <aside className="mb-6 flex flex-wrap items-center gap-3 self-start rounded-3xl bg-forest-deep p-5 text-white desktop:sticky desktop:top-8 desktop:grid">
        <Link href="/" className="mr-auto font-serif text-3xl italic">
          Le Truffée
        </Link>
        <Link href="/" className="text-sm underline">
          Ver loja ↗
        </Link>
        <nav className="flex w-full flex-wrap gap-1 desktop:grid desktop:py-5">
          {links.map(([slug, label]) => (
            <Link
              key={slug}
              href={slug ? "/admin/" + slug : "/admin"}
              aria-current={page === slug ? "page" : undefined}
              className="rounded-xl px-3 py-3 text-sm hover:bg-forest aria-[current=page]:bg-sage-light aria-[current=page]:text-forest-deep"
            >
              {label}
            </Link>
          ))}
        </nav>
        <form action={logout}>
          <button className="p-2 text-sm">Sair</button>
        </form>
      </aside>
      <main className="min-w-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-4xl">
            {id
              ? id === "novo"
                ? "Novo produto"
                : "Editar produto"
              : links.find(([slug]) => slug === page)?.[1]}
          </h1>
          {!id && page !== "categorias" && (
            <Link href="/admin/produtos/novo" className={primary}>
              + Novo produto
            </Link>
          )}
        </div>
        {page === "" && (
          <div className="mb-6 grid gap-3 tablet:grid-cols-3">
            {[
              ["Publicados", active],
              ["Rascunhos", products.length - active],
              ["Categorias", categories.length],
            ].map(([label, value]) => (
              <div className={panel} key={label}>
                <p className="text-muted">{label}</p>
                <b className="font-serif text-4xl text-forest">{value}</b>
              </div>
            ))}
          </div>
        )}
        {(notice || busy) && (
          <p
            role="status"
            className="sticky top-2 z-10 mb-4 rounded-xl bg-sage-light p-3 text-forest-deep"
          >
            {busy ? "Salvando…" : notice}
          </p>
        )}
        <fieldset disabled={busy} className="grid min-w-0 gap-3">
          {page === "categorias" ? (
            <>
              {[{ id: "", name: "" }, ...categories].map((c) => (
                <form
                  onSubmit={category}
                  key={c.id + c.name + categories.length}
                  className={panel + " flex flex-wrap items-center gap-3"}
                >
                  <input type="hidden" name="id" value={c.id} />
                  <input
                    className={input + " w-full flex-auto tablet:w-auto"}
                    name="name"
                    required
                    maxLength={80}
                    aria-label={c.name || "Nova categoria"}
                    defaultValue={c.name}
                    placeholder="Nome da categoria"
                  />
                  <button className={primary}>
                    {c.id ? "Salvar" : "Adicionar categoria"}
                  </button>
                  {c.id && (
                    <button
                      type="button"
                      className="p-2 text-red-800"
                      onClick={() => command("removeCategory", c.id, c.name)}
                    >
                      Excluir
                    </button>
                  )}
                </form>
              ))}
            </>
          ) : id ? (
            <ProductForm
              key={id}
              categories={categories}
              product={products.find((p) => p.id === id)}
              run={run}
            />
          ) : (
            <>
              <input
                type="search"
                className={input}
                placeholder="Buscar produto ou categoria"
                aria-label="Buscar produto ou categoria"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {!rows.length && (
                <p className={panel}>Nenhum produto encontrado.</p>
              )}
              {rows.map((p) => (
                <div
                  key={p.id}
                  className={panel + " flex flex-wrap items-center gap-4"}
                >
                  <img
                    className="size-16 rounded-xl object-cover"
                    alt=""
                    src={p.image}
                  />
                  <div className="min-w-0 flex-1 break-words">
                    <h2 className="text-lg font-bold">{p.name}</h2>
                    <p className="text-sm text-muted">
                      {p.category} · {money(p.price)}
                    </p>
                    <span className="text-sm font-bold text-forest">
                      {p.is_published ? "Publicado" : "Rascunho"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-forest">
                    <Link
                      className="py-3 underline"
                      href={"/admin/produtos/" + p.id}
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() =>
                        command("publish", p.id, p.name, !p.is_published)
                      }
                      className="rounded-full bg-sage-light px-4 py-3"
                    >
                      {p.is_published ? "Ocultar" : "Publicar"}
                    </button>
                    <button
                      className="py-3 text-red-800"
                      onClick={() => command("remove", p.id, p.name)}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </fieldset>
      </main>
    </div>
  );
}
