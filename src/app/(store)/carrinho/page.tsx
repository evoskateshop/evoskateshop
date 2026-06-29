import { getSiteSettings } from "@/actions/admin";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { CartForm } from "@/components/store/cart-form";

export const revalidate = 0; // Dynamic shopping cart page

export default async function CartPage() {
  const settings = await getSiteSettings();

  const storePhone = settings.store_phone || "5513996721133";
  const storeHours = settings.store_hours || "Segunda a Sábado das 10h às 19h";
  const storeAddress = settings.store_address || "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP";
  const flatRateShipping = settings.shipping_flat_rate ? Number(settings.shipping_flat_rate) : 25.00;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Header */}
      <SiteHeader storePhone={storePhone} topBarText={settings.top_bar_text} />

      <main className="mx-auto max-w-7xl w-full px-4 py-16 sm:px-6 lg:px-8 flex-1 flex flex-col gap-10">
        
        {/* Title */}
        <div className="flex flex-col gap-2 border-b border-zinc-900 pb-6">
          <h1 className="font-display text-3xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500"></span>
            Carrinho de Suprimentos
          </h1>
          <p className="font-mono text-[10px] text-zinc-500">
            Valide sua carga e defina as coordenadas de envio terrestre.
          </p>
        </div>

        {/* Cart Form (Client Component) */}
        <CartForm flatRateShipping={flatRateShipping} />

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
