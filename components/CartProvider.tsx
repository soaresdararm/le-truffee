"use client";
import {
  createContext,
  useContext,
  useRef,
  useEffect,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { Product } from "../app/catalogo";
type Cart = Record<string, number>;
type CartContextValue = {
  cart: Cart;
  products: Product[];
  error: boolean;
  refresh: () => Promise<boolean>;
  count: number;
  ready: boolean;
  dialog: RefObject<HTMLDialogElement | null>;
  change: (id: string, delta: number) => void;
  clearCart: () => void;
};
const CartContext = createContext<CartContextValue | null>(null);
export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart requires CartProvider");
  return value;
}
function readCart(products: Product[]) {
  const cart: Cart = {};
  try {
    const saved = JSON.parse(localStorage.getItem("truffee") ?? "{}");
    for (const { id } of products) {
      if (Number.isSafeInteger(saved?.[id]) && saved[id] > 0)
        cart[id] = saved[id];
    }
  } catch {
    /* O armazenamento pode estar bloqueado. */
  }
  return cart;
}

export default function CartProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [cart, setCart] = useState<Cart>({});
  const [ready, setReady] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState(false);
  async function refresh() {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (!res.ok) throw Error();
      const latest: Product[] = await res.json();
      const next = ready
        ? Object.fromEntries(
            latest.filter((p) => cart[p.id]).map((p) => [p.id, cart[p.id]]),
          )
        : readCart(latest);
      const changed =
        ready &&
        products.some(
          (p) =>
            cart[p.id] &&
            !latest.some(
              (n) => n.id === p.id && n.price === p.price && n.name === p.name,
            ),
        );
      setProducts(latest);
      if (ready && changed) saveCart(next);
      else setCart(next);
      setError(false);
      setReady(true);
      return changed;
    } catch {
      setError(true);
      setReady(true);
      throw Error("Catálogo indisponível");
    }
  }
  useEffect(() => {
    refresh().catch(() => {});
  }, []);

  const count = Object.values(cart).reduce((sum, n) => sum + n, 0);
  function change(id: string, delta: number) {
    const next = { ...cart, [id]: (cart[id] ?? 0) + delta };
    if (!next[id]) delete next[id];
    saveCart(next);
  }

  function clearCart() {
    saveCart({});
  }

  function saveCart(next: Cart) {
    setCart(next);
    try {
      if (Object.keys(next).length) {
        localStorage.setItem("truffee", JSON.stringify(next));
      } else {
        localStorage.removeItem("truffee");
      }
    } catch {
      /* O carrinho continua disponível em memória. */
    }
  }

  return (
    <CartContext.Provider
      value={{
        products,
        refresh,
        error,
        cart,
        count,
        ready,
        dialog,
        change,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
