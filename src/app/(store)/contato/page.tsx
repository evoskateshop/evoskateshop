import { getSiteSettings } from "@/actions/admin";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { MessageSquare, MapPin, Clock, Instagram, Facebook } from "lucide-react";

export const revalidate = 60; // Cache contact page details for 1 minute

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const storePhone = settings.store_phone || "5513996721133";
  const storeHours = settings.store_hours || "Segunda a Sábado das 10h às 19h";
  const storeAddress = settings.store_address || "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Header */}
      <SiteHeader storePhone={storePhone} topBarText={settings.top_bar_text} />

      <main className="mx-auto max-w-5xl w-full px-4 py-16 sm:px-6 lg:px-8 flex-1 flex flex-col gap-10">
        
        {/* Title */}
        <div className="flex flex-col gap-2 border-b border-zinc-900 pb-6">
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>
            Coordenadas de Base
          </h1>
          <p className="font-mono text-[10px] text-zinc-500">
            Fale com a nossa tripulação ou visite o portal físico no Gonzaga.
          </p>
        </div>

        {/* Contact info grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          
          {/* Left Details block */}
          <div className="flex flex-col gap-6">
            <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-6">
              <h2 className="font-display text-base font-black uppercase tracking-tight text-white">
                Canais de Sintonia
              </h2>

              <div className="flex flex-col gap-4 font-mono text-xs text-zinc-400">
                {/* Phone */}
                <div className="flex items-start gap-3">
                  <MessageSquare className="h-5 w-5 text-green-400 shrink-0" />
                  <div className="flex flex-col gap-1">
                    <span className="text-zinc-600 uppercase text-[9px] tracking-wider">WhatsApp</span>
                    <span>{storePhone}</span>
                    <a
                      href={`https://wa.me/${storePhone}?text=Olá%20tripulação!%20Estou%20sintonizando%20o%20canal%20de%20contato.`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-400 hover:text-green-300 font-bold underline mt-1"
                    >
                      Iniciar transmissão direta
                    </a>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3 border-t border-zinc-900/50 pt-4">
                  <MapPin className="h-5 w-5 text-green-400 shrink-0" />
                  <div className="flex flex-col gap-1">
                    <span className="text-zinc-600 uppercase text-[9px] tracking-wider">Localização Terrestre</span>
                    <span>{storeAddress}</span>
                    <span className="text-[10px] text-zinc-600"> Gonzaga, Santos - SP, Brasil </span>
                  </div>
                </div>

                {/* Hours */}
                <div className="flex items-start gap-3 border-t border-zinc-900/50 pt-4">
                  <Clock className="h-5 w-5 text-green-400 shrink-0" />
                  <div className="flex flex-col gap-1">
                    <span className="text-zinc-600 uppercase text-[9px] tracking-wider">Frequência de Abertura</span>
                    <span>{storeHours}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Social box */}
            <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-6 flex flex-col gap-4">
              <h3 className="font-display text-xs font-black uppercase text-zinc-400 tracking-wider">Redes de Antena</h3>
              <div className="flex items-center gap-4 font-mono text-[10px] text-zinc-500">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-green-400 transition-colors"
                  >
                    <Instagram className="h-4 w-4" /> @evolutionskateshop
                  </a>
                )}
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-green-400 transition-colors"
                  >
                    <Facebook className="h-4 w-4" /> /evolutionskateshop
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Map/Embed block */}
          <div className="rounded-lg border border-zinc-900 bg-zinc-950/40 p-1 overflow-hidden h-[320px] relative">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3650.0543666579893!2d-46.3353457!3d-23.9654162!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce0374e2d3df2b%3A0x673079930f7fa203!2sRua%20Euclides%20da%20Cunha%2C%20122%20-%20Gonzaga%2C%20Santos%20-%20SP%2C%2011060-100!5e0!3m2!1spt-BR!2sbr!4v1700000000000!5m2!1spt-BR!2sbr"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Google Maps Evolution Skateshop"
              className="grayscale invert opacity-80 rounded"
            ></iframe>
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
