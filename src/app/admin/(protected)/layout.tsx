import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/app/login/actions";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAdmin();

  return (
    <div className="min-h-dvh bg-neutral-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <nav className="flex gap-4 text-sm font-medium text-neutral-600">
            <Link href="/admin">Registos</Link>
            <Link href="/admin/locais">Locais</Link>
            <Link href="/admin/funcionarios">Funcionários</Link>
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
