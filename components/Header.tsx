"use client";
import { useCart } from "./CartProvider";
export default function Header() {
  const { count, dialog } = useCart();
  const open = () => dialog.current?.showModal();
  return (
    <>
      <svg className="hidden" xmlns="http://www.w3.org/2000/svg">
        <symbol id="bag" viewBox="0 0 24 24">
          <path d="M4 7h16l1 14H3L4 7Zm4 3V6a4 4 0 0 1 8 0v4" />
        </symbol>
        <symbol id="leaf" viewBox="0 0 60 40">
          <path d="M57 32Q30 29 9 9M29 23Q16 26 5 18Q16 16 29 23M39 27Q24 17 25 5Q36 13 39 27M51 31Q37 38 26 32Q38 27 51 31M51 30Q41 21 42 13Q50 17 51 30" />
          <circle cx="8" cy="8" r="3" />
        </symbol>
      </svg>
      <header className="motion-safe:animate-fade sticky top-0 z-2 border-b border-copper bg-sage">
        <div className="mx-auto grid h-[78px] w-[91%] max-w-[1120px] grid-cols-[1fr_auto_1fr] items-center text-espresso tablet:h-[98px]">
          <a
            className="inline-flex items-center gap-[9px] justify-self-start text-[14px]"
            href="https://www.instagram.com/le.truffee/"
            target="_blank"
            rel="noopener"
            aria-label="Instagram da Le Truffée"
          >
            <svg
              className="fill-none stroke-current stroke-[1.65] [stroke-linecap:round] [stroke-linejoin:round] size-[21px]"
              viewBox="0 0 24 24"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4.3" />
              <circle cx="17.5" cy="6.6" r=".6" />
            </svg>
            <span className="hidden tablet:inline">@le.truffee</span>
          </a>
          <div className="text-center font-serif text-[30px] italic tracking-[-2px] tablet:text-[38px]">
            Le Truffée
            <small className="mt-1 block pl-1 font-sans text-[8px] tracking-[4px] not-italic tablet:text-[10px]">
              CHOCOLATERIA
            </small>
          </div>
          <button
            className="inline-flex cursor-pointer items-center justify-self-end gap-[5px] rounded-full bg-cream text-forest p-2 text-[14px] font-bold transition-colors hover:bg-sage-hover tablet:gap-[9px] tablet:px-[15px] tablet:py-[11px]"
            id="openCart"
            onClick={open}
          >
            <svg className="fill-none stroke-current stroke-[1.65] [stroke-linecap:round] [stroke-linejoin:round] size-[21px]">
              <use href="#bag" />
            </svg>
            <span className="hidden tablet:inline">Carrinho</span>
            <b
              className="motion-safe:animate-pop min-w-[22px] rounded-full bg-forest p-1 text-[12px] text-white"
              key={count}
              id="count"
            >
              {count}
            </b>
          </button>
        </div>
      </header>
    </>
  );
}
