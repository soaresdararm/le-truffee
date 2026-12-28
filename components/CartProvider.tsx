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

async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const res = await fetch("/api/catalog", { cache: "no-store", signal });
  if (!res.ok) throw Error("Catálogo indisponível");
  return res.json();
}

export default function CartProvider({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [cart, setCart] = useState<Cart>({});
  const [ready, setReady] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState(false);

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

  async function refresh() {
    try {
      const latest = await fetchProducts();
      const changed = products.some(
        (p) =>
          cart[p.id] &&
          !latest.some(
            (n) => n.id === p.id && n.price === p.price && n.name === p.name,
          ),
      );
      setProducts(latest);
      if (changed)
        saveCart(
          Object.fromEntries(
            latest.filter((p) => cart[p.id]).map((p) => [p.id, cart[p.id]]),
          ),
        );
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
    const controller = new AbortController();
    fetchProducts(controller.signal)
      .then((latest) => {
        if (controller.signal.aborted) return;
        setProducts(latest);
        setCart(readCart(latest));
        setReady(true);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError(true);
        setReady(true);
      });
    return () => controller.abort();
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
