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
      <aside className="mb-6 grid items-center gap-3 self-start rounded-3xl bg-forest-deep px-3 py-5 text-center text-white tablet:px-5 desktop:sticky desktop:top-8 desktop:text-left">
        <Link href="/" className="font-serif text-3xl italic">
          Le Truffée
        </Link>
        <nav className="mx-auto grid w-full max-w-lg grid-cols-3 gap-2 tablet:gap-4 desktop:grid-cols-1 desktop:gap-2 desktop:py-5">
          {links.map(([slug, label]) => (
            <Link
              key={slug}
              href={slug ? "/admin/" + slug : "/admin"}
              aria-current={page === slug ? "page" : undefined}
              className="flex min-h-11 items-center justify-center rounded-xl px-1 text-[13px] hover:bg-forest aria-[current=page]:bg-sage-light aria-[current=page]:text-forest-deep tablet:text-sm desktop:justify-start desktop:px-3"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center justify-center gap-5 border-t border-white/20 pt-2 text-sm desktop:justify-between desktop:gap-2">
          <Link href="/" className="rounded-xl px-3 py-3 hover:bg-forest">
            Ver loja ↗
          </Link>
          <form action={logout}>
            <button className="rounded-xl px-3 py-3 hover:bg-forest">
              Sair
            </button>
          </form>
        </div>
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
                  className="flex min-w-0 flex-col gap-4 overflow-hidden rounded-2xl border border-line bg-white tablet:flex-row tablet:items-center tablet:p-5"
                >
                  <img
                    className="aspect-[16/9] w-full object-cover tablet:size-16 tablet:rounded-xl"
                    alt=""
                    src={p.image}
                  />
                  <div className="min-w-0 wrap-anywhere px-4 tablet:flex-1 tablet:px-0">
                    <h2 className="text-lg font-bold">{p.name}</h2>
                    <p className="my-2 text-sm leading-relaxed text-muted tablet:hidden">
                      {p.description}
                    </p>
                    <p className="text-sm text-muted">
                      {p.category} · {money(p.price)}
                    </p>
                    <span className="block text-right text-sm font-bold text-forest tablet:text-left">
                      {p.is_published ? "Publicado" : "Rascunho"}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 items-center gap-1 border-t border-line p-3 text-center text-sm font-bold text-forest tablet:flex tablet:gap-4 tablet:border-0 tablet:p-0">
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
                      className="rounded-full bg-sage-light py-3 tablet:px-4"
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
