import QuantityControls from "./QuantityControls";
import { money } from "../app/money";
import type { Product } from "../app/catalogo";
export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="motion-safe:animate-rise motion-safe:nth-[3n+2]:[animation-delay:65ms] motion-safe:nth-[3n]:[animation-delay:130ms] motion-safe:transition-[translate,box-shadow] motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:shadow-lg flex flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_3px_16px_#263f3010]">
      <img
        className={`aspect-[1.43] w-full object-cover ${product.image === "/fotos/alfajor.webp" ? "object-[50%_65%]" : ""}`}
        src={product.image}
        alt={product.name}
      />
      <div className="flex flex-1 flex-col p-5 tablet:p-4 desktop:p-[22px]">
        <h2 className="font-serif text-[26px] tracking-[-0.65px]">
          {product.name}
        </h2>
        <p className="mt-[9px] mb-[22px] leading-[1.55] text-muted">
          {product.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-1.5">
          <strong className="text-[20px] text-forest">
            {money(product.price)}
          </strong>
          <QuantityControls product={product} />
        </div>
      </div>
    </article>
  );
}
