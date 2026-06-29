import { getSiteSettings } from "@/actions/admin";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { ShieldCheck, History, Orbit } from "lucide-react";

export const revalidate = 3600; // Cache for 1 hour

export default async function AboutPage() {
  const settings = await getSiteSettings();

  const storePhone = settings.store_phone || "5513996721133";
  const storeHours = settings.store_hours || "Segunda a Sábado das 10h às 19h";
  const storeAddress = settings.store_address || "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Header */}
      <SiteHeader storePhone={storePhone} topBarText={settings.top_bar_text} />

      <main className="mx-auto max-w-4xl w-full px-4 py-16 sm:px-6 lg:px-8 flex-1 flex flex-col gap-10">
        
        {/* Title */}
        <div className="flex flex-col gap-2 border-b border-zinc-900 pb-6">
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>
            A Missão Evolution
          </h1>
          <p className="font-mono text-[10px] text-zinc-500">
            Saiba quem somos e porque orbitamos em Santos desde 1999.
          </p>
        </div>

        {/* About Body */}
        <div className="flex flex-col gap-8 font-mono text-sm text-zinc-400 leading-relaxed">
          <p className="text-zinc-300 text-base leading-relaxed border-l-2 border-green-500 pl-4 py-1">
            Somos a Evolution, uma skate shop alienígena que vem atuando no planeta Terra, mais especificamente em Santos-SP, desde 1999.
          </p>

          <p>
            Desde que pousamos nossa espaçonave por aqui, trouxemos marcas, peças, roupas, tênis e acessórios do universo skate para quem vive a cultura de rua de verdade. Nossos canais sempre estiveram abertos para os terrestres que buscam autenticidade.
          </p>

          <p>
            A loja online agora funciona de forma mais enxuta, com produtos selecionados, últimas unidades e atendimento próximo. Nem tudo que existe na loja física aparece no site, então, se estiver procurando algo específico, chama a tripulação no WhatsApp ou passa na loja.
          </p>

          {/* Cards metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-8 border-t border-zinc-900">
            <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-5 flex flex-col gap-3">
              <History className="h-6 w-6 text-green-400" />
              <div className="flex flex-col">
                <span className="text-white font-bold text-lg font-display">Desde 1999</span>
                <span className="text-[10px] text-zinc-600">Tempo de órbita em Santos</span>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-5 flex flex-col gap-3">
              <Orbit className="h-6 w-6 text-green-400" />
              <div className="flex flex-col">
                <span className="text-white font-bold text-lg font-display">100% Original</span>
                <span className="text-[10px] text-zinc-600">Marcas importadas e nacionais</span>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-5 flex flex-col gap-3">
              <ShieldCheck className="h-6 w-6 text-green-400" />
              <div className="flex flex-col">
                <span className="text-white font-bold text-lg font-display">Base Gonzaga</span>
                <span className="text-[10px] text-zinc-600">Ponto de encontro físico tradicional</span>
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* Footer */}
      <SiteFooter
        storeAddress={storeAddress}
        storeHours={storeHours}
        instagramUrl={settings.instagram_url}
        facebookUrl={settings.facebook_url}
      />
    </div>
  );
}
