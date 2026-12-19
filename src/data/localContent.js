/**
 * Conteúdo local das páginas /contabilidade-em/* (bairros, vilas, cidades e estados).
 * Usado pelo React (LocationPage) e pelo pré-render (prerender.js), para que o HTML
 * estático e a página no navegador mostrem o mesmo texto.
 *
 * Só usa dados conferidos em src/data/localFacts.json (Prefeitura de Curitiba e IBGE).
 * Não inventar números, endereços, depoimentos ou clientes aqui.
 */
let facts = null;
/** Carrega src/data/localFacts.json (o React importa o JSON; o prerender lê do disco). */
export function initLocalFacts(data) { facts = data; }

export const SITE = 'https://www.dsmcontabilidade.digital';
export const DSM_ADDRESS = 'Rua Deputado Atílio de Almeida Barbosa, 76, Bacacheri, Curitiba – PR';
export const DSM_PHONE = '(41) 99143-0464';

const nf = new Intl.NumberFormat('pt-BR');
const fmt = (n) => nf.format(n);
const fmtKm2 = (n) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(n);

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// Variação estável de frases por página (mesmo resultado no build e no navegador).
function pick(seed, options) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return options[h % options.length];
}

function listPt(items) {
  if (items.length <= 1) return items.join('');
  return items.slice(0, -1).join(', ') + ' e ' + items[items.length - 1];
}

const bairroHref = (slug) => `/contabilidade-em/curitiba/bairro-${slug}`;
const cityHref = (slug) => `/contabilidade-em/regiao-metropolitana/${slug}`;

export function regionalOfBairro(slug) {
  return facts.regionais.filter((r) => r.bairros.some((b) => b.slug === slug));
}

const SERVICES = [
  { name: 'Abertura de empresa', href: '/abrir-empresa', text: 'abertura de empresa e de MEI, com orientação sobre a atividade e o endereço' },
  { name: 'Contabilidade mensal', href: '/contato', text: 'contabilidade mensal, com geração e apuração de todos os impostos das empresas atendidas' },
  { name: 'Departamento pessoal', href: '/contato', text: 'departamento pessoal e folha de pagamento para todas as empresas atendidas' },
  { name: 'Troca de contador', href: '/blog/como-trocar-de-contador-em-curitiba', text: 'troca de contador, com combinação do mês de transição' },
  { name: 'Condomínios', href: '/contabilidade-para-condominios', text: 'contabilidade, prestação de contas e folha para condomínios' },
];

function servicesFaq(where, seed) {
  return {
    q: `Quais serviços de contabilidade a DSM oferece ${where}?`,
    a: `${pick(seed + 's', ['Para empresas', 'Para negócios'])} ${where}, a DSM faz abertura de empresa e de MEI, contabilidade mensal com geração e apuração de todos os impostos, departamento pessoal com folha de pagamento e troca de contador. Também atende condomínios. O contrato é por tempo indeterminado e pode ser encerrado por qualquer das partes, sem fidelidade.`,
  };
}

function meiFaq(where) {
  return {
    q: `Quem é MEI ${where} precisa de contador?`,
    a: `Não é obrigatório. A formalização do MEI é gratuita no Portal do Empreendedor (gov.br). Mesmo assim, a DSM atende MEI ${where} quando o empreendedor quer ajuda com a rotina, com a declaração anual ou com a passagem para microempresa.`,
  };
}

function trocaFaq(where) {
  return {
    q: `Como trocar de contador tendo a empresa ${where}?`,
    a: 'Combine com os dois escritórios quem fecha o mês em andamento, quais arquivos e relatórios ficam com a empresa e a partir de quando começa o novo atendimento. O guia "Como trocar de contador em Curitiba sem parar a empresa", no blog da DSM, mostra o passo a passo.',
  };
}

