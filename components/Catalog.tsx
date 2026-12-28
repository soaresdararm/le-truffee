"use client";
import { useState } from "react";
import { useCart } from "./CartProvider";
import ProductCard from "./ProductCard";
import CategoryFilter from "./CategoryFilter";

export default function Catalog() {
  const [current, setCurrent] = useState("Todos");
  const { products, ready, error } = useCart();
  const categories = ["Todos", ...new Set(products.map((p) => p.category))];

  return (
    <>
      <h1 className="motion-safe:animate-rise motion-safe:[animation-delay:60ms] mt-[30px] mb-5 tablet:mt-11 tablet:mb-6 flex items-center justify-center gap-2.5 tablet:gap-[18px] font-serif text-[clamp(32px,4vw,52px)] tracking-[-1.6px]">
        <svg className="fill-none stroke-current stroke-[1.4] [stroke-linecap:round] [stroke-linejoin:round] h-[42px] w-[33px] text-copper last:-scale-x-100 tablet:w-[53px]">
          <use href="#leaf" />
        </svg>
        Nosso catálogo
        <svg className="fill-none stroke-current stroke-[1.4] [stroke-linecap:round] [stroke-linejoin:round] h-[42px] w-[33px] text-copper last:-scale-x-100 tablet:w-[53px]">
          <use href="#leaf" />
        </svg>
      </h1>
      {products.length ? (
        <CategoryFilter
          categories={categories}
          current={current}
          onSelect={setCurrent}
        />
      ) : (
        <p role="status" className="text-center text-muted">
          {!ready
            ? "Carregando catálogo…"
            : error
              ? "Não foi possível carregar o catálogo. Atualize a página."
              : "Estamos atualizando nosso catálogo. Volte em breve!"}
        </p>
      )}
      <section
        key={current}
        className="grid grid-cols-1 gap-4 tablet:grid-cols-2 desktop:grid-cols-3 desktop:gap-[26px]"
        aria-label="Produtos"
      >
        {products
          .filter((p) => current === "Todos" || p.category === current)
          .map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
      </section>
    </>
  );
}
