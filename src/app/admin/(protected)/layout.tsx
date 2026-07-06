import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";
import { Button } from "@/components/ui/button";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAdmin();

  const supabase = await createClient();
  const { count: pendenciasCount } = await supabase
    .from("pendencias_ponto")
    .select("id", { count: "exact", head: true })
    .eq("resolvida", false);

  return (
    <div className="min-h-dvh bg-papel">
      <header className="bg-azul-profundo">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-8">
            <span className="font-display text-sm tracking-wide text-papel">
              JOTA PONTO
            </span>
            <nav className="flex gap-5 text-sm font-medium text-papel/70">
              <Link href="/admin" className="hover:text-papel">
                Registos
              </Link>
              <Link href="/admin/locais" className="hover:text-papel">
                Locais
              </Link>
              <Link href="/admin/funcionarios" className="hover:text-papel">
                Funcionários
              </Link>
              <Link href="/admin/extrato" className="hover:text-papel">
                Extrato
              </Link>
              <Link
                href="/admin/pendencias"
                className="flex items-center gap-1.5 hover:text-papel"
              >
                Pendências
                {!!pendenciasCount && (
                  <span className="rounded-full bg-carimbo-ambar px-1.5 py-0.5 text-xs font-semibold text-papel">
                    {pendenciasCount}
                  </span>
                )}
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm text-papel/70">
            <span>{profile.nome}</span>
            <form action={logout}>
              <Button type="submit" variante="texto" className="text-papel/70 hover:text-papel">
                Sair
              </Button>
            </form>
          </div>
        </div>
        <div className="filete-azulejo" />
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
