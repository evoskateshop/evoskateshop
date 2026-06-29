import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LayoutDashboard, ShoppingCart, Archive, Receipt, Settings, LogOut } from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isDummy = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").includes("dummy-project-id");
  let userEmail = "admin@evolutionskateshop.com.br";

  if (!isDummy) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Middleware covers this, but layout validation provides a second layer
    if (!user) {
      redirect("/admin/login");
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    if (!profile || !profile.is_admin) {
      redirect("/admin/login?error=unauthorized");
    }
    userEmail = user.email || "";
  }

  const sidebarLinks = [
    { href: "/admin/dashboard", label: "Painel Principal", icon: LayoutDashboard },
    { href: "/admin/produtos", label: "Produtos", icon: Archive },
    { href: "/admin/estoque", label: "Movimentações Estoque", icon: Archive },
    { href: "/admin/pedidos", label: "Pedidos e Caixa", icon: Receipt },
    { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-black text-white selection:bg-green-500 selection:text-black font-mono text-xs">
      {/* Sidebar navigation */}
      <aside className="w-64 border-e border-zinc-900 bg-zinc-950 flex flex-col justify-between p-6 shrink-0 h-full">
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <span className="font-display text-lg font-black tracking-tighter text-white">
              EVOLUTION<span className="text-green-500 font-mono font-normal">.OS</span>
            </span>
          </Link>

          {/* Nav list */}
          <nav className="flex flex-col gap-1">
            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className="flex items-center gap-3 px-3 py-2 rounded text-zinc-400 hover:text-green-400 hover:bg-zinc-900 transition-colors"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile and logout */}
        <div className="flex flex-col gap-4 border-t border-zinc-900 pt-4">
          <div className="flex flex-col gap-1 min-w-0">
            <span className="text-[10px] text-zinc-600 uppercase">Administrador</span>
            <span className="text-[11px] text-zinc-400 truncate">{userEmail}</span>
          </div>
          
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="flex w-full items-center gap-3 px-3 py-2 rounded text-zinc-600 hover:text-red-500 hover:bg-zinc-900/50 transition-colors text-left"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sair da Nave</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main dashboard content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-black p-8">
        {children}
      </main>
    </div>
  );
}
