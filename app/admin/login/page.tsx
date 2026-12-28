import { login } from "../actions";
import { configured } from "../../../lib/store";
import Link from "next/link";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <form
        action={login}
        className="grid w-full max-w-sm gap-5 rounded-3xl border border-line bg-white p-8 shadow-sm"
      >
        <span className="font-serif text-3xl italic text-forest">
          Le Truffée
        </span>
        <h1 className="font-serif text-2xl">Área administrativa</h1>
        {configured ? (
          <>
            <label>
              E-mail
              <input
                className="mt-2 w-full rounded-xl border border-sage p-3"
                required
                name="email"
                type="email"
                autoComplete="username"
              />
            </label>
            <label>
              Senha
              <input
                className="mt-2 w-full rounded-xl border border-sage p-3"
                type="password"
                name="password"
                autoComplete="current-password"
                required
              />
            </label>
            {erro && (
              <p role="alert">Verifique seus dados e a permissão de acesso.</p>
            )}
            <button className="cursor-pointer rounded-full bg-forest p-3 font-bold text-white">
              Entrar
            </button>
          </>
        ) : (
          <p>O acesso administrativo ainda está em configuração.</p>
        )}
        <Link href="/admin/convite" className="text-forest underline">
          Ativar convite
        </Link>
        <Link className="text-forest underline" href="/">
          Voltar à loja
        </Link>
      </form>
    </main>
  );
}
