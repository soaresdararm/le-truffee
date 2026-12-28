"use client";
import Link from "next/link";
import { useEffect, useState, useRef, type FormEvent } from "react";
import { activate } from "../actions";

export default function Invitation() {
  const tokens = useRef<URLSearchParams | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [valid, setValid] = useState(false);
  useEffect(() => {
    if (tokens.current) return;
    const params = new URLSearchParams(location.hash.slice(1));
    tokens.current = params;
    history.replaceState(null, "", location.pathname);
    // O fragmento do convite só está disponível após a hidratação.
    if (params.has("access_token") && params.has("refresh_token"))
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza o formulário com o fragmento removido da URL
      setValid(true);
    else if (params.has("error"))
      setError("Link inválido ou expirado. Solicite um novo convite.");
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("repeat")) {
      setError("As senhas precisam ser iguais.");
      return;
    }
    setPending(true);
    try {
      let token;
      if (!valid) {
        const link = URL.parse(String(form.get("invite")));
        if (
          link?.searchParams.get("type") !== "invite" ||
          !link.searchParams.get("token")
        ) {
          setError("Copie o endereço do botão de convite no e-mail.");
          return;
        }
        token = link.searchParams.get("token")!;
      }
      const result = await activate(
        tokens.current!.get("access_token")!,
        tokens.current!.get("refresh_token")!,
        String(form.get("password")),
        token,
      );
      if (result) setError(result);
      else window.location.replace("/admin");
    } catch {
      setError("Não foi possível salvar. Tente novamente.");
    } finally {
      setPending(false);
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center px-4">
      <form
        onSubmit={submit}
        className="grid w-full max-w-sm gap-5 rounded-3xl border border-line bg-white p-8"
      >
        <h1 className="font-serif text-3xl text-forest">Defina sua senha</h1>
        {!valid && (
          <label>
            Link do convite do Supabase
            <input
              className="mt-2 w-full rounded-xl border border-sage p-3"
              name="invite"
              type="url"
              autoComplete="off"
              required
            />
            <span className="mt-2 block text-sm text-muted">
              Copie o endereço do botão de convite recebido por e-mail e cole
              aqui, sem abrir o link.
            </span>
          </label>
        )}
        <label>
          Nova senha (mínimo de 10 caracteres)
          <input
            className="mt-2 w-full rounded-xl border border-sage p-3"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={10}
            required
          />
        </label>
        <label>
          Confirme a senha
          <input
            className="mt-2 w-full rounded-xl border border-sage p-3"
            name="repeat"
            type="password"
            autoComplete="new-password"
            minLength={10}
            required
          />
        </label>
        <button
          disabled={pending}
          className="cursor-pointer rounded-full bg-forest p-3 font-bold text-white"
        >
          {pending ? "Salvando…" : "Salvar e entrar"}
        </button>
        {error && <p role="alert">{error}</p>}
        <Link href="/admin/login" className="text-forest underline">
          Voltar ao login
        </Link>
      </form>
    </main>
  );
}
