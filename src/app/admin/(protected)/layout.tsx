import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";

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
    <div className="min-h-dvh bg-neutral-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <nav className="flex gap-4 text-sm font-medium text-neutral-600">
            <Link href="/admin">Registos</Link>
            <Link href="/admin/locais">Locais</Link>
            <Link href="/admin/funcionarios">Funcionários</Link>
            <Link href="/admin/extrato">Extrato</Link>
            <Link href="/admin/pendencias" className="flex items-center gap-1">
              Pendências
              {!!pendenciasCount && (
                <span className="rounded-full bg-red-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                  {pendenciasCount}
                </span>
              )}
            </Link>
          </nav>
          <div className="flex items-center gap-3 text-sm text-neutral-500">
            <span>{profile.nome}</span>
            <form action={logout}>
              <button type="submit" className="underline">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
