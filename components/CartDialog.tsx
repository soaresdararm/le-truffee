"use client";
import { useCart } from "./CartProvider";
import QuantityControls from "./QuantityControls";
import { money } from "../app/money";
import Link from "next/link";
import { useOrder } from "./useOrder";

export default function CartDialog() {
  const { count, dialog, clearCart } = useCart();
  const { items, total } = useOrder();
  const close = () => dialog.current?.close();

  return (
    <dialog
      className="motion-safe:open:animate-drawer motion-safe:backdrop:animate-fade m-0 ml-auto h-dvh max-h-dvh w-[450px] max-w-full bg-porcelain text-inherit backdrop:bg-forest-deep/45"
      ref={dialog}
      aria-labelledby="heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="flex h-full flex-col p-4 tablet:p-6">
        <div className="flex items-center justify-between gap-1.5 mb-[18px]">
          <h2
            className="font-serif text-[26px] tracking-[-0.65px]"
            id="heading"
          >
            Seu carrinho
          </h2>
          <button
            className="size-10 cursor-pointer rounded-full text-[22px] font-normal transition-colors hover:bg-sage-hover"
            id="closeCart"
            aria-label="Fechar"
            onClick={close}
          >
            ×
          </button>
        </div>
        <div className="flex-1 overflow-auto" id="items">
          {items.length ? (
            items.map((item) => (
              <div
                className="motion-safe:animate-fade group cart-item flex items-center gap-2 border-t border-line py-[18px] tablet:gap-3"
                key={item.id}
              >
                <img
                  className="h-[78px] w-[54px] rounded-xl object-cover tablet:w-[70px]"
                  src={item.image}
                  alt={item.name}
                />
                <div>
                  {item.name}
                  <QuantityControls product={item} />
                </div>
                <b className="ml-auto text-[14px] whitespace-nowrap">
                  {money(item.subtotal)}
                </b>
              </div>
            ))
          ) : (
            <div className="motion-safe:animate-rise flex min-h-full flex-col items-center justify-center px-4 py-6 text-center">
              <div className="mb-5 grid size-24 place-items-center rounded-full bg-sage-light text-forest">
                <svg
                  aria-hidden="true"
                  className="size-14"
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 15h30l2 24a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" />
                  <path d="M17 18v-7a7 7 0 0 1 14 0v7M18 26v1m12-1v1M19 35q5-6 10 0" />
                </svg>
              </div>
              <p
                role="status"
                className="max-w-[280px] font-serif text-[26px] leading-tight text-forest"
              >
                Poxa, seu carrinho está vazio!
              </p>
              <p className="mt-2 mb-6 leading-relaxed text-muted">
                Que tal escolher um doce para alegrar o dia?
              </p>
              <button
                className="inline-flex cursor-pointer items-center justify-center gap-[9px] rounded-full bg-forest font-bold text-white transition-colors hover:bg-forest-deep h-[41px] px-[18px] text-[14px]"
                id="browse"
                onClick={close}
              >
                Ver catálogo
              </button>
            </div>
          )}
        </div>
        {count > 0 && (
          <div id="summary">
            <button
              type="button"
              onClick={clearCart}
              className="mb-1 ml-auto flex h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-[14px] font-bold text-forest transition-colors hover:bg-sage-hover focus-visible:outline-2 focus-visible:outline-forest"
            >
              <svg
                aria-hidden="true"
                className="size-[22px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6h18M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                <path d="M5 6l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7" />
              </svg>
              Limpar carrinho
            </button>
            <div className="flex items-center justify-between gap-1.5 border-t border-line pt-5">
              <strong className="text-[20px] text-forest">Total</strong>
              <strong className="text-[20px] text-forest" id="total">
                {money(total)}
              </strong>
            </div>
            <Link
              className="inline-flex cursor-pointer items-center justify-center gap-[9px] rounded-full bg-forest font-bold text-white transition-colors hover:bg-forest-deep w-full p-4 mt-5"
              id="checkout"
              href="/checkout"
              prefetch
            >
              Continua para finalizar pedido
            </Link>
          </div>
        )}
      </div>
    </dialog>
  );
}
