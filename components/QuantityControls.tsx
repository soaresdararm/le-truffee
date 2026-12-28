"use client";
import { useCart } from "./CartProvider";
import type { Product } from "../app/catalogo";
export default function QuantityControls({ product }: { product: Product }) {
  const { cart, change } = useCart();
  const { name, id } = product;
  const quantity = cart[id];
  if (!quantity)
    return (
      <button
        className="inline-flex cursor-pointer items-center justify-center gap-[9px] rounded-full bg-forest font-bold text-white transition-colors motion-safe:active:scale-95 hover:bg-forest-deep h-[41px] px-[18px] text-[14px]"
        onClick={() => change(id, 1)}
        aria-label={`Adicionar ${name}`}
      >
        <span className="text-[22px] font-normal">+</span> Adicionar
      </button>
    );
  return (
    <div className="inline-flex h-[41px] min-w-[118px] items-center justify-between rounded-full bg-sage-light text-[14px] font-bold text-forest group-[.cart-item]:mt-2 group-[.cart-item]:flex group-[.cart-item]:w-[118px]">
      <button
        className="size-10 cursor-pointer rounded-full text-[22px] font-normal transition-colors motion-safe:active:scale-95 hover:bg-sage-hover"
        onClick={() => change(id, -1)}
        aria-label={`Diminuir ${name}`}
      >
        −
      </button>
      <span key={quantity} className="motion-safe:animate-pop">
        {quantity}
      </span>
      <button
        className="size-10 cursor-pointer rounded-full text-[22px] font-normal transition-colors motion-safe:active:scale-95 hover:bg-sage-hover"
        onClick={() => change(id, 1)}
        aria-label={`Aumentar ${name}`}
      >
        +
      </button>
    </div>
  );
}
