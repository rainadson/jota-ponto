import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { campoClasses } from "@/components/ui/campo";
import { loginAdmin } from "./actions";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-azul-lavado px-4">
      <div className="w-full max-w-sm">
        <div className="filete-azulejo rounded-t-card" />
        <Card
          bilhete
          corFundo="var(--color-azul-lavado)"
          className="rounded-t-none p-6 pt-4"
        >
          <h1 className="font-display text-lg tracking-wide text-azul-profundo">
            JOTA PONTO
          </h1>
          <p className="mb-6 text-sm text-tinta/60">
            Administração — acesso restrito a gestores.
          </p>

          {erro && (
            <p className="mb-4 rounded-card bg-carimbo-ambar/10 px-3 py-2 text-sm text-carimbo-ambar">
              {erro}
            </p>
          )}

          <form action={loginAdmin} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 text-sm text-tinta/80">
              E-mail
              <input type="email" name="email" required className={campoClasses} />
            </label>

            <label className="flex flex-col gap-1 text-sm text-tinta/80">
              Senha
              <input
                type="password"
                name="password"
                required
                className={campoClasses}
              />
            </label>

            <Button type="submit" className="mt-2">
              Entrar
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
