import { loginAdmin } from "./actions";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-neutral-50 px-4">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow">
        <h1 className="mb-1 text-xl font-semibold text-neutral-900">
          Administração — Registo de Ponto
        </h1>
        <p className="mb-6 text-sm text-neutral-500">
          Acesso restrito a administradores.
        </p>

        {erro && (
          <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
            {erro}
          </p>
        )}

        <form action={loginAdmin} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm text-neutral-700">
            E-mail
            <input
              type="email"
              name="email"
              required
              className="rounded border border-neutral-300 px-3 py-2 text-base"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-neutral-700">
            Senha
            <input
              type="password"
              name="password"
              required
              className="rounded border border-neutral-300 px-3 py-2 text-base"
            />
          </label>

          <button
            type="submit"
            className="mt-2 rounded bg-neutral-900 px-4 py-2 text-base font-medium text-white"
          >
            Entrar
          </button>
        </form>
      </div>
    </main>
  );
}