/* ------------------------------------------------------------------ */
/* Bairros oficiais de Curitiba                                        */
/* ------------------------------------------------------------------ */
function buildBairro(name, slug) {
  const regs = regionalOfBairro(slug);
  const isSede = slug === 'bacacheri';
  const isCampoComprido = slug === 'campo-comprido';
  const where = `no bairro ${name}`;
  const regNames = regs.map((r) => r.name);
  const regLabel = isCampoComprido ? 'Fazendinha/Portão (porção sul) e Santa Felicidade (porção norte)' : regNames[0];
  const siblings = [];
  regs.forEach((r) => r.bairros.forEach((b) => { if (b.slug !== slug && !siblings.some((s) => s.slug === b.slug)) siblings.push(b); }));
  const reg = regs[0];
  const regPopText = isCampoComprido
    ? `A Regional Fazendinha/Portão atende cerca de ${fmt(regs[0].population2022)} habitantes e a Santa Felicidade, cerca de ${fmt(regs[1].population2022)}`
    : `A Regional ${reg.name} atende cerca de ${fmt(reg.population2022)} habitantes, somando ${reg.bairros.length} bairros`;

  const title = `Contabilidade em ${name}, Curitiba | DSM Contabilidade`;
  const description = `Contabilidade para empresas ${where}, Curitiba (Regional ${isCampoComprido ? 'Fazendinha/Portão e Santa Felicidade' : regLabel}): abertura de empresa, MEI, impostos e folha. Fale com o contador Davy.`;
  const h1 = `Contabilidade em ${name}, Curitiba`;
  const lead = isSede
    ? `A sede da DSM Contabilidade fica no Bacacheri, no Edifício Marsala. Empresas do bairro podem combinar o atendimento presencial ou resolver tudo pelo WhatsApp.`
    : `${pick(slug, ['Sua empresa fica', 'Seu negócio está', 'Vai abrir ou já tem empresa'])} ${where}? A DSM Contabilidade atende a partir da sede no Bacacheri, com conversa direta com o contador Davy Santos Morais e documentos enviados de forma digital.`;

  const factsList = [
    { label: 'Município', value: 'Curitiba – PR' },
    { label: 'Regional da Prefeitura', value: regLabel },
    { label: 'População da regional', value: isCampoComprido ? `${fmt(regs[0].population2022)} + ${fmt(regs[1].population2022)} hab.` : `${fmt(reg.population2022)} hab.` },
    { label: 'Sede da DSM', value: isSede ? 'No próprio bairro' : 'Bacacheri (Regional Boa Vista)' },
  ];

  const sections = [
    {
      h2: `O bairro ${name} e a Regional ${isCampoComprido ? 'Fazendinha/Portão e Santa Felicidade' : reg.name}`,
      paragraphs: [
        isCampoComprido
          ? `Campo Comprido é um dos 75 bairros oficiais de Curitiba. ${facts.campoComprido}`
          : `${name} é um dos 75 bairros oficiais de Curitiba e faz parte da Administração Regional ${reg.name}, ao lado de ${listPt(siblings.map((s) => s.name))}.`,
        `${regPopText}, segundo a Prefeitura de Curitiba com base no Censo 2022 do IBGE. É na regional que ficam os serviços municipais mais próximos de quem tem empresa ${where}.`,
      ],
    },
    {
      h2: `Abrir empresa ${where}`,
      paragraphs: [
        `Antes do registro, a Prefeitura de Curitiba analisa se a atividade pode funcionar no endereço escolhido, pela Consulta Prévia de Viabilidade. Esse cuidado evita alugar um ponto ${where} onde o alvará não seria liberado.`,
        `A DSM orienta a escolha da atividade, do tipo de empresa e do regime de impostos e acompanha o registro até a empresa poder emitir nota. O prazo depende do tipo de empresa e da análise dos órgãos envolvidos.`,
      ],
    },
    {
      h2: `Contabilidade mensal para empresas ${where}`,
      list: SERVICES.map((s) => ({ name: s.name, href: s.href, text: s.text })),
      paragraphs: [
        `${pick(slug + 'p', ['No primeiro contato, conte a atividade da empresa, quantos funcionários tem e quais rotinas quer delegar.', 'Na primeira conversa, diga o que a empresa faz, se tem funcionários e o que já está em dia.', 'Para receber uma proposta, informe a atividade, o número de funcionários e se a empresa já tem contador.'])} Não envie senhas nem documentos pessoais na primeira mensagem.`,
      ],
    },
  ];

  const faq = [
    {
      q: `A DSM Contabilidade atende empresas ${where}?`,
      a: isSede
        ? `Sim. A sede da DSM fica no Bacacheri, na ${DSM_ADDRESS}. O atendimento é de segunda a sexta, das 8h30 às 18h, e a visita pode ser combinada pelo WhatsApp ${DSM_PHONE}.`
        : `Sim. A DSM atende empresas ${where} a partir da sede no Bacacheri, na ${DSM_ADDRESS}. O primeiro contato pode ser pelo WhatsApp ${DSM_PHONE}, e a reunião presencial é combinada antes.`,
    },
    {
      q: `Em qual regional da Prefeitura fica o bairro ${name}?`,
      a: isCampoComprido
        ? facts.campoComprido
        : `O bairro ${name} pertence à Administração Regional ${reg.name}, que também atende ${listPt(siblings.map((s) => s.name))}. ${regPopText}, segundo a Prefeitura com base no Censo 2022.`,
    },
    {
      q: `Preciso de consulta prévia para abrir empresa ${where}?`,
      a: `Em Curitiba, a Consulta Prévia de Viabilidade mostra se a atividade é permitida no endereço antes do registro. Para um endereço ${where}, a DSM faz essa checagem com você antes de seguir com a abertura.`,
    },
    servicesFaq(where, slug),
    meiFaq(where),
    trocaFaq(where),
  ];

  const related = siblings.map((s) => ({ name: s.name, href: bairroHref(s.slug) }));
  const relatedTitle = isCampoComprido ? 'Bairros das Regionais Fazendinha/Portão e Santa Felicidade' : `Outros bairros da Regional ${reg.name}`;

  return {
    kind: 'bairro', name, title, description, h1, lead, facts: factsList, sections, faq,
    related, relatedTitle,
    breadcrumb: [{ name: 'Início', href: '/' }, { name: 'Curitiba e região', href: '/contabilidade-em/regiao-metropolitana' }, { name: name, href: bairroHref(slug) }],
    place: { '@type': 'Place', name: `${name}, Curitiba – PR`, containedInPlace: { '@type': 'City', name: 'Curitiba' } },
    keywords: [`contabilidade ${name.toLowerCase()}`, `contador ${name.toLowerCase()}`, `escritório de contabilidade ${name.toLowerCase()} curitiba`, `abrir empresa ${name.toLowerCase()}`],
    sources: [facts.sources.regionais, facts.sources.cpv, facts.sources.mei],
  };
}

