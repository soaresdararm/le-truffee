import { useCart } from "./CartProvider";
export function useOrder() {
  const { cart, products } = useCart();
  const items = products
    .filter((p) => cart[p.id])
    .map((p) => ({
      ...p,
      quantity: cart[p.id],
      subtotal: p.price * cart[p.id],
    }));
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  return { items, total };
}
