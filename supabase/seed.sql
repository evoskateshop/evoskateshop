-- Seed data for Evolution OS
-- Default Settings

insert into public.site_settings (key, value, type) values
('site_mode', 'loja_ativa', 'text'),
('store_name', 'Evolution Skateshop', 'text'),
('store_phone', '+5513996721133', 'text'),
('store_address', 'Rua Euclides da Cunha, 122, Gonzaga, Santos-SP', 'text'),
('store_hours', 'Segunda a Sábado das 10h às 19h', 'text'),
('shipping_flat_rate', '25.00', 'number'),
('shipping_free_above', '299.00', 'number'),
('pickup_enabled', 'true', 'boolean'),
('home_banner_url', '', 'text'),
('home_banner_link', '/catalogo', 'text'),
('home_headline', 'A invasão começou em 1999.', 'text'),
('home_subheadline', 'Estoque terrestre limitado de skates, tênis e roupas.', 'text'),
('top_bar_text', 'Últimas unidades antes do recolhimento da nave! 🛸', 'text'),
('intro_animation', 'first_visit_only', 'text'),
('instagram_url', 'https://instagram.com/evolutionskateshop', 'text'),
('facebook_url', 'https://facebook.com/evolutionskateshop', 'text'),
('seo_title', 'Evolution Skateshop | Skate Shop em Santos desde 1999', 'text'),
('seo_description', 'Tênis, roupas, peças de skate e acessórios na Evolution Skateshop. Loja física em Santos-SP desde 1999.', 'text')
on conflict (key) do update set value = excluded.value;

-- Seed Content Pages
insert into public.content_pages (slug, title, content, meta_title, meta_description) values
('politica-de-privacidade', 'Política de Privacidade', '# Política de Privacidade

Sua privacidade é muito importante para nós. Esta política explica como coletamos e usamos seus dados.', 'Política de Privacidade | Evolution Skateshop', 'Política de Privacidade da Evolution Skateshop.'),
('termos-de-uso', 'Termos de Uso', '# Termos de Uso

Ao acessar o site da Evolution Skateshop, você concorda com estes termos de serviço.', 'Termos de Uso | Evolution Skateshop', 'Termos de Serviço da Evolution Skateshop.'),
('trocas-e-devolucoes', 'Trocas e Devoluções', '# Política de Troca e Devolução

O prazo para troca de produtos comprados no site é de até 7 dias corridos após o recebimento.', 'Trocas e Devoluções | Evolution Skateshop', 'Como realizar trocas e devoluções.'),
('entrega-e-retirada', 'Entrega e Retirada', '# Política de Entrega e Retirada

Oferecemos entrega com frete fixo de R$ 25 para Santos e região próxima, retirada grátis na loja física, ou frete a combinar via WhatsApp.', 'Entrega e Retirada | Evolution Skateshop', 'Regras de envio e retirada na loja física.'),
('politica-de-reembolso', 'Política de Reembolso', '# Política de Reembolso

Reembolsos serão processados no mesmo método de pagamento em até 5 dias úteis após a aprovação da devolução.', 'Política de Reembolso | Evolution Skateshop', 'Regras de estorno e reembolso.')
on conflict (slug) do update set content = excluded.content;

-- Seed Categories
insert into public.categories (name, slug, display_order, active) values
('Tênis', 'tenis', 1, true),
('Roupas', 'roupas', 2, true),
('Acessórios', 'acessorios', 3, true),
('Decks e Peças', 'skate', 4, true),
('Óculos de Sol', 'oculos-de-sol', 5, true),
('Evolution Originals', 'evolution-originals', 6, true)
on conflict (name) do update set display_order = excluded.display_order;

-- Seed Brands
insert into public.brands (name, slug, logo_url, active) values
('Evolution', 'evolution', null, true),
('Vans', 'vans', null, true),
('Santa Cruz', 'santa-cruz', null, true),
('Independent', 'independent', null, true),
('Spitfire', 'spitfire', null, true)
on conflict (name) do update set active = excluded.active;

-- Seed Timeline Items
insert into public.timeline_items (year, title, description, display_order, active) values
(1999, 'Pouso em Santos', 'A espaçonave Evolution pousa em Santos, trazendo cultura de rua e skate de verdade.', 1, true),
(2005, 'Campeonatos de Rua', 'Patrocínio e realização dos primeiros campeonatos independentes na baixada.', 2, true),
(2015, 'A Garagem da EVO', 'Inauguração do espaço cultural integrado com rampa de skate no Gonzaga.', 3, true),
(2025, 'Transição para o Digital', 'Início da queima do estoque físico e migração para operação digital enxuta.', 4, true)
on conflict (id) do nothing;