/* ------------------------------------------------------------------ */
/* Vilas e regiões conhecidas (não oficiais)                           */
/* ------------------------------------------------------------------ */
function buildVila(name, slug) {
  const v = facts.vilas[slug] || {};
  const canonicalSlug = v.canonical ? bairroHref(v.canonical) : v.canonicalOfficial ? bairroHref(v.canonicalOfficial) : null;
  const parentName = v.parent || null;
  const reg = v.regional ? facts.regionais.find((r) => r.name === v.regional) : null;
  const where = `em ${name}`;
  const locText = parentName
    ? `${name} fica no bairro ${parentName}, em Curitiba${reg ? `, na área da Regional ${reg.name}` : ''}.`
    : reg
      ? `${name} fica na área atendida pela Administração Regional ${reg.name}, em Curitiba.`
      : v.parentHint
        ? `${name} é um nome usado para parte da região do bairro ${v.parentHint}, em Curitiba.`
        : `${name} é um dos nomes de vila e região que muitos curitibanos usam no dia a dia, além dos 75 bairros oficiais.`;
  const title = parentName ? `Contabilidade em ${name} (${parentName}), Curitiba | DSM` : `Contabilidade em ${name}, Curitiba | DSM Contabilidade`;
  const description = `Contador para empresas ${where}${parentName ? `, no bairro ${parentName}` : ''}, Curitiba: abertura de empresa, MEI, impostos e folha. Atendimento da DSM a partir do Bacacheri.`;
  const h1 = `Contabilidade em ${name}, Curitiba`;
  const lead = `${locText} A DSM Contabilidade atende empresas da região a partir da sede no Bacacheri, com conversa direta com o contador Davy Santos Morais.`;
  const factsList = [
    { label: 'Município', value: 'Curitiba – PR' },
    { label: 'Bairro oficial', value: parentName || v.parentHint || 'Conforme o endereço' },
    { label: 'Regional da Prefeitura', value: reg ? reg.name : 'Conforme o endereço' },
    { label: 'Sede da DSM', value: 'Bacacheri' },
  ];
  if (v.note) factsList.push({ label: 'Observação', value: v.note });
  const sections = [
    {
      h2: `Onde fica ${name}`,
      paragraphs: [
        locText + (v.note ? ' ' + v.note : ''),
        'Para cadastros na Prefeitura e na Receita, vale o bairro oficial que aparece no endereço do imóvel. A DSM confere esse dado antes de abrir a empresa.',
      ],
    },
    {
      h2: `Contabilidade para empresas ${where}`,
      list: SERVICES.map((s) => ({ name: s.name, href: s.href, text: s.text })),
      paragraphs: ['Na primeira mensagem, conte a atividade da empresa e o que precisa resolver. Não envie senhas nem documentos pessoais.'],
    },
  ];
  const faq = [
    { q: `A DSM Contabilidade atende empresas ${where}?`, a: `Sim. A DSM atende empresas ${where} a partir da sede no Bacacheri, na ${DSM_ADDRESS}. O contato pode começar pelo WhatsApp ${DSM_PHONE}.` },
    parentName
      ? { q: `${name} fica em qual bairro de Curitiba?`, a: `${name} fica no bairro ${parentName}${reg ? `, que pertence à Administração Regional ${reg.name}` : ''}.` }
      : { q: `Qual bairro usar no endereço de uma empresa ${where}?`, a: 'Use o bairro oficial que aparece no cadastro do imóvel na Prefeitura de Curitiba. A DSM confere isso na consulta prévia antes do registro.' },
    servicesFaq(where, slug),
    meiFaq(where),
  ];
  const related = [];
  if (v.parentSlug) related.push({ name: `Contabilidade no bairro ${parentName}`, href: bairroHref(v.parentSlug) });
  if (reg) reg.bairros.filter((b) => b.slug !== v.parentSlug).slice(0, 8).forEach((b) => related.push({ name: b.name, href: bairroHref(b.slug) }));
  if (!related.length) ['bacacheri', 'centro', 'cidade-industrial-cic', 'boqueirao'].forEach((s) => related.push({ name: { bacacheri: 'Bacacheri', centro: 'Centro', 'cidade-industrial-cic': 'Cidade Industrial (CIC)', boqueirao: 'Boqueirão' }[s], href: bairroHref(s) }));
  return {
    kind: 'vila', name, title, description, h1, lead, facts: factsList, sections, faq, related,
    relatedTitle: reg ? `Bairros da Regional ${reg.name}` : 'Outros bairros atendidos',
    canonical: canonicalSlug,
    breadcrumb: [{ name: 'Início', href: '/' }, { name: 'Curitiba e região', href: '/contabilidade-em/regiao-metropolitana' }, ...(v.parentSlug ? [{ name: parentName, href: bairroHref(v.parentSlug) }] : []), { name, href: bairroHref(slug) }],
    place: { '@type': 'Place', name: `${name}, Curitiba – PR`, containedInPlace: parentName ? { '@type': 'Place', name: `${parentName}, Curitiba` } : { '@type': 'City', name: 'Curitiba' } },
    keywords: [`contabilidade ${name.toLowerCase()}`, `contador ${name.toLowerCase()} curitiba`],
    sources: [facts.sources.regionais, facts.sources.mei],
  };
}

