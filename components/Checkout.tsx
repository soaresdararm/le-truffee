"use client";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import DeliveryAddress from "./DeliveryAddress";
import { whatsapp } from "../app/catalogo";
import { money } from "../app/money";
import { useOrder } from "./useOrder";
import { useCart } from "./CartProvider";

const deliveryFee = 600;
export default function Checkout() {
  const [delivery, setDelivery] = useState(true);
  const fee = delivery ? deliveryFee : 0;
  const method = delivery ? "Entrega" : "Retirada";
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [valid, setValid] = useState(false);
  const validate = useCallback(() => {
    setValid(formRef.current?.matches(":valid") ?? false);
  }, []);
  const { ready, refresh, error } = useCart();
  const { items, total } = useOrder();
  useEffect(validate, [validate, delivery, items.length]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!items.length || pending || !event.currentTarget.checkValidity())
      return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    try {
      if (await refresh()) {
        setNotice(
          "O preço ou a disponibilidade mudou. Confira o pedido atualizado e confirme novamente.",
        );
        return;
      }
    } catch {
      setNotice("Não foi possível conferir o pedido. Tente novamente.");
      return;
    } finally {
      setPending(false);
    }
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const address = [
      "street",
      "number",
      "extra",
      "district",
      "city",
      "uf",
      "cep",
    ]
      .map(field)
      .filter(Boolean)
      .join(", ");
    const message = [
      "Olá, Le Truffée! Gostaria de fazer o seguinte pedido:",
      "",
      ...items.map(
        (item) => `${item.quantity} x ${item.name} — ${money(item.subtotal)}`,
      ),
      "",
      "Total dos produtos: " + money(total),
      method + ": " + (delivery ? money(fee) : "sem taxa"),
      "Total do pedido: " + money(total + fee),
      "",
      "Nome: " + field("name"),
      ...(delivery ? ["Endereço: " + address] : []),
      "Pagamento: " + field("payment"),
    ].join("\n");
    window.location.assign(
      `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`,
    );
  }
  return (
    <main className="motion-safe:animate-rise mx-auto w-[91%] max-w-[960px] pt-8 pb-[60px]">
      <Link
        className="justify-self-start text-forest underline underline-offset-4"
        href="/"
      >
        ← Voltar ao catálogo
      </Link>
      <h1 className="mt-[30px] mb-5 tablet:mt-11 tablet:mb-6 flex items-center justify-center gap-2.5 tablet:gap-[18px] font-serif text-[clamp(32px,4vw,52px)] tracking-[-1.6px]">
        Finalizar pedido
      </h1>
      {notice && (
        <p role="alert" className="mb-4 rounded-xl bg-sage-light p-4">
          {notice}
        </p>
      )}
      {!ready ? (
        <p className="text-[14px] leading-[1.55] text-muted">
          Carregando carrinho…
        </p>
      ) : !items.length ? (
        <p className="text-[14px] leading-[1.55] text-muted">
          {error
            ? "Falha ao carregar. Atualize a página."
            : "Seu carrinho está vazio. Volte ao catálogo para adicionar produtos."}
        </p>
      ) : (
        <form
          ref={formRef}
          onChange={validate}
          onSubmit={submit}
          className="mx-auto grid max-w-2xl gap-[18px]"
        >
          <section className="grid min-w-0 items-start gap-[18px] rounded-[22px] border border-line bg-white p-[clamp(16px,3vw,32px)]">
            <h2 className="font-serif text-[26px] tracking-[-0.65px] text-forest">
              Dados do pedido
            </h2>
            <label className="grid min-w-0 gap-[7px] font-bold">
              Nome
              <input
                className="w-full min-w-0 rounded-[10px] border border-sage bg-white px-2.5 py-3 text-[16px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                name="name"
                autoComplete="name"
                required
                pattern=".*\S.*"
                maxLength={100}
              />
            </label>
            <fieldset className="grid w-full min-w-0 grid-cols-1 gap-2.5 min-[520px]:grid-cols-2">
              <legend className="mb-2 font-bold">Como deseja receber?</legend>
              <label className="relative flex w-full cursor-pointer items-center justify-center rounded-xl border border-line px-9 py-3 text-center font-bold has-checked:border-current has-checked:bg-sage-light has-checked:text-forest">
                <input
                  className="absolute left-3 size-4 accent-forest"
                  type="radio"
                  name="method"
                  value="delivery"
                  checked={delivery}
                  onChange={() => setDelivery(true)}
                />
                Entrega · {money(deliveryFee)}
              </label>
              <label className="relative flex w-full cursor-pointer items-center justify-center rounded-xl border border-line px-9 py-3 text-center font-bold has-checked:border-current has-checked:bg-sage-light has-checked:text-forest">
                <input
                  className="absolute left-3 size-4 accent-forest"
                  type="radio"
                  name="method"
                  value="pickup"
                  checked={!delivery}
                  onChange={() => setDelivery(false)}
                />
                Retirada · Sem taxa
              </label>
            </fieldset>
            {delivery && (
              <div className="grid gap-[18px] motion-safe:animate-rise">
                <DeliveryAddress onAddressChange={validate} />
              </div>
            )}
            <label className="grid min-w-0 gap-[7px] font-bold">
              Forma de pagamento
              <select
                className="w-full min-w-0 rounded-[10px] border border-sage bg-white px-2.5 py-3 text-[16px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                name="payment"
                required
                defaultValue=""
              >
                <option value="" disabled>
                  Selecione uma opção
                </option>
                <option>Pix</option>
                <option>Dinheiro</option>
                <option>Cartão de crédito</option>
                <option>Cartão de débito</option>
              </select>
            </label>
          </section>
          <aside className="grid min-w-0 items-start gap-[18px] rounded-[22px] border border-line bg-white p-[clamp(16px,3vw,32px)]">
            <h2 className="font-serif text-[26px] tracking-[-0.65px] text-forest">
              Seu pedido
            </h2>
            {items.map((item) => (
              <div
                className="flex items-center justify-between gap-1.5"
                key={item.id}
              >
                <span>
                  {item.quantity} × {item.name}
                </span>
                <b className="whitespace-nowrap">{money(item.subtotal)}</b>
              </div>
            ))}
            <div className="flex items-center justify-between gap-1.5">
              <span>Subtotal</span>
              <b className="whitespace-nowrap">{money(total)}</b>
            </div>
            <div className="flex items-center justify-between gap-1.5">
              <span>{method}</span>
              <b className="whitespace-nowrap">
                {delivery ? money(fee) : "Sem taxa"}
              </b>
            </div>
            <div
              className="flex items-center justify-between gap-1.5 flex-wrap border-t border-line pt-4"
              aria-live="polite"
            >
              <b className="whitespace-nowrap">Total do pedido</b>
              <strong className="whitespace-nowrap text-[18px] text-forest">
                {money(total + fee)}
              </strong>
            </div>
            <Link
              className="justify-self-start text-forest underline underline-offset-4"
              href="/"
            >
              Editar carrinho
            </Link>
            <p className="text-[14px] leading-[1.55] text-muted">
              Ao confirmar, você será direcionado ao WhatsApp para enviar o
              pedido.
            </p>
            <button
              className="inline-flex cursor-pointer items-center justify-center gap-[9px] rounded-full bg-forest font-bold text-white transition-colors enabled:hover:bg-forest-deep disabled:cursor-not-allowed disabled:bg-sage-light disabled:text-muted w-full p-4"
              type="submit"
              disabled={!valid || pending}
              id="checkout"
            >
              {pending ? "Conferindo pedido…" : "Confirme seu pedido"}
            </button>
          </aside>
        </form>
      )}
    </main>
  );
}
