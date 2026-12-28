"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-lg p-10">
      <h1>Não foi possível carregar o painel.</h1>
      <button className="mt-5 cursor-pointer underline" onClick={reset}>
        Tentar novamente
      </button>
    </main>
  );
}