/* ------------------------------------------------------------------ */
/* Cidades da Região Metropolitana                                      */
/* ------------------------------------------------------------------ */
function buildCity(name, slug) {
  const c = facts.cities[slug];
  if (!c) return null;
  const where = `em ${name}`;
  const near = c.nearest.map((n) => ({ ...facts.cities[n.slug], slug: n.slug, km: n.km }));
  const title = `Escritório de Contabilidade em ${name} – PR | DSM Contabilidade`;
  const description = `Contabilidade para empresas ${where} (${fmt(c.population2022)} habitantes, IBGE 2022): abertura de empresa, MEI, impostos e folha. DSM Contabilidade, a cerca de ${c.kmFromDSM} km, em Curitiba.`;
  const h1 = `Escritório de contabilidade em ${name}`;
  const lead = `${pick(slug, ['Tem empresa', 'Vai abrir empresa', 'Precisa de contador para sua empresa'])} ${where}? A DSM Contabilidade fica no Bacacheri, em Curitiba, a cerca de ${c.kmFromDSM} km em linha reta do centro de ${name}. O atendimento é feito pelo WhatsApp e por documentos digitais, com reunião presencial combinada quando for preciso.`;
  const factsList = [
    { label: 'População (IBGE 2022)', value: `${fmt(c.population2022)} habitantes` },
    { label: 'Área do município', value: `${fmtKm2(c.areaKm2)} km²` },
    { label: 'Densidade', value: `${fmtKm2(c.density)} hab./km²` },
    { label: 'Até a sede da DSM', value: `cerca de ${c.kmFromDSM} km em linha reta` },
  ];
  const sizeText = c.population2022 >= 100000
    ? `${name} tem ${fmt(c.population2022)} habitantes, segundo o Censo 2022 do IBGE, e é um dos municípios mais populosos da Região Metropolitana de Curitiba.`
    : `${name} tem ${fmt(c.population2022)} habitantes e ${fmtKm2(c.areaKm2)} km² de área, segundo o Censo 2022 do IBGE.`;
  const sections = [
    {
      h2: `${name} na Região Metropolitana de Curitiba`,
      paragraphs: [
        `${sizeText} A densidade é de ${fmtKm2(c.density)} habitantes por km². Os municípios da lista da DSM mais próximos são ${listPt(near.map((n) => `${n.name} (cerca de ${n.km} km)`))}.`,
        `A empresa com sede ${where} faz a inscrição municipal e pede o alvará na Prefeitura de ${name}, e não na de Curitiba. Por isso a abertura começa pela consulta de viabilidade do próprio município.`,
      ],
    },
    {
      h2: `Contador em Curitiba para empresa ${where}`,
      paragraphs: [
        `Não é preciso que o escritório de contabilidade fique na mesma cidade da empresa. A DSM cuida da rotina contábil, dos impostos e da folha a partir de Curitiba, enquanto os registros municipais continuam ${where}.`,
      ],
      list: SERVICES.map((s) => ({ name: s.name, href: s.href, text: s.text })),
    },
  ];
  const faq = [
    { q: `A DSM Contabilidade atende empresas ${where}?`, a: `Sim. A sede fica no Bacacheri, em Curitiba, a cerca de ${c.kmFromDSM} km em linha reta do centro de ${name}. O atendimento começa pelo WhatsApp ${DSM_PHONE}, e a reunião presencial é combinada antes.` },
    { q: `Onde se pede o alvará de uma empresa ${where}?`, a: `Na Prefeitura de ${name}. A inscrição municipal e o alvará de funcionamento são do município onde a empresa está instalada. A DSM orienta a consulta de viabilidade antes do registro.` },
    { q: `Uma empresa de ${name} pode ter contador em Curitiba?`, a: `Pode. O escritório de contabilidade não precisa ficar no mesmo município. Os registros e impostos municipais continuam ligados a ${name}, e a DSM acompanha essas obrigações à distância.` },
    { q: `Quantos habitantes tem ${name}?`, a: `${fmt(c.population2022)} habitantes, segundo o Censo 2022 do IBGE, em uma área de ${fmtKm2(c.areaKm2)} km².` },
    servicesFaq(where, slug),
    meiFaq(where),
  ];
  return {
    kind: 'cidade', name, title, description, h1, lead, facts: factsList, sections, faq,
    related: near.map((n) => ({ name: n.name, href: cityHref(n.slug), note: `cerca de ${n.km} km` })),
    relatedTitle: `Cidades próximas de ${name}`,
    breadcrumb: [{ name: 'Início', href: '/' }, { name: 'Curitiba e região', href: '/contabilidade-em/regiao-metropolitana' }, { name, href: cityHref(slug) }],
    place: { '@type': 'City', name: `${name}, PR`, address: { '@type': 'PostalAddress', addressLocality: name, addressRegion: 'PR', addressCountry: 'BR' } },
    keywords: [`contabilidade ${name.toLowerCase()}`, `escritório de contabilidade em ${name.toLowerCase()}`, `contador ${name.toLowerCase()}`, `abrir empresa em ${name.toLowerCase()}`],
    sources: [facts.sources.ibge, facts.sources.mei],
  };
}

