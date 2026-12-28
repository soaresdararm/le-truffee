import CartProvider from "../components/CartProvider";
import "./tailwind.css";
export const metadata = { title: "Le Truffée • Catálogo" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-cream font-sans text-[15px] leading-[normal] text-cocoa has-[dialog[open]]:overflow-hidden">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
