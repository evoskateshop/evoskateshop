import { getSiteSettings } from "@/actions/admin";
import { SettingsForm } from "@/components/admin/settings-form";

export const revalidate = 0; // Dynamic configurations page (no cache)

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="flex flex-col gap-8 w-full">
      {/* Page Header */}
      <div className="flex flex-col gap-1 border-b border-zinc-900 pb-4">
        <h1 className="font-display text-xl sm:text-2xl font-black uppercase text-white tracking-tight flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-500"></span>
          Configurações Globais
        </h1>
        <p className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">
          Ajuste as chaves de controle da base, taxas e indexadores.
        </p>
      </div>

      {/* Settings Form */}
      <SettingsForm initialSettings={settings} />
    </div>
  );
}
