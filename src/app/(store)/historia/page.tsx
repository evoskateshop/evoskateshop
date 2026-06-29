import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/actions/admin";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { TimelineItem } from "@/types";
import Image from "next/image";

export const revalidate = 600; // Cache timeline page for 10 minutes

export default async function HistoryPage() {
  const supabase = await createClient();

  // Parallel fetches
  const [
    settings,
    { data: timelineData },
  ] = await Promise.all([
    getSiteSettings(),
    supabase
      .from("timeline_items")
      .select("*")
      .eq("active", true)
      .order("display_order", { ascending: true }),
  ]);

  const timeline = (timelineData || []) as TimelineItem[];
  const storePhone = settings.store_phone || "5513996721133";
  const storeHours = settings.store_hours || "Segunda a Sábado das 10h às 19h";
  const storeAddress = settings.store_address || "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP";

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Header */}
      <SiteHeader storePhone={storePhone} topBarText={settings.top_bar_text} />

      <main className="mx-auto max-w-4xl w-full px-4 py-16 sm:px-6 lg:px-8 flex-1 flex flex-col gap-12">
        
        {/* Title */}
        <div className="flex flex-col gap-2 border-b border-zinc-900 pb-6">
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>
            Linha do Tempo
          </h1>
          <p className="font-mono text-[10px] text-zinc-500">
            A trajetória da nossa base física e de sua tripulação desde 1999.
          </p>
        </div>

        {/* Vertical Timeline */}
        {timeline.length > 0 ? (
          <div className="relative border-l border-zinc-800 ml-4 md:ml-32 pl-6 md:pl-8 py-4 flex flex-col gap-12 font-mono">
            {timeline.map((item) => (
              <div key={item.id} className="relative group">
                
                {/* Year Marker Left (Desktop) */}
                <div className="hidden md:block absolute -left-[148px] top-1.5 w-28 text-right font-display text-lg font-black text-green-400">
                  {item.year}
                </div>

                {/* Dot Marker on Timeline */}
                <span className="absolute -left-[31px] md:-left-[39px] top-2 flex h-4 w-4 items-center justify-center rounded-full bg-black border border-green-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-ping"></span>
                </span>

                {/* Mobile Year Badge */}
                <div className="md:hidden inline-block px-2 py-0.5 font-display text-xs font-bold text-green-400 bg-green-500/5 border border-green-500/20 rounded mb-2">
                  {item.year}
                </div>

                {/* Content Card */}
                <div className="flex flex-col gap-3">
                  <h3 className="text-white text-sm font-bold uppercase tracking-wide group-hover:text-green-400 transition-colors">
                    {item.title}
                  </h3>
                  
                  {item.description && (
                    <p className="text-zinc-500 text-xs leading-relaxed max-w-xl">
                      {item.description}
                    </p>
                  )}

                  {/* Timeline Image */}
                  {item.image_url && (
                    <div className="relative h-48 w-full max-w-md overflow-hidden rounded bg-zinc-950 border border-zinc-900 mt-2">
                      <Image
                        src={item.image_url}
                        alt={item.title}
                        fill
                        className="object-cover grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all duration-300"
                        sizes="(max-width: 768px) 100vw, 400px"
                      />
                    </div>
                  )}
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center border border-zinc-900 rounded-lg p-20 text-center bg-zinc-950/20">
            <p className="font-mono text-xs text-zinc-500">Nenhum evento registrado na linha do tempo da nave.</p>
          </div>
        )}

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
