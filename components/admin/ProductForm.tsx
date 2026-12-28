import { useState, useEffect, type FormEvent } from "react";
import Link from "next/link";
import { money } from "../../app/money";
import type { AdminProduct, Category } from "../../lib/store";

const input =
  "mt-2 w-full rounded-xl border border-sage p-3 text-base font-normal";
async function compress(file: File) {
  const image = await createImageBitmap(file);
  const ratio = Math.min(1, 1600 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * ratio);
  canvas.height = Math.round(image.height * ratio);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob && blob.size < 4000000 ? resolve(blob) : reject()),
      "image/webp",
      0.88,
    ),
  );
}
export default function ProductForm({
  categories,
  product,
  run,
}: {
  categories: Category[];
  product?: AdminProduct;
  run: (form: FormData) => Promise<void>;
}) {
  const [price, setPrice] = useState(product?.price ?? 0);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [processing, setProcessing] = useState(false);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  if (!categories.length)
    return (
      <Link href="/admin/categorias" className="underline">
        Cadastre uma categoria primeiro.
      </Link>
    );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!price) {
      setMessage("Informe o valor do produto.");
      return;
    }
    data.set("price", String(price));
    data.set("action", "product");
    const file = data.get("photo");
    setProcessing(true);
    setMessage("");
    try {
      if (file instanceof File && file.size > 3500000)
        data.set("photo", await compress(file), "produto.webp");
      await run(data);
    } catch {
      setMessage("A imagem não pôde ser processada. Tente outra foto.");
    } finally {
      setProcessing(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      className="grid min-w-0 gap-5 rounded-2xl border border-line bg-white p-5 font-bold"
    >
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <label>
        Nome do produto
        <input
          className={input}
          required
          name="name"
          defaultValue={product?.name}
          maxLength={120}
        />
      </label>
      <label>
        Categoria
        <select
          className={input}
          name="category"
          required
          defaultValue={product?.category_id ?? ""}
        >
          <option value="" disabled>
            Selecione
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Descrição
        <textarea
          className={input}
          required
          name="description"
          rows={4}
          maxLength={1200}
          defaultValue={product?.description}
        />
      </label>
      <label>
        Valor
        <input
          className={input}
          inputMode="numeric"
          value={money(price)}
          onChange={(e) =>
            setPrice(
              Number(
                e.target.value
                  .replace(/\D/g, "")
                  .replace(/^0+/, "")
                  .slice(0, 9),
              ),
            )
          }
        />
      </label>
      <label>
        Foto · JPG, PNG ou WebP até 5 MB
        <input
          className={input}
          type="file"
          name="photo"
          required={!product}
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            const invalid =
              file &&
              (file.size > 5242880 ||
                !["image/jpeg", "image/png", "image/webp"].includes(file.type));
            if (invalid) e.target.value = "";
            setMessage(invalid ? "Use JPG, PNG ou WebP de até 5 MB." : "");
            setPreview(file && !invalid ? URL.createObjectURL(file) : "");
          }}
        />
      </label>
      {(preview || product) && (
        <img
          src={preview || product?.image}
          alt="Prévia do produto"
          className="max-h-60 max-w-full rounded-xl object-contain"
        />
      )}
      <label>
        <input
          name="published"
          type="checkbox"
          className="mr-2 size-5 accent-forest"
          defaultChecked={product?.is_published}
        />
        Publicado no catálogo
      </label>
      {message && (
        <p role="alert" className="text-red-800">
          {message}
        </p>
      )}
      <div className="flex items-center gap-6">
        <button
          disabled={processing}
          className="rounded-full bg-forest px-5 py-3 text-white"
        >
          Salvar produto
        </button>
        <Link href="/admin/produtos">Cancelar</Link>
      </div>
    </form>
  );
}