/* ------------------------------------------------------------------ */
/* Estados (atendimento a distância)                                    */
/* ------------------------------------------------------------------ */
function buildEstado(name, slug) {
  const clean = name.replace(/\s*\(.+\)$/, '');
  const where = clean === 'Paraná' ? 'no Paraná' : clean === 'Santa Catarina' ? 'em Santa Catarina' : 'no Rio Grande do Sul';
  return {
    kind: 'estado', name: clean,
    title: `Contabilidade para empresas ${where} | DSM Contabilidade`,
    description: `Contabilidade a distância para empresas ${where}, a partir de Curitiba: rotina contábil, impostos e folha com a DSM Contabilidade.`,
    h1: `Contabilidade para empresas ${where}`,
    lead: `A DSM Contabilidade fica no Bacacheri, em Curitiba, e atende empresas ${where} com documentos digitais e conversa pelo WhatsApp.`,
    facts: [{ label: 'Sede da DSM', value: 'Bacacheri, Curitiba – PR' }, { label: 'Atendimento', value: 'A distância, com reunião combinada' }],
    sections: [{ h2: `Como funciona o atendimento ${where}`, paragraphs: [`Os registros estaduais e municipais da empresa continuam no estado e no município onde ela está. A DSM cuida da rotina contábil, dos impostos e da folha e combina com você o envio mensal dos documentos.`], list: SERVICES.map((s) => ({ name: s.name, href: s.href, text: s.text })) }],
    faq: [
      { q: `A DSM atende empresas ${where}?`, a: `Sim, a distância, a partir da sede no Bacacheri, em Curitiba. O primeiro contato pode ser pelo WhatsApp ${DSM_PHONE}.` },
      servicesFaq(where, slug),
    ],
    related: [{ name: 'Curitiba e região metropolitana', href: '/contabilidade-em/regiao-metropolitana' }, { name: 'Bacacheri (sede)', href: bairroHref('bacacheri') }],
    relatedTitle: 'Veja também',
    breadcrumb: [{ name: 'Início', href: '/' }, { name: clean, href: `/contabilidade-em/${slug}` }],
    place: { '@type': 'State', name: clean },
    keywords: [`contabilidade ${clean.toLowerCase()}`],
    sources: [],
  };
}

