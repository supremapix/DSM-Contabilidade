/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
const history = JSON.parse(fs.readFileSync(new URL('./src/data/accountingHistory.json', import.meta.url), 'utf8'));
const trocar = JSON.parse(fs.readFileSync(new URL('./src/data/trocarDeContador.json', import.meta.url), 'utf8'));
const faqData = JSON.parse(fs.readFileSync(new URL('./src/data/faqs.json', import.meta.url), 'utf8'));
const condoGuides = JSON.parse(fs.readFileSync(new URL('./src/data/condominios.json', import.meta.url), 'utf8'));
const regionalGuide = JSON.parse(fs.readFileSync(new URL('./src/data/guia-rmc.json', import.meta.url), 'utf8'));
const regionalBody = fs.readFileSync(new URL('./src/data/guia-rmc.html', import.meta.url), 'utf8');
const blogPosts = [trocar, history];
import { buildLocalPage, initLocalFacts, localSchemas } from './src/data/localContent.js';
initLocalFacts(JSON.parse(fs.readFileSync(new URL('./src/data/localFacts.json', import.meta.url), 'utf8')));
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Aplica o conteúdo local (localContent.js) a uma rota de bairro, vila, cidade ou estado.
function withLocal(route, loc, curated) {
  const local = buildLocalPage(loc);
  if (!local) return route;
  const r = { ...route, local, curated };
  if (!curated) {
    r.title = local.title;
    r.description = local.description;
    r.bodyTitle = local.h1;
    r.keywords = local.keywords.join(', ');
    r.faq = local.faq;
  }
  if (local.canonical) { r.canonical = local.canonical.replace(/^\//, ''); r.omitFromSitemap = true; }
  return r;
}
function localBody(route) {
  const l = route.local;
  const sections = (route.curated ? l.sections.slice(0, 1) : l.sections).map(sec =>
    '<section><h2>' + esc(sec.h2) + '</h2>' + (sec.paragraphs || []).slice(0, 1).map(t => '<p>' + esc(t) + '</p>').join('') +
    (sec.list ? '<ul>' + sec.list.map(li => '<li><a href="' + li.href + '">' + esc(li.name) + '</a>: ' + esc(li.text) + '.</li>').join('') + '</ul>' : '') +
    (sec.paragraphs || []).slice(1).map(t => '<p>' + esc(t) + '</p>').join('') + '</section>').join('');
  const facts = '<dl>' + l.facts.map(f => '<dt>' + esc(f.label) + '</dt><dd>' + esc(f.value) + '</dd>').join('') + '</dl>';
  const crumbs = '<nav aria-label="Você está aqui">' + l.breadcrumb.map(b => '<a href="' + b.href + '">' + esc(b.name) + '</a>').join(' / ') + '</nav>';
  const related = l.related && l.related.length ? '<nav aria-label="' + esc(l.relatedTitle) + '"><h2>' + esc(l.relatedTitle) + '</h2><ul>' + l.related.map(x => '<li><a href="' + x.href + '">' + esc(x.name) + (x.note ? ' (' + esc(x.note) + ')' : '') + '</a></li>').join('') + '</ul></nav>' : '';
  const sources = l.sources && l.sources.length ? '<p><small>Fontes dos dados: ' + l.sources.map(x => '<a href="' + x.url + '">' + esc(x.label) + '</a>').join(' · ') + '.</small></p>' : '';
  return { crumbs, facts, sections, related, sources };
}

// Helper to normalized slugify text matching src/data/locations.ts
function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/[^a-z0-9\s-]/g, "") // remove special characters
    .trim()
    .replace(/\s+/g, "-") // replace spaces with hyphens
    .replace(/-+/g, "-"); // remove repeat hyphens
}

const OFFICIAL_BAIRROS = [
  "Abranches", "Água Verde", "Ahú", "Alto Boqueirão", "Alto da Glória",
  "Alto da Rua XV", "Atuba", "Augusta", "Bacacheri", "Bairro Alto",
  "Barreirinha", "Batel", "Bigorrilho", "Boa Vista", "Bom Retiro",
  "Boqueirão", "Butiatuvinha", "Cabral", "Cachoeira", "Cajuru",
  "Campina do Siqueira", "Campo Comprido", "Campo de Santana", "Capão Raso", "Capão da Imbuia",
  "Cascatinha", "Caximba", "Centro", "Centro Cívico", "Cidade Industrial (CIC)",
  "Cristo Rei", "Fanny", "Fazendinha", "Ganchinho", "Guabirotuba",
  "Guaíra", "Hauer", "Hugo Lange", "Jardim Botânico", "Jardim Social",
  "Jardim das Américas", "Juvevê", "Lamenha Pequena", "Lindóia", "Mercês",
  "Mossunguê", "Novo Mundo", "Orleans", "Parolin", "Pilarzinho",
  "Pinheirinho", "Portão", "Prado Velho", "Rebouças", "Riviera",
  "Santa Cândida", "Santa Felicidade", "Santa Quitéria", "Santo Inácio", "Seminário",
  "Sítio Cercado", "São Braz", "São Francisco", "São João", "São Lourenço",
  "São Miguel", "Taboão", "Tarumã", "Tatuquara", "Tingui",
  "Uberaba", "Umbará", "Vila Izabel", "Vista Alegre", "Xaxim"
];

const POPULAR_BAIRROS = [
  "Vila Sandra", "CIC Central", "Neoville", "Vitória Régia", "Caiuá",
  "Sabará", "Vila Verde", "Nossa Senhora da Luz", "Barigui", "Conquista",
  "Augusta (região)", "Riviera (região)", "São Miguel (região)", "Gabineto", "Itatiaia",
  "Santa Helena", "Atenas", "Osvaldo Cruz", "Vila Pantanal", "Vila Torres",
  "Vila das Torres", "Vila Parolin", "Vila Hauer", "Vila Guaíra", "Vila Oficinas",
  "Vila Osternack", "Vila São Pedro", "Vila Audi", "Pinheirinho Velho", "Portão Velho",
  "Capão Raso Velho", "Sítio Cercado Velho", "Jardim Gabineto", "Jardim Itatiaia", "Jardim Kosmos",
  "Jardim da Ordem", "Jardim Alvorada"
];

const METRO_CITIES = [
  "São José dos Pinhais", "Pinhais", "Colombo", "Araucária", "Almirante Tamandaré",
  "Campo Largo", "Campo Magro", "Fazenda Rio Grande", "Quatro Barras", "Campina Grande do Sul",
  "Mandirituba", "Balsa Nova", "Rio Branco do Sul", "Itaperuçu", "Tijucas do Sul"
];

const TARGET_STATES = [
  { name: "Paraná", code: "PR", desc: "abertura ágil de filiais e matrizes corporativas no Paraná" },
  { name: "Santa Catarina", code: "SC", desc: "planejamento tributário estratégico e assessoria ampla em Santa Catarina" },
  { name: "Rio Grande do Sul", code: "RS", desc: "parceria de negócios, contabilidade ágil e suporte fiscal no Rio Grande do Sul" }
];

