import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/actions/admin";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";
import { notFound } from "next/navigation";

interface LegalPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 3600; // Cache legal pages for 1 hour

export default async function LegalPage({ params }: LegalPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  let page: any = null;
  const isDummy = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").includes("dummy-project-id");

  if (isDummy) {
    page = {
      title: slug === "troca-e-devolucao" 
        ? "Trocas & Devoluções" 
        : slug === "termos-de-entrega" 
          ? "Política de Entrega e Retirada" 
          : "Política de Privacidade",
      content: `# Regulamentos e Protocolos de Operação\n\nEste é um documento demonstrativo exibido no modo local.\n\n## 📋 Cláusulas Principais\n- O prazo para trocas ou arrependimentos de compra é de até 7 dias terrestres.\n- Retiradas na Base Gonzaga são agendadas via canal WhatsApp.\n- Os dados informados para checkout são criptografados e processados exclusivamente em servidores Stripe seguros.\n\nNavegação local do Evolution OS ativa.`,
      updated_at: new Date().toISOString()
    };
  } else {
    try {
      const { data, error: fetchError } = await supabase
        .from("content_pages")
        .select("*")
        .eq("slug", slug)
        .single();
      
      if (fetchError || !data) {
        notFound();
      }
      page = data;
    } catch (err) {
      page = {
        title: "Regulamento da Operação",
        content: `# Modo de Contingência Local\n\nConexão de banco de dados ausente.`,
        updated_at: new Date().toISOString()
      };
    }
  }

  const settings = await getSiteSettings();
  const storePhone = settings.store_phone || "5513996721133";
  const storeHours = settings.store_hours || "Segunda a Sábado das 10h às 19h";
  const storeAddress = settings.store_address || "Rua Euclides da Cunha, 122, Gonzaga, Santos-SP";

  // Simple Markdown to JSX converter to format the legal terms
  const renderContent = (text: string) => {
    return text.split("\n").map((line, idx) => {
      if (line.startsWith("# ")) {
        return (
          <h2 key={idx} className="font-display text-lg sm:text-xl font-bold uppercase text-white mt-8 mb-4 border-b border-zinc-900 pb-2">
            {line.replace("# ", "")}
          </h2>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h3 key={idx} className="font-display text-sm font-bold uppercase text-zinc-300 mt-6 mb-3">
            {line.replace("## ", "")}
          </h3>
        );
      }
      if (line.startsWith("- ")) {
        return (
          <li key={idx} className="list-disc ml-6 pl-1 py-1 text-zinc-400 font-mono text-xs">
            {line.replace("- ", "")}
          </li>
        );
      }
      if (line.trim() === "") {
        return <div key={idx} className="h-4" />;
      }
      return (
        <p key={idx} className="font-mono text-xs text-zinc-400 leading-relaxed mb-3">
          {line}
        </p>
      );
    });
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col selection:bg-green-500 selection:text-black">
      {/* Header */}
      <SiteHeader storePhone={storePhone} topBarText={settings.top_bar_text} />

      <main className="mx-auto max-w-3xl w-full px-4 py-16 sm:px-6 lg:px-8 flex-1 flex flex-col gap-8">
        
        {/* Title */}
        <div className="flex flex-col gap-2 border-b border-zinc-900 pb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
            {page.title}
          </h1>
          <p className="font-mono text-[9px] text-zinc-600">
            Última atualização do protocolo: {new Date(page.updated_at).toLocaleDateString("pt-BR")}
          </p>
        </div>

        {/* Legal Text */}
        <div className="flex flex-col">
          {renderContent(page.content)}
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