/**
 * @param {{name:string, slug:string, type:string}} loc slug como em locations.ts (ex.: "curitiba/bairro-batel")
 */
export function buildLocalPage(loc) {
  const last = loc.slug.split('/').pop().replace(/^bairro-/, '');
  if (loc.type === 'cidade_metropolitana') return buildCity(loc.name, last);
  if (loc.type === 'estado') return buildEstado(loc.name, loc.slug);
  if (loc.type === 'bairro_popular') return buildVila(loc.name, last);
  if (loc.type === 'bairro_oficial' && loc.slug !== 'curitiba') return buildBairro(loc.name, last);
  return null;
}

/** JSON-LD das páginas locais: breadcrumb + WebPage com o lugar e o serviço. */
export function localSchemas(page, canonicalUrl) {
  if (!page) return [];
  return [
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: page.breadcrumb.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, item: SITE + b.href })),
    },
    {
      '@context': 'https://schema.org', '@type': 'WebPage', name: page.title, description: page.description, url: canonicalUrl, inLanguage: 'pt-BR',
      isPartOf: { '@type': 'WebSite', name: 'DSM Contabilidade', url: SITE },
      about: page.place,
      mainEntity: {
        '@type': 'Service', serviceType: 'Contabilidade para empresas', name: page.h1,
        provider: { '@id': SITE + '/#identity' }, areaServed: page.place,
      },
    },
  ];
}