async function runPrerender() {
  console.log("🚀 Iniciando Pipeline de Pré-renderização Estática e Geração de SEO...");

  const distPath = path.join(process.cwd(), 'dist');
  const templatePath = path.join(distPath, 'index.html');

  if (!fs.existsSync(templatePath)) {
    console.error("❌ Erro: dist/index.html não encontrado! Por favor execute 'vite build' antes.");
    process.exit(1);
  }

  // Read base html template built by Vite
  const templateHtml = fs.readFileSync(templatePath, 'utf8');

  // Master URL collections
  const routes = [];

  routes.push(...condoGuides.map(guide => ({
    ...guide,
    path: guide.path.slice(1),
    bodyTitle: guide.heading,
    condo: true,
    priority: guide.path === '/contabilidade-para-condominios' ? '0.8' : '0.7'
  })));
  // 1. Add static views
  routes.push({
    path: '',
    title: 'DSM Contabilidade | Escritório de Contabilidade no Bacacheri, Curitiba',
    description: 'DSM Contabilidade no Bacacheri, Curitiba: abertura de empresas, contabilidade mensal, consultoria fiscal e folha de pagamento. Fale com Davy Santos Morais.',
    keywords: 'contabilidade curitiba, abrir empresa curitiba, contador bacacheri, dsm contabilidade',
    bodyTitle: 'Contabilidade em Curitiba para abrir e cuidar da sua empresa',
    faq: faqData.home,
    priority: '1.0'
  });

  routes.push({
    path: 'abrir-empresa',
    title: 'Abertura de empresa em Curitiba | DSM Contabilidade',
    description: 'Abertura de empresa em Curitiba com preço excelente e ótimo custo-benefício. Atendimento também para MEI e contrato por tempo indeterminado, sem fidelidade.',
    keywords: 'abertura de empresa em Curitiba, abrir CNPJ Curitiba, consulta prévia Curitiba, Jucepar, formalização MEI',
    bodyTitle: 'Abertura de empresa em Curitiba',
    priority: '0.9'
  });

  routes.push({
    path: 'calculadora-deslocamento',
    title: 'Calculadora Metropolitana de Deslocamento RMC — DSM Contabilidade',
    description: 'Simule uma estimativa de deslocamento até a DSM Contabilidade no Bacacheri. Valores ilustrativos, sem trânsito ao vivo; confirme o trajeto em um aplicativo de mapas.',
    keywords: 'calculadora deslocamento curitiba, distancia pinhais curitiba, transito RMC, logistica bacacheri',
    bodyTitle: 'Como chegar à DSM no Bacacheri',
    priority: '0.8'
  });

  routes.push({
    path: regionalGuide.path.slice(1),
    title: regionalGuide.title,
    description: regionalGuide.description,
    keywords: 'contabilidade grande curitiba, bairros curitiba, contabilidade região metropolitana, ônibus bacacheri',
    bodyTitle: 'Contabilidade em Curitiba e região metropolitana',
    priority: '0.8'
  });

  routes.push({
    path: 'contato',
    title: 'Contato da DSM Contabilidade no Bacacheri, Curitiba',
    description: 'Fale com o contador Davy Santos Morais por telefone ou WhatsApp. Veja o endereço e o horário da DSM Contabilidade no Bacacheri, Curitiba.',
    keywords: 'telefone dsm contabilidade, whatsapp contador curitiba, davy santos morais, atendimento contabil',
    bodyTitle: 'Fale com a DSM Contabilidade',
    priority: '0.8'
  });

  routes.push({
    path: 'quem-somos',
    title: 'Quem Somos — Nossa História desde 1982 | DSM Contabilidade',
    description: 'Conheça a nossa trajetória! Liderada por Davy Santos Morais, a DSM Contabilidade se orgulha de fornecer atendimento próximo, ágil e contador exclusivo para cada cliente.',
    keywords: 'historia dsm contabilidade, quem e davy santos morais, contabilidade tradicional curitiba, fundacao dsm curitiba',
    bodyTitle: 'Conheça a DSM Contabilidade no Bacacheri',
    priority: '0.8'
  });

  // Existing footer utility route: build a direct HTML entry without adding it to the XML.
  routes.push({
    path: 'mapa-do-site',
    title: 'Mapa do Site Completo | DSM Contabilidade',
    description: 'Navegue por todas as páginas oficiais, guias locais, cidades e bairros atendidos pelo escritório DSM Contabilidade.',
    keywords: 'mapa do site DSM, bairros Curitiba, navegação DSM',
    bodyTitle: 'Encontre uma página da DSM',
    omitFromSitemap: true
  });

  // 2. Add Official neighborhoods (Curitiba)
  OFFICIAL_BAIRROS.forEach(b => {
    const sede = b === 'Bacacheri';
    const boaVista = b === 'Boa Vista';
    const aguaVerde = b === 'Água Verde';
    const batel = b === 'Batel';
    const reviewedLocal = { 'Centro': 'Contabilidade mensal, consultoria fiscal e folha para empresas no Centro de Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Santa Felicidade': 'Contabilidade, folha de pagamento e impostos para restaurantes e empresas no Santa Felicidade, em Curitiba. A sede da DSM fica no Bacacheri.', 'Portão': 'Contabilidade mensal, departamento pessoal e folha para empresas no Portão, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Pinheirinho': 'Contabilidade, atendimento para MEI e folha de pagamento para empresas no Pinheirinho, em Curitiba. A sede da DSM fica no Bacacheri.', 'Boqueirão': 'Contabilidade mensal, consultoria fiscal e folha para o comércio e empresas no Boqueirão, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Cajuru': 'Contabilidade mensal, departamento pessoal e folha para empresas no Cajuru, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Sítio Cercado': 'Contabilidade, atendimento para MEI e abertura de empresas no Sítio Cercado, em Curitiba. A sede da DSM fica no Bacacheri.', 'Cidade Industrial (CIC)': 'Contabilidade, departamento pessoal e folha de pagamento para indústrias e empresas na Cidade Industrial (CIC), em Curitiba. A sede da DSM fica no Bacacheri.', 'Capão Raso': 'Contabilidade mensal, atendimento para MEI e folha para o comércio no Capão Raso, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Hauer': 'Contabilidade mensal, consultoria fiscal e folha para lojas e empresas no Hauer, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Campo Comprido': 'Contabilidade mensal, consultoria fiscal e folha para prestadores de serviços e empresas no Campo Comprido, em Curitiba. A sede da DSM fica no Bacacheri.', 'Uberaba': 'Contabilidade mensal, departamento pessoal e folha para oficinas e comércios no Uberaba, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Xaxim': 'Contabilidade mensal, consultoria fiscal e folha para o comércio no Xaxim, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Fazendinha': 'Contabilidade mensal, atendimento para MEI e folha para o comércio no Fazendinha, em Curitiba. A sede da DSM fica no Bacacheri.', 'Santa Cândida': 'Contabilidade mensal, departamento pessoal e folha para empresas no Santa Cândida, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Tingui': 'Contabilidade mensal, consultoria fiscal e folha para clínicas e empresas no Tingui, em Curitiba. A sede da DSM fica no Bacacheri.', 'Novo Mundo': 'Contabilidade mensal, atendimento para MEI e folha para o comércio no Novo Mundo, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Alto Boqueirão': 'Contabilidade mensal, departamento pessoal e folha para lojas e empresas no Alto Boqueirão, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Tarumã': 'Contabilidade mensal, consultoria fiscal e folha para empresas no Tarumã, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'São Braz': 'Contabilidade mensal, consultoria fiscal e folha para restaurantes e empresas no São Braz, em Curitiba. A sede da DSM fica no Bacacheri.', 'Bairro Alto': 'Contabilidade mensal, atendimento para MEI e folha para o comércio no Bairro Alto, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Cabral': 'Contabilidade mensal, consultoria fiscal e folha para lojas e empresas no Cabral, em Curitiba. A sede da DSM fica no Bacacheri, bairro vizinho; fale com Davy Santos Morais.', 'Juvevê': 'Contabilidade mensal, consultoria fiscal e folha para clínicas e prestadores de serviços no Juvevê, em Curitiba. A sede da DSM fica no Bacacheri.', 'Bigorrilho': 'Contabilidade mensal, departamento pessoal e folha para restaurantes, cafés e empresas no Bigorrilho, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Alto da Rua XV': 'Contabilidade mensal, consultoria fiscal e folha para o comércio e prestadores de serviços no Alto da Rua XV, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Hugo Lange': 'Contabilidade mensal, consultoria fiscal e folha para clínicas e prestadores de serviços no Hugo Lange, em Curitiba. A sede da DSM fica no Bacacheri.', 'Jardim Social': 'Contabilidade mensal, atendimento para MEI e folha para o comércio local no Jardim Social, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Cristo Rei': 'Contabilidade mensal, departamento pessoal e folha para clínicas, comércio e empresas no Cristo Rei, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Ahú': 'Contabilidade mensal, consultoria fiscal e folha para escritórios, clínicas e empresas no Ahú, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Jardim Botânico': 'Contabilidade mensal, departamento pessoal e folha para comércios e empresas no Jardim Botânico, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Jardim das Américas': 'Contabilidade mensal, atendimento para MEI e folha para lojas e comércios no Jardim das Américas, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Capão da Imbuia': 'Contabilidade mensal, consultoria fiscal e folha para comércios e empresas no Capão da Imbuia, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Alto da Glória': 'Contabilidade mensal, consultoria fiscal e folha para lojas, comércios e empresas no Alto da Glória, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Centro Cívico': 'Contabilidade mensal, departamento pessoal e folha para empresas e prestadores de serviços no Centro Cívico, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Bom Retiro': 'Contabilidade mensal, atendimento para MEI e folha para pequenos negócios e empresas no Bom Retiro, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'Mercês': 'Contabilidade mensal, consultoria fiscal e folha para comércios, restaurantes e empresas no Mercês, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.' }[b];
    const reviewed = sede || boaVista || aguaVerde || batel || !!reviewedLocal;
    routes.push(withLocal({
      path: `contabilidade-em/curitiba/bairro-${slugify(b)}`,
      title: reviewed ? `Contabilidade no ${b}, Curitiba | DSM Contabilidade` : `Contabilidade e Abertura de Empresa no Bairro ${b} em Curitiba | DSM`,
      description: reviewedLocal ? reviewedLocal : boaVista ? 'Contabilidade mensal e folha para empresas do Boa Vista, em Curitiba. Saiba o que comparar antes de trocar de escritório. A sede da DSM fica no Bacacheri.' : aguaVerde ? 'Contabilidade mensal, consultoria fiscal e folha para empresas no Água Verde, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.' : batel ? 'Contabilidade mensal, consultoria fiscal e folha para empresas no Batel, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.' : sede ? 'Contabilidade para empresas no Bacacheri, com atendimento na sede da DSM em Curitiba. Converse sobre abertura, troca de contador ou organização das rotinas da sua empresa.' : `Buscando escritório de contabilidade qualificado no bairro ${b} em Curitiba PR? Atendimento próximo de contador exclusivo e abertura ágil de CNPJ pela DSM.`,
      keywords: `contabilidade ${b.toLowerCase()}, escritorio contabilidade ${b.toLowerCase()}, abrir empresa ${b.toLowerCase()}, contador ${b.toLowerCase()}`,
      bodyTitle: reviewed ? `Contabilidade no ${b}, Curitiba` : `Atendimento Contábil Consultivo Exclusivo no Bairro ${b}`,
      faq: faqData[slugify(b)],
      cartoon: ({ 'Centro': { src: '/images/cartoon/contabilidade-centro-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com lojista sobre contabilidade para empresas no Centro de Curitiba', caption: 'Contabilidade para empresas no Centro, com atendimento a partir da sede da DSM no Bacacheri.' }, 'Santa Felicidade': { src: '/images/cartoon/contabilidade-santa-felicidade-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com dono de restaurante sobre folha de pagamento no Santa Felicidade, Curitiba', caption: 'Folha de pagamento e impostos para restaurantes e empresas no Santa Felicidade.' }, 'Portão': { src: '/images/cartoon/contabilidade-portao-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM organizando departamento pessoal com empresária de comércio no Portão, Curitiba', caption: 'Departamento pessoal e folha de pagamento para empresas no Portão.' }, 'Pinheirinho': { src: '/images/cartoon/contabilidade-pinheirinho-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM ajudando microempreendedora MEI a abrir empresa no Pinheirinho, Curitiba', caption: 'Abertura de empresa e atendimento para MEI no Pinheirinho.' }, 'Boqueirão': { src: '/images/cartoon/contabilidade-boqueirao-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com lojista sobre impostos e contabilidade do comércio no Boqueirão, Curitiba', caption: 'Contabilidade e impostos para o comércio no Boqueirão.' }, 'Cajuru': { src: '/images/cartoon/contabilidade-cajuru-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com dono de oficina sobre folha de pagamento no Cajuru, Curitiba', caption: 'Folha de pagamento e departamento pessoal para empresas no Cajuru.' }, 'Sítio Cercado': { src: '/images/cartoon/contabilidade-sitio-cercado-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM ajudando microempreendedora de mercadinho a formalizar o negócio no Sítio Cercado, Curitiba', caption: 'Abertura de empresa e atendimento para MEI no Sítio Cercado.' }, 'Cidade Industrial (CIC)': { src: '/images/cartoon/contabilidade-cidade-industrial-cic-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM em reunião com gestor de indústria sobre folha de pagamento na Cidade Industrial (CIC), Curitiba', caption: 'Departamento pessoal e folha de pagamento para indústrias e empresas no CIC.' }, 'Capão Raso': { src: '/images/cartoon/contabilidade-capao-raso-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante MEI sobre abertura de empresa e impostos no Capão Raso, Curitiba', caption: 'Abertura de empresa e atendimento para MEI no comércio do Capão Raso.' }, 'Hauer': { src: '/images/cartoon/contabilidade-hauer-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com lojista sobre contabilidade e impostos no Hauer, Curitiba', caption: 'Contabilidade e impostos para lojas e empresas no Hauer.' }, 'Campo Comprido': { src: '/images/cartoon/contabilidade-campo-comprido-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM em reunião com prestador de serviços sobre folha de pagamento no Campo Comprido, Curitiba', caption: 'Folha de pagamento e contabilidade para prestadores de serviços no Campo Comprido.' }, 'Uberaba': { src: '/images/cartoon/contabilidade-uberaba-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com dono de oficina sobre folha de pagamento e impostos no Uberaba, Curitiba', caption: 'Departamento pessoal e folha de pagamento para oficinas e comércios no Uberaba.' }, 'Xaxim': { src: '/images/cartoon/contabilidade-xaxim-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com lojista sobre contabilidade e impostos no Xaxim, Curitiba', caption: 'Contabilidade e impostos para o comércio no Xaxim.' }, 'Fazendinha': { src: '/images/cartoon/contabilidade-fazendinha-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM ajudando microempreendedora de lanchonete com guias e contabilidade no Fazendinha, Curitiba', caption: 'Atendimento para MEI e contabilidade para o comércio no Fazendinha.' }, 'Santa Cândida': { src: '/images/cartoon/contabilidade-santa-candida-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com casal dono de loja de autopeças sobre folha de pagamento no Santa Cândida, Curitiba', caption: 'Folha de pagamento e departamento pessoal para empresas no Santa Cândida.' }, 'Tingui': { src: '/images/cartoon/contabilidade-tingui-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM mostrando gráficos em tablet para dona de clínica que vai abrir empresa no Tingui, Curitiba', caption: 'Abertura de empresa e contabilidade para clínicas e empresas no Tingui.' }, 'Novo Mundo': { src: '/images/cartoon/contabilidade-novo-mundo-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante sobre abertura de empresa e impostos no Novo Mundo, Curitiba', caption: 'Abertura de empresa e atendimento para MEI no comércio do Novo Mundo.' }, 'Alto Boqueirão': { src: '/images/cartoon/contabilidade-alto-boqueirao-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM mostrando gráficos em tablet para dona de loja de roupas sobre folha de pagamento no Alto Boqueirão, Curitiba', caption: 'Folha de pagamento e departamento pessoal para lojas e empresas no Alto Boqueirão.' }, 'Tarumã': { src: '/images/cartoon/contabilidade-taruma-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com empresário sobre contabilidade e impostos no Tarumã, Curitiba, com o hipódromo do Jockey ao fundo', caption: 'Contabilidade e impostos para empresas no Tarumã.' }, 'São Braz': { src: '/images/cartoon/contabilidade-sao-braz-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com dona de restaurante sobre folha de pagamento no São Braz, Curitiba', caption: 'Folha de pagamento e contabilidade para restaurantes e empresas no São Braz.' }, 'Bairro Alto': { src: '/images/cartoon/contabilidade-bairro-alto-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante sobre contabilidade e impostos no Bairro Alto, Curitiba, com ônibus biarticulado no terminal ao fundo', caption: 'Contabilidade e impostos para o comércio no Bairro Alto.' }, 'Cabral': { src: '/images/cartoon/contabilidade-cabral-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com empresária sobre contabilidade e folha de pagamento no Cabral, Curitiba, com o terminal e ônibus biarticulado ao fundo', caption: 'Contabilidade e folha de pagamento para empresas no Cabral.' }, 'Juvevê': { src: '/images/cartoon/contabilidade-juveve-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM mostrando gráficos em tablet para dona de clínica sobre abertura de empresa no Juvevê, Curitiba, em avenida arborizada', caption: 'Abertura de empresa e contabilidade para clínicas e prestadores no Juvevê.' }, 'Bigorrilho': { src: '/images/cartoon/contabilidade-bigorrilho-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com empresária em café sobre folha de pagamento no Bigorrilho, Curitiba, com praça e fonte ao fundo', caption: 'Folha de pagamento e contabilidade para restaurantes, cafés e empresas no Bigorrilho.' }, 'Alto da Rua XV': { src: '/images/cartoon/contabilidade-alto-da-rua-xv-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com lojista sobre contabilidade e impostos no Alto da Rua XV, Curitiba, com o comércio da região central-leste ao fundo', caption: 'Contabilidade e impostos para o comércio e serviços no Alto da Rua XV.' }, 'Hugo Lange': { src: '/images/cartoon/contabilidade-hugo-lange-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com dona de clínica sobre contabilidade e folha de pagamento no Hugo Lange, Curitiba, em rua arborizada', caption: 'Contabilidade e folha para clínicas e prestadores de serviços no Hugo Lange.' }, 'Jardim Social': { src: '/images/cartoon/contabilidade-jardim-social-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante local sobre abertura de empresa e contabilidade no Jardim Social, Curitiba, em rua arborizada', caption: 'Abertura de empresa e contabilidade para o comércio local no Jardim Social.' }, 'Cristo Rei': { src: '/images/cartoon/contabilidade-cristo-rei-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com empresário sobre departamento pessoal e impostos no Cristo Rei, Curitiba, com o Jardim Botânico ao fundo', caption: 'Departamento pessoal, impostos e contabilidade para empresas no Cristo Rei.' }, 'Ahú': { src: '/images/cartoon/contabilidade-ahu-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com advogada sobre contabilidade e folha de pagamento no Ahú, Curitiba, na região da Av. Anita Garibaldi e do Tribunal', caption: 'Contabilidade e folha para escritórios e empresas no Ahú.' }, 'Jardim Botânico': { src: '/images/cartoon/contabilidade-jardim-botanico-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante sobre contabilidade e impostos no Jardim Botânico, Curitiba, com a estufa do Jardim Botânico ao fundo', caption: 'Contabilidade e impostos para o comércio no Jardim Botânico.' }, 'Jardim das Américas': { src: '/images/cartoon/contabilidade-jardim-das-americas-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com lojista sobre abertura de empresa e contabilidade no Jardim das Américas, Curitiba, na Av. Nossa Senhora de Lourdes', caption: 'Abertura de empresa e contabilidade para lojas no Jardim das Américas.' }, 'Capão da Imbuia': { src: '/images/cartoon/contabilidade-capao-da-imbuia-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com comerciante sobre departamento pessoal e impostos no Capão da Imbuia, Curitiba, na Av. Victor Ferreira do Amaral', caption: 'Departamento pessoal, impostos e contabilidade para empresas no Capão da Imbuia.' }, 'Alto da Glória': { src: '/images/cartoon/contabilidade-alto-da-gloria-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com dona de loja sobre contabilidade e impostos no Alto da Glória, Curitiba, em rua comercial arborizada da região central próxima ao Passeio Público', caption: 'Contabilidade e impostos para lojas e empresas no Alto da Glória.' }, 'Centro Cívico': { src: '/images/cartoon/contabilidade-centro-civico-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com empresário sobre contabilidade e folha de pagamento no Centro Cívico, Curitiba, em frente a prédio público moderno na Av. Cândido de Abreu', caption: 'Contabilidade e folha para empresas no Centro Cívico.' }, 'Bom Retiro': { src: '/images/cartoon/contabilidade-bom-retiro-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com casal dono de pequeno negócio sobre contabilidade e abertura de empresa no Bom Retiro, Curitiba, em rua residencial tranquila próxima ao centro histórico', caption: 'Contabilidade para pequenos negócios no Bom Retiro.' }, 'Mercês': { src: '/images/cartoon/contabilidade-merces-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante sobre contabilidade e impostos no Mercês, Curitiba, na Av. Manoel Ribas com vista urbana ao fundo', caption: 'Contabilidade e impostos para comércios e empresas no Mercês.' } })[b],      priority: '0.7'
    }, { name: b, slug: `curitiba/bairro-${slugify(b)}`, type: 'bairro_oficial' }, reviewed));
  });

  // 3. Add Popular/Vila neighborhoods (Curitiba)
  POPULAR_BAIRROS.forEach(b => {
    routes.push(withLocal({
      path: `contabilidade-em/curitiba/bairro-${slugify(b)}`,
      title: `Contadores e Serviços Contábeis na Região de ${b}, Curitiba | DSM`,
      description: `Seu negócio na região de ${b} merece um contador dedicado! DSM Contabilidade alia tecnologia e atendimento humanizado para apuração fiscal no ${b}.`,
      keywords: `contabilidade ${b.toLowerCase()}, abrir empresa ${b.toLowerCase()} curitiba, assessoria fiscal ${b.toLowerCase()}`,
      bodyTitle: `Suporte Contábil e Registro de CNPJ em ${b}`,
      priority: '0.6'
    }, { name: b, slug: `curitiba/bairro-${slugify(b)}`, type: 'bairro_popular' }, false));
  });

  // 4. Add Metropolitan Cities
  METRO_CITIES.forEach(c => {
    routes.push(withLocal({
      path: `contabilidade-em/regiao-metropolitana/${slugify(c)}`,
      title: `Escritório de Contabilidade em ${c} — RMC Paraná | DSM Contabilidade`,
      description: `Atendimento contábil completo e regularização tributária para microempresas localizadas em ${c}, Paraná. Abrimos seu CNPJ sem burocracia excessiva!`,
      keywords: `contabilidade ${c.toLowerCase()}, escritorio de contabilidade em ${c.toLowerCase()}, abrir empresa em ${c.toLowerCase()}, contador ${c.toLowerCase()}`,
      bodyTitle: `Serviços Contábeis Premium e Consultoria em ${c}`,
      priority: '0.7'
    }, { name: c, slug: `regiao-metropolitana/${slugify(c)}`, type: 'cidade_metropolitana' }, false));
  });

  // 5. Add Southern States
  TARGET_STATES.forEach(st => {
    routes.push(withLocal({
      path: `contabilidade-em/estados/${slugify(st.name)}`,
      title: `Contabilidade Consultiva no Estado de ${st.name} | DSM Contabilidade`,
      description: `Parceria contábil, auditoria e assessoria empresarial para estabelecimentos em ${st.name}. Destacamo-nos pela experiência e ${st.desc}.`,
      keywords: `contabilidade ${st.name.toLowerCase()}, contabilidade ${st.code.toLowerCase()}, abrir empresa ${st.name.toLowerCase()}`,
      bodyTitle: `Planejamento Fiscal e Suporte Contábil no Estado de ${st.name}`,
      priority: '0.5'
    }, { name: `${st.name} (${st.code})`, slug: `estados/${slugify(st.name)}`, type: 'estado' }, false));
  });

  routes.push(
    { path: 'blog', title: 'Blog da DSM Contabilidade', description: 'Artigos e guias da DSM Contabilidade, no Bacacheri, Curitiba.', bodyTitle: 'Blog da DSM Contabilidade', keywords: 'blog de contabilidade, DSM, Curitiba', priority: '0.6' },
    { path: history.slug, title: history.title + ' | DSM Contabilidade', description: history.description, bodyTitle: history.title, keywords: 'história da contabilidade, Pacioli, Sped', priority: '0.6', post: history },
    { path: trocar.slug, title: trocar.title + ' | DSM Contabilidade', description: trocar.description, bodyTitle: trocar.title, keywords: 'trocar de contador Curitiba, troca de escritório contábil, contador Bacacheri', priority: '0.7', post: trocar },
  );

  // Pre-render pages loop
  routes.forEach(route => {
    const routeDirPath = path.join(distPath, route.path);
    if (route.path !== '') {
      fs.mkdirSync(routeDirPath, { recursive: true });
    }

    const outputFilePath = path.join(routeDirPath, 'index.html');
    const canonicalUrl = `https://www.dsmcontabilidade.digital/${route.canonical || route.path}`;
    const localHead = route.local ? localSchemas(route.local, canonicalUrl).map(sc => '<script type="application/ld+json">' + JSON.stringify(sc) + '</script>').join('') : '';

    // Schema LocalBusiness DSM
    const schemaIdentity = {
      "@context": "https://schema.org",
      "@type": "AccountingService",
      "name": "DSM Contabilidade",
      "image": "https://xyxpexbankcbwidpobzb.supabase.co/storage/v1/object/public/assets/sites/89f806ee-d5a5-4d80-a00f-0e93b7f72c72/1769611656134-3hvsbk.jfif",
      "@id": "https://www.dsmcontabilidade.digital/#identity",
      "url": "https://www.dsmcontabilidade.digital",
      "telephone": "+55-41-99143-0464",
      "priceRange": "$$",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "R. Dep. Atílio de Almeida Barbosa, 76, Bacacheri",
        "addressLocality": "Curitiba",
        "addressRegion": "PR",
        "postalCode": "82560-460",
        "addressCountry": "BR"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": -25.4024,
        "longitude": -49.2312
      },
      "sameAs": [
        "https://www.instagram.com/davysantosmorais/",
        "https://www.linkedin.com/company/dsm-contabilidade/"
      ]
    };

    // Custom Webpage schemas
    const schemaPageDetails = {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": route.title,
      "description": route.description,
      "url": canonicalUrl
    };

    const seoImage = route.post ? route.post.base + route.post.image : 'https://img.dsmcontabilidade.digital/cartao-contador.png';
    const faqHead = route.faq ? '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: route.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }) + '</script>' : '';
    const extraHead = route.post ?
      '<meta name="robots" content="index,follow,max-image-preview:large" />' +
      '<meta property="og:image:width" content="' + route.post.width + '" />' +
      '<meta property="og:image:height" content="' + route.post.height + '" />' +
      '<meta property="og:image:alt" content="' + route.post.alt + '" />' +
      '<script type="application/ld+json">' + JSON.stringify({
        '@context': 'https://schema.org', '@type': 'BlogPosting',
        headline: route.post.title, description: route.post.description, datePublished: route.post.date,
        image: [seoImage], mainEntityOfPage: canonicalUrl,
        author: { '@type': 'Organization', name: 'DSM Contabilidade', url: route.post.base },
        publisher: { '@type': 'Organization', name: 'DSM Contabilidade', url: route.post.base }, inLanguage: 'pt-BR'
      }) + '</script>' +
      '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [ { '@type': 'ListItem', position: 1, name: 'Início', item: route.post.base + '/' }, { '@type': 'ListItem', position: 2, name: 'Blog', item: route.post.base + '/blog' }, { '@type': 'ListItem', position: 3, name: route.post.title, item: canonicalUrl } ] }) + '</script>' +
      (route.post.faq ? '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: route.post.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }) + '</script>' : '') : '';

    // Compile customized head insertions
    const customHead = `
  <title>${route.title}</title>
  <meta name="description" content="${route.description}" />
  <meta name="keywords" content="${route.keywords}" />
  <link rel="canonical" href="${canonicalUrl}" />
  
  <!-- RealFaviconGenerator standard icons -->
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" type="image/png" href="https://contadoremcuritiba.dsmcontabilidade.digital/assets/images/dsm-contabilidade-bacacheri-em-curitiba-96x96.png" sizes="96x96" />
  <link rel="apple-touch-icon" href="https://contadoremcuritiba.dsmcontabilidade.digital/assets/images/dsm-contabilidade-bacacheri-em-curitiba-96x96.png" />
  <link rel="shortcut icon" href="https://contadoremcuritiba.dsmcontabilidade.digital/assets/images/dsm-contabilidade-bacacheri-em-curitiba-96x96.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <meta name="theme-color" content="#0d1e3d" />

  <meta property="og:type" content="${route.post ? 'article' : 'website'}" />
  <meta property="og:title" content="${route.title}" />
  <meta property="og:description" content="${route.description}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:site_name" content="DSM Contabilidade" />
  <meta property="og:image" content="${seoImage}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${route.title}" />
  <meta name="twitter:description" content="${route.description}" />
  <meta name="twitter:image" content="${seoImage}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link rel="preconnect" href="https://api.whatsapp.com" />
  <script type="application/ld+json">${JSON.stringify(schemaIdentity)}</script>
  ${route.local ? '' : '<script type="application/ld+json">' + JSON.stringify(schemaPageDetails) + '</script>'}
  ${extraHead}${faqHead}${localHead}
`;

    const internalDetails = route.path === 'calculadora-deslocamento' ? `
      <section><h2>Ônibus e itinerários oficiais</h2><p>Para consultar as linhas de ônibus e planejar a visita ao Bacacheri, use o <a href="/contabilidade-em/regiao-metropolitana#onibus">guia de transporte</a>.</p></section>` : route.path === 'contabilidade-em/curitiba/bairro-boa-vista' ? `
      <section aria-labelledby="troca-de-contador-boa-vista">
        <h2 id="troca-de-contador-boa-vista">Antes de trocar de contador no Boa Vista</h2>
        <p>Compare o que está incluído na proposta, não só a mensalidade.</p>
        <ul><li><strong>Rotinas que sua empresa usa:</strong> Liste notas fiscais, conciliação bancária e folha. Pergunte quais dessas rotinas estão incluídas e o que seria cobrado à parte.</li>
        <li><strong>Mês de transição:</strong> Confirme com os dois escritórios quem cuida do fechamento em andamento, quais arquivos precisam ser entregues e quando começa o novo atendimento.</li>
        <li><strong>Canal de envio:</strong> Combine o canal para entregar documentos e histórico. Na primeira mensagem, basta resumir a atividade e a necessidade, sem mandar senhas nem documentos pessoais.</li></ul>
        <p><a href="/contabilidade-em/curitiba/bairro-bacacheri">Conhecer a sede da DSM no Bacacheri</a></p>
      </section>` : route.path === 'contabilidade-em/curitiba/bairro-bacacheri' ? `
      <section aria-labelledby="primeira-conversa-bacacheri">
        <h2 id="primeira-conversa-bacacheri">O que preparar para conversar com um contador no Bacacheri</h2>
        <ul>
          <li><strong>Se ainda vai abrir:</strong> descreva sua atividade, se terá sócios e se já definiu o endereço de operação.</li>
          <li><strong>Se quer trocar de escritório:</strong> separe a lista de rotinas que já são atendidas e indique quais pontos precisam melhorar.</li>
          <li><strong>Se já tem equipe:</strong> anote o número de funcionários e quais tarefas de folha quer incluir no atendimento.</li>
        </ul>
        <p>Na primeira mensagem, não envie senhas nem documentos pessoais. A equipe indica o canal adequado se precisar desses dados.</p>
        <p><a href="/abrir-empresa">Ver o guia de abertura de empresa</a></p>
      </section>
      <section aria-labelledby="atendimento-mensal">
        <h2 id="atendimento-mensal">Como combinar o atendimento mensal</h2>
        <p>Uma conversa inicial ajuda a separar o que sua empresa já faz do que precisa delegar. Combine a proposta antes de repassar documentos.</p>
        <dl><dt><strong>Se você já emite notas</strong></dt><dd>Faça uma lista dos tipos de venda ou serviço, das formas de receber e de quem emite as notas. Pergunte como será a conferência mensal e o que você precisa enviar.</dd>
        <dt><strong>Se você tem funcionários</strong></dt><dd>Informe quantas pessoas trabalham na empresa e quem registra ponto, férias e mudanças de horário. Combine quem informa essas ocorrências e quem devolve a folha para conferência.</dd>
        <dt><strong>Se você vai trocar de escritório</strong></dt><dd>Confirme quem fica responsável pelo último mês, quais relatórios ficam com a empresa e quem será seu contato no primeiro fechamento com a DSM.</dd></dl>
        <p>Se preferir conversar presencialmente, confirme o horário antes de ir à sede no Edifício Marsala, na Rua Deputado Atílio de Almeida Barbosa, 76, Bacacheri.</p>
        <p><a href="/contato">Ver os contatos e como chegar</a></p>
      </section>` : route.path === 'abrir-empresa' ? `
      <h2>O que ter em mãos na primeira conversa</h2>
      <p>Descreva a atividade, a cidade e o endereço pretendido. Informe se haverá sócios ou empregados. Não envie documentos pessoais no primeiro contato.</p>
      <p>Em Curitiba, veja quando se aplica a <a href="https://servicos.curitiba.pr.gov.br/consulta-previa-de-viabilidade-cpv-online/199">Consulta Prévia de Viabilidade</a>.</p>
      <h2>Abertura de empresas com ótimo custo-benefício</h2>
      <p>A DSM faz a abertura de empresas com preço excelente e ótimo custo-benefício. Peça uma proposta discriminando honorários e eventuais taxas de registro.</p>
      <h2>Formalização do MEI e serviços contábeis</h2>
      <p>Quem se enquadra pode se formalizar gratuitamente no <a href="https://www.gov.br/empresas-e-negocios/pt-br/empreendedor/quero-ser-mei">Portal do Empreendedor</a>. Isso é diferente de contratar assessoria contábil. A DSM também trabalha com MEI e faz o serviço de atendimento para o microempreendedor individual. Para os atos aplicáveis no Paraná, consulte a <a href="https://www.juntacomercial.pr.gov.br/Pagina/Tabela-de-precos">tabela da Junta Comercial</a>.</p>
      <h2>Contrato por tempo indeterminado, sem fidelidade</h2>
      <p>O contrato de prestação de serviço entre a DSM Contabilidade e o cliente é assinado por tempo indeterminado e pode ser rescindido por ambas as partes a qualquer momento.</p>
      <h2>Geração de todos os impostos</h2>
      <p>A DSM faz a geração e a apuração de todos os impostos das empresas atendidas, dentro da rotina contábil e fiscal.</p>
      <h2>Departamento pessoal e folha de pagamento</h2>
      <p>A DSM tem um setor de departamento pessoal que faz a folha de pagamento para todas as empresas atendidas, com atendimento completo à folha da equipe.</p>
      <h2>Qual o prazo para abrir a empresa?</h2>
      <p>O prazo varia conforme o tipo de empresa, a documentação e a análise dos órgãos envolvidos. Converse com a DSM sobre a sua situação.</p>
      ` : route.path === 'contato' ? `
      <h2>Telefone, e-mail e como chegar</h2>
      <p><a href="tel:+5541991430464">(41) 99143-0464</a> · <a href="mailto:davysantosmorais@hotmail.com">davysantosmorais@hotmail.com</a></p>
      <p>Edifício Marsala. Rua Deputado Atílio de Almeida Barbosa, 76, Bacacheri, Curitiba – PR. Segunda a sexta, das 8h30 às 18h.</p>
      ` : route.path === 'mapa-do-site' ? `
      <h2>Páginas principais</h2>
      <ul><li><a href="/">Início</a></li><li><a href="/quem-somos">Quem somos</a></li><li><a href="/blog">Blog da DSM Contabilidade</a></li><li><a href="/abrir-empresa">Abertura de empresa</a></li><li><a href="/contato">Contato</a></li><li><a href="/calculadora-deslocamento">Calculadora de deslocamento</a></li></ul>
      <h2>Atendimento em Curitiba e região</h2>
      <p><a href="/contabilidade-em/curitiba/bairro-bacacheri">Bacacheri</a> · <a href="/contabilidade-em/curitiba/bairro-agua-verde">Água Verde</a> · <a href="/contabilidade-em/regiao-metropolitana/pinhais">Pinhais</a></p>
      ` : '';
    const faqSection = route.faq && route.path !== '' ? `
      <section aria-labelledby="dsm-local-faq">
        <h2 id="dsm-local-faq">Dúvidas frequentes</h2>
        ${route.faq.map(f => `<h3>${f.q}</h3><p>${f.a}</p>`).join('')}
      </section>` : '';
    const lb = route.local ? localBody(route) : null;
    // Static body to put inside <div id="root"> so bots see content on Ctrl+U
    const editorialBody = route.post ?
      '<nav aria-label="Você está aqui"><a href="/">Início</a> / <a href="/blog">Blog</a></nav>' +
      '<article><h1>' + route.post.title + '</h1><p>' + route.post.deck + '</p><p>DSM Contabilidade · <time datetime="' + route.post.date + '">' + route.post.humanDate + '</time></p>' +
      '<figure style="margin:1rem 0"><img style="width:100%;height:auto;border-radius:1rem" src="' + route.post.image + '" alt="' + route.post.alt + '" width="' + route.post.width +
      '" height="' + route.post.height + '" fetchpriority="high" decoding="async"><figcaption>' + route.post.caption + '</figcaption></figure>' +
      route.post.body + '<p><a href="/blog">Voltar ao blog</a></p></article>' :
      '<h1>Blog da DSM Contabilidade</h1>' + blogPosts.map(p => '<article><h2><a href="/' + p.slug + '">' + p.title + '</a></h2><p>' + p.deck + '</p></article>').join('');
    const staticBodyText = route.condo ?
      '<main id="root-static"><article class="rmc-guide condo-guide">' + route.body + '</article></main>' : '/' + route.path === regionalGuide.path ?
      '<main id="root-static"><article class="rmc-guide">' + regionalBody + '</article></main>' : route.post || route.path === 'blog' ?
      '<main id="root-static" style="margin:0 auto;max-width:900px;padding:clamp(1rem,5vw,3rem);font:1rem/1.7 system-ui;color:#0d1e3d">' + editorialBody + '</main>' : route.path === '' ? `
    <main id="root-static" style="color:#12234a;background:#f7faff;padding:clamp(1.25rem,5vw,5rem);font-family:system-ui,sans-serif;line-height:1.6">
      <p>Bacacheri · Curitiba</p>
      <h1 style="font-size:clamp(2rem,5.2vw,4.35rem);line-height:1.05;max-width:14ch">${route.bodyTitle}</h1>
      <p>Vai abrir um CNPJ, trocar de contador ou organizar os tributos e a folha? Fale direto com Davy Santos Morais e entenda o próximo passo para o seu negócio.</p>
      <p><a href="https://api.whatsapp.com/send?phone=5541991430464">Falar no WhatsApp</a> · <a href="tel:+5541991430464">(41) 99143-0464</a></p>
      <section>
        <h2>O que você precisa resolver?</h2>
        <ul>
          <li><a href="/abrir-empresa">Abertura de empresas</a>: preço excelente e ótimo custo-benefício; atendimento também para MEI. Contrato por tempo indeterminado, sem fidelidade.</li>
          <li><a href="/contato">Contabilidade mensal</a>: organize documentos e entregas, ou converse sobre trocar de contador.</li>
          <li><a href="/contato">Consultoria fiscal</a>: geração e apuração de todos os impostos da empresa e orientação sobre tributos e obrigações.</li>
          <li><a href="/contato">Departamento pessoal e folha</a>: setor de departamento pessoal que faz a folha de pagamento para todas as empresas atendidas.</li>
        </ul>
      </section>
      <section>
        <h2>Escritório de contabilidade no Bacacheri</h2>
        <p><a href="/contabilidade-para-condominios">Contabilidade para condomínios em Curitiba e região</a>: guias de prestação de contas, folha e troca de contador.</p>
        <p>Rua Deputado Atílio de Almeida Barbosa, 76, Bacacheri, Curitiba – PR.</p>
        <p>Consulte o atendimento em <a href="/contabilidade-em/curitiba/bairro-bacacheri">Bacacheri</a>, <a href="/contabilidade-em/curitiba/bairro-agua-verde">Água Verde</a>, <a href="/contabilidade-em/curitiba/bairro-batel">Batel</a> ou confira o <a href="/contabilidade-em/regiao-metropolitana">guia de cidades, bairros e ônibus</a>.</p>
      </section>
      <section aria-labelledby="dsm-blog-heading">
        <h2 id="dsm-blog-heading">Blog da DSM Contabilidade</h2>
        <p><a href="/blog">Ver artigos e guias de contabilidade</a> · <a href="/${trocar.slug}">Leia: ${trocar.title}</a> · <a href="/${history.slug}">Leia: ${history.title}</a></p>
      </section>
      <section>
        <h2>Dúvidas frequentes</h2>
        ${faqData.home.map(f => `<h3>${f.q}</h3><p>${f.a}</p>`).join('')}
      </section>
    </main>
    ` : `
    <div id="root-static" style="background-color: #f8fafc; color: #0f172a; font-family: sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; line-height: 1.6;">
      <header style="border-bottom: 2px solid #0b3fa3; padding-bottom: 20px; margin-bottom: 30px; display: flex; align-items: center; justify-content: space-between;">
        <span style="font-size: 24px; font-weight: bold; color: #0f172a;">DSM Contabilidade</span>
        <span style="font-size: 14px; color: #0b3fa3; font-weight: bold;">Desde 1982</span>
      </header>
      
      <main>
        ${lb ? lb.crumbs : ''}
        <div style="background: #ffffff; border: 1px solid #e2e8f0; padding: 25px; border-radius: 12px; margin-bottom: 30px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
          <h1 style="color: #0d1e3d; font-size: 32px; margin-top: 0; margin-bottom: 15px;">${route.bodyTitle}</h1>
          <p style="font-size: 16px; color: #334155; margin-bottom: 25px;">${route.local && !route.curated ? esc(route.local.lead) : route.description}</p>
          ${lb ? lb.facts : ''}
          ${route.cartoon ? '<figure style="margin:0 0 25px"><img style="width:100%;height:auto;border-radius:12px" src="' + route.cartoon.src + '" alt="' + route.cartoon.alt + '" width="1000" height="704" loading="lazy" decoding="async"><figcaption style="font-size:14px;color:#475569;text-align:center;margin-top:10px">' + route.cartoon.caption + '</figcaption></figure>' : ''}
          <a href="https://api.whatsapp.com/send?phone=5541991430464" style="background-color: #16a34a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">Falar com o Contador no WhatsApp: (41) 99143-0464</a>
        </div>
        
        ${internalDetails}
        ${lb ? lb.sections + lb.related : ''}
        ${faqSection || (internalDetails || lb ? '' : `<h2>Zelo, Credibilidade e Experiência</h2>
        <p>A DSM Contabilidade se destaca em Curitiba e Região Metropolitana pelo atendimento humanizado de contador exclusivo, planejamento tributário protetivo e suporte total para constituição e regularização de empresas de todos os portes.</p>`)}
        
        <h3>Contato & Sede Física</h3>
        <p>Visite-nos no Condomínio do Edifício Marsala, R. Dep. Atílio de Almeida Barbosa, 76 - CEP 82560-460 - Bairro Bacacheri / Boa Vista, Curitiba - PR. Telefone Comercial: (41) 99143-0464.</p>
        ${lb ? lb.sources : ''}
      </main>

      <footer style="margin-top: 50px; border-t: 1px solid #1e293b; padding-top: 20px; font-size: 12px; color: #64748b; text-align: center;">
        <p>© DSM Contabilidade — Todos os direitos reservados. Desenvolvido por Suprema Sites Express.</p>
      </footer>
    </div>
    `;

    // Inject head before </head>, inject static body instead of <div id="root"></div> (React mounts and swaps it dynamically in client)
    let finalHtml = templateHtml;
    
    // Remove original title if present so it doesn't double
    finalHtml = finalHtml.replace(/<title>[^<]*<\/title>/, '');
    
    // Swap Head
    finalHtml = finalHtml.replace('</head>', `${customHead}\n</head>`);
    
    // Swap Root Div with our offline pre-rendered version so that bots see content instantly
    finalHtml = finalHtml.replace('<div id="root"></div>', `<div id="root">${staticBodyText}</div>`);

    // Write file
    fs.writeFileSync(outputFilePath, finalHtml, 'utf8');
  });

  console.log(`✅ Sucesso! ${routes.length} Páginas Pré-renderizadas Estaticamente.`);

  // ----------------------------------------------------
  // SITEMAP COMPILING SECTION
  // ----------------------------------------------------
  console.log("⚙️ Geração dinâmica do sitemap.xml...");
  let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  sitemapXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  const sitemapRoutes = routes.filter(route => !route.omitFromSitemap);
  sitemapRoutes.forEach(route => {
    const loc = `https://www.dsmcontabilidade.digital/${route.path}`;
    sitemapXml += `  <url>\n`;
    sitemapXml += `    <loc>${loc}</loc>\n`;
    sitemapXml += `    <lastmod>${route.post ? route.post.date : new Date().toISOString().slice(0, 10)}</lastmod>\n`;
    sitemapXml += `    <changefreq>weekly</changefreq>\n`;
    sitemapXml += `    <priority>${route.priority}</priority>\n`;
    sitemapXml += `  </url>\n`;
  });

  sitemapXml += `</urlset>\n`;

  const sitemapOutputPath = path.join(distPath, 'sitemap.xml');
  fs.writeFileSync(sitemapOutputPath, sitemapXml, 'utf8');
  console.log(`✅ sitemap.xml compilado com sucesso com ${sitemapRoutes.length} URLs!`);

  // ----------------------------------------------------
  // NETLIFY REDIRECTS GENERATION
  // ----------------------------------------------------
  console.log("⚙️ Criando arquivo _redirects para hospedagem Netlify...");
  const redirectsContent = `/*    /index.html   200\n`;
  const redirectsOutputPath = path.join(distPath, '_redirects');
  fs.writeFileSync(redirectsOutputPath, redirectsContent, 'utf8');
  console.log("✅ Arquivo _redirects criado com sucesso!");
}

runPrerender().catch(err => {
  console.error("❌ Ocorreu um erro no pipeline de pré-renderização:", err);
  process.exit(1);
});
