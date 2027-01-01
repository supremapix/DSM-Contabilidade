/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { MapPin, Phone, CheckCircle, Clock, ShieldCheck, ArrowLeft, Search, Building2, ChevronRight, MessageSquare, AlertCircle, Sparkles } from 'lucide-react';
import { getAllLocations, getLocationBySlug, DSM_COORDS } from '../data/locations';
import EnhancedSEO from './EnhancedSEO';
import faqData from '../data/faqs.json';
import localFactsData from '../data/localFacts.json';
import { buildLocalPage, initLocalFacts, localSchemas, SITE } from '../data/localContent.js';

initLocalFacts(localFactsData);

export default function LocationPage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Reconstruct the full path slug directly from URL matching
  // Remove "/contabilidade-em/" from the start to yield the pure location slug
  const decodedPath = decodeURIComponent(pathname);
  const fullSlug = decodedPath.replace(/^\/contabilidade-em\//, '').replace(/\/+$/, '');

  let location = getLocationBySlug(fullSlug);
  const allLocations = getAllLocations();

  // Robust fallback: if fullSlug did not match perfectly, match using segments (crucial for SEO crawlers)
  if (!location) {
    const parts = fullSlug.split('/');
    const lastPart = parts[parts.length - 1];
    if (lastPart) {
      const cleanParam = lastPart.replace(/^bairro-/, '').toLowerCase();
      location = allLocations.find(l => {
        const lClean = l.slug.toLowerCase().replace(/\/+$/, '');
        return lClean === cleanParam || 
               lClean.endsWith(`/${cleanParam}`) || 
               lClean.endsWith(`-${cleanParam}`);
      });
    }
  }

  // Scroll to top on navigation to secondary pages
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [fullSlug]);

  if (!location) {
    // Elegant fallback page if location not directly indexed in pathing patterns
    const foundSuggestions = searchQuery.trim() === '' 
      ? allLocations.slice(0, 8) 
      : allLocations.filter(l => l.name.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 8);

    return (
      <div className="py-16 min-h-[70vh] bg-slate-50 flex items-center justify-center text-slate-800">
        <div className="max-w-xl mx-auto px-4 text-center space-y-6">
          <AlertCircle className="mx-auto text-blue-700" size={64} />
          <h1 className="text-3xl font-black text-slate-900 font-display">Região não encontrada</h1>
          <p className="text-slate-600">
            A DSM Contabilidade atende em <strong>toda Curitiba, região metropolitana, Paraná e sul do Brasil</strong>. Digite seu bairro ou cidade abaixo para abrir seu portal exclusivo.
          </p>
          
          <div className="relative">
            <Search className="absolute left-4 top-3 text-slate-400" size={20} />
            <input 
              type="text"
              placeholder="Digite seu bairro ou cidade..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border-2 border-slate-200 rounded-xl py-3 pl-12 pr-4 text-slate-850 font-bold focus:border-blue-500 scale-100"
            />
          </div>

          <div className="flex flex-wrap gap-2 justify-center pt-2">
            {foundSuggestions.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setSearchQuery('');
                  navigate(`/contabilidade-em/${s.slug}`);
                }}
                className="text-xs bg-blue-50 border border-blue-100 text-blue-800 font-semibold px-3 py-1.5 rounded-full hover:bg-blue-100 scale-100 cursor-pointer"
              >
                {s.name}
              </button>
            ))}
          </div>

          <div className="pt-4">
            <Link to="/" className="text-blue-700 hover:text-blue-900 font-bold inline-flex items-center gap-2">
              <ArrowLeft size={16} /> Voltar para a Página Inicial
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Handle local dynamic form submit directly to WhatsApp
  const handleLocalFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const nome = formData.get('nome') as string;
    const whats = formData.get('whatsapp') as string;
    const servico = formData.get('servico') as string;
    const msg = formData.get('mensagem') as string;

    const chatText = `Olá DSM Contabilidade! Gostaria de um orçamento/contato exclusivo para minha empresa em *${location.name}*.\n\n` + 
                     `*Nome:* ${nome}\n` + 
                     `*WhatsApp:* ${whats}\n` + 
                     `*Serviço Desejado:* ${servico}\n` + 
                     `*Mensagem:* ${msg}`;

    window.open(`https://api.whatsapp.com/send?phone=5541991430464&text=${encodeURIComponent(chatText)}`, '_blank');
  };

  const isBacacheri = fullSlug === 'curitiba/bairro-bacacheri';
  const isBoaVista = fullSlug === 'curitiba/bairro-boa-vista';
  const isAguaVerde = fullSlug === 'curitiba/bairro-agua-verde';
  const isBatel = fullSlug === 'curitiba/bairro-batel';
  const reviewedLocalFaqs = ({ 'curitiba/bairro-centro': faqData.centro, 'curitiba/bairro-santa-felicidade': faqData['santa-felicidade'], 'curitiba/bairro-portao': faqData.portao, 'curitiba/bairro-pinheirinho': faqData.pinheirinho, 'curitiba/bairro-boqueirao': faqData.boqueirao, 'curitiba/bairro-cajuru': faqData.cajuru, 'curitiba/bairro-sitio-cercado': faqData['sitio-cercado'], 'curitiba/bairro-cidade-industrial-cic': faqData['cidade-industrial-cic'], 'curitiba/bairro-capao-raso': faqData['capao-raso'], 'curitiba/bairro-hauer': faqData.hauer, 'curitiba/bairro-campo-comprido': faqData['campo-comprido'], 'curitiba/bairro-uberaba': faqData.uberaba, 'curitiba/bairro-xaxim': faqData.xaxim, 'curitiba/bairro-fazendinha': faqData.fazendinha, 'curitiba/bairro-santa-candida': faqData['santa-candida'], 'curitiba/bairro-tingui': faqData.tingui, 'curitiba/bairro-novo-mundo': faqData['novo-mundo'], 'curitiba/bairro-alto-boqueirao': faqData['alto-boqueirao'], 'curitiba/bairro-taruma': faqData.taruma, 'curitiba/bairro-sao-braz': faqData['sao-braz'], 'curitiba/bairro-bairro-alto': faqData['bairro-alto'], 'curitiba/bairro-cabral': faqData.cabral, 'curitiba/bairro-juveve': faqData.juveve, 'curitiba/bairro-bigorrilho': faqData.bigorrilho, 'curitiba/bairro-alto-da-rua-xv': faqData['alto-da-rua-xv'], 'curitiba/bairro-hugo-lange': faqData['hugo-lange'], 'curitiba/bairro-jardim-social': faqData['jardim-social'], 'curitiba/bairro-cristo-rei': faqData['cristo-rei'], 'curitiba/bairro-ahu': faqData['ahu'], 'curitiba/bairro-jardim-botanico': faqData['jardim-botanico'], 'curitiba/bairro-jardim-das-americas': faqData['jardim-das-americas'], 'curitiba/bairro-capao-da-imbuia': faqData['capao-da-imbuia'], 'curitiba/bairro-alto-da-gloria': faqData['alto-da-gloria'], 'curitiba/bairro-centro-civico': faqData['centro-civico'], 'curitiba/bairro-bom-retiro': faqData['bom-retiro'], 'curitiba/bairro-merces': faqData['merces'] } as Record<string, typeof faqData.batel | undefined>)[fullSlug];
  // Páginas com texto revisado à mão (FAQ própria em faqs.json). As demais usam o conteúdo local de localContent.js.
  const curated = isBacacheri || isBoaVista || isAguaVerde || isBatel || !!reviewedLocalFaqs;
  const isReviewedLocal = true;
  const local = buildLocalPage(location) as any;
  const whereText = curated ? `no ${location.name}` : local?.kind === 'bairro' ? `no bairro ${location.name}` : local?.kind === 'estado' ? (local.h1 as string).replace(/^Contabilidade para empresas /, '') : `em ${location.name}`;
  const curitibaSuffix = local && (local.kind === 'cidade' || local.kind === 'estado') ? '' : ', em Curitiba';
  const curatedFaqs = isBacacheri ? faqData.bacacheri : isBoaVista ? faqData['boa-vista'] : isAguaVerde ? faqData['agua-verde'] : isBatel ? faqData.batel : reviewedLocalFaqs;
  const localFaqs = curated ? curatedFaqs : local?.faq;
  const canonicalUrl = local?.canonical ? SITE + local.canonical : SITE + '/contabilidade-em/' + location.slug;
  const schemas = localSchemas(local, canonicalUrl);
  const boaVistaDescription = 'Contabilidade mensal e folha para empresas do Boa Vista, em Curitiba. Saiba o que comparar antes de trocar de escritório. A sede da DSM fica no Bacacheri.';
  const aguaVerdeDescription = 'Contabilidade mensal, consultoria fiscal e folha para empresas no Água Verde, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.';
  const batelDescription = 'Contabilidade mensal, consultoria fiscal e folha para empresas no Batel, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.';
  const reviewedLocalDescription = ({ 'curitiba/bairro-centro': 'Contabilidade mensal, consultoria fiscal e folha para empresas no Centro de Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-santa-felicidade': 'Contabilidade, folha de pagamento e impostos para restaurantes e empresas no Santa Felicidade, em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-portao': 'Contabilidade mensal, departamento pessoal e folha para empresas no Portão, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-pinheirinho': 'Contabilidade, atendimento para MEI e folha de pagamento para empresas no Pinheirinho, em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-boqueirao': 'Contabilidade mensal, consultoria fiscal e folha para o comércio e empresas no Boqueirão, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-cajuru': 'Contabilidade mensal, departamento pessoal e folha para empresas no Cajuru, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-sitio-cercado': 'Contabilidade, atendimento para MEI e abertura de empresas no Sítio Cercado, em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-cidade-industrial-cic': 'Contabilidade, departamento pessoal e folha de pagamento para indústrias e empresas na Cidade Industrial (CIC), em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-capao-raso': 'Contabilidade mensal, atendimento para MEI e folha para o comércio no Capão Raso, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-hauer': 'Contabilidade mensal, consultoria fiscal e folha para lojas e empresas no Hauer, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-campo-comprido': 'Contabilidade mensal, consultoria fiscal e folha para prestadores de serviços e empresas no Campo Comprido, em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-uberaba': 'Contabilidade mensal, departamento pessoal e folha para oficinas e comércios no Uberaba, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-xaxim': 'Contabilidade mensal, consultoria fiscal e folha para o comércio no Xaxim, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-fazendinha': 'Contabilidade mensal, atendimento para MEI e folha para o comércio no Fazendinha, em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-santa-candida': 'Contabilidade mensal, departamento pessoal e folha para empresas no Santa Cândida, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-tingui': 'Contabilidade mensal, consultoria fiscal e folha para clínicas e empresas no Tingui, em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-novo-mundo': 'Contabilidade mensal, atendimento para MEI e folha para o comércio no Novo Mundo, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-alto-boqueirao': 'Contabilidade mensal, departamento pessoal e folha para lojas e empresas no Alto Boqueirão, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-taruma': 'Contabilidade mensal, consultoria fiscal e folha para empresas no Tarumã, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-sao-braz': 'Contabilidade mensal, consultoria fiscal e folha para restaurantes e empresas no São Braz, em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-bairro-alto': 'Contabilidade mensal, atendimento para MEI e folha para o comércio no Bairro Alto, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-cabral': 'Contabilidade mensal, consultoria fiscal e folha para lojas e empresas no Cabral, em Curitiba. A sede da DSM fica no Bacacheri, bairro vizinho; fale com Davy Santos Morais.', 'curitiba/bairro-juveve': 'Contabilidade mensal, consultoria fiscal e folha para clínicas e prestadores de serviços no Juvevê, em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-bigorrilho': 'Contabilidade mensal, departamento pessoal e folha para restaurantes, cafés e empresas no Bigorrilho, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-alto-da-rua-xv': 'Contabilidade mensal, consultoria fiscal e folha para o comércio e prestadores de serviços no Alto da Rua XV, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-hugo-lange': 'Contabilidade mensal, consultoria fiscal e folha para clínicas e prestadores de serviços no Hugo Lange, em Curitiba. A sede da DSM fica no Bacacheri.', 'curitiba/bairro-jardim-social': 'Contabilidade mensal, atendimento para MEI e folha para o comércio local no Jardim Social, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-cristo-rei': 'Contabilidade mensal, departamento pessoal e folha para clínicas, comércio e empresas no Cristo Rei, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-ahu': 'Contabilidade mensal, consultoria fiscal e folha para escritórios, clínicas e empresas no Ahú, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-jardim-botanico': 'Contabilidade mensal, departamento pessoal e folha para comércios e empresas no Jardim Botânico, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-jardim-das-americas': 'Contabilidade mensal, atendimento para MEI e folha para lojas e comércios no Jardim das Américas, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-capao-da-imbuia': 'Contabilidade mensal, consultoria fiscal e folha para comércios e empresas no Capão da Imbuia, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-alto-da-gloria': 'Contabilidade mensal, consultoria fiscal e folha para lojas, comércios e empresas no Alto da Glória, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-centro-civico': 'Contabilidade mensal, departamento pessoal e folha para empresas e prestadores de serviços no Centro Cívico, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-bom-retiro': 'Contabilidade mensal, atendimento para MEI e folha para pequenos negócios e empresas no Bom Retiro, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.', 'curitiba/bairro-merces': 'Contabilidade mensal, consultoria fiscal e folha para comércios, restaurantes e empresas no Mercês, em Curitiba. A sede da DSM fica no Bacacheri; fale com Davy Santos Morais.' } as Record<string, string | undefined>)[fullSlug];
  const cartoonIllustration = ({
    'curitiba/bairro-centro': { src: '/images/cartoon/contabilidade-centro-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com lojista sobre contabilidade para empresas no Centro de Curitiba', caption: 'Contabilidade para empresas no Centro, com atendimento a partir da sede da DSM no Bacacheri.' },
    'curitiba/bairro-santa-felicidade': { src: '/images/cartoon/contabilidade-santa-felicidade-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com dono de restaurante sobre folha de pagamento no Santa Felicidade, Curitiba', caption: 'Folha de pagamento e impostos para restaurantes e empresas no Santa Felicidade.' },
    'curitiba/bairro-portao': { src: '/images/cartoon/contabilidade-portao-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM organizando departamento pessoal com empresária de comércio no Portão, Curitiba', caption: 'Departamento pessoal e folha de pagamento para empresas no Portão.' },
    'curitiba/bairro-pinheirinho': { src: '/images/cartoon/contabilidade-pinheirinho-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM ajudando microempreendedora MEI a abrir empresa no Pinheirinho, Curitiba', caption: 'Abertura de empresa e atendimento para MEI no Pinheirinho.' },
    'curitiba/bairro-boqueirao': { src: '/images/cartoon/contabilidade-boqueirao-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com lojista sobre impostos e contabilidade do comércio no Boqueirão, Curitiba', caption: 'Contabilidade e impostos para o comércio no Boqueirão.' },
    'curitiba/bairro-cajuru': { src: '/images/cartoon/contabilidade-cajuru-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com dono de oficina sobre folha de pagamento no Cajuru, Curitiba', caption: 'Folha de pagamento e departamento pessoal para empresas no Cajuru.' },
    'curitiba/bairro-sitio-cercado': { src: '/images/cartoon/contabilidade-sitio-cercado-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM ajudando microempreendedora de mercadinho a formalizar o negócio no Sítio Cercado, Curitiba', caption: 'Abertura de empresa e atendimento para MEI no Sítio Cercado.' },
    'curitiba/bairro-cidade-industrial-cic': { src: '/images/cartoon/contabilidade-cidade-industrial-cic-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM em reunião com gestor de indústria sobre folha de pagamento na Cidade Industrial (CIC), Curitiba', caption: 'Departamento pessoal e folha de pagamento para indústrias e empresas no CIC.' },
    'curitiba/bairro-capao-raso': { src: '/images/cartoon/contabilidade-capao-raso-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante MEI sobre abertura de empresa e impostos no Capão Raso, Curitiba', caption: 'Abertura de empresa e atendimento para MEI no comércio do Capão Raso.' },
    'curitiba/bairro-hauer': { src: '/images/cartoon/contabilidade-hauer-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com lojista sobre contabilidade e impostos no Hauer, Curitiba', caption: 'Contabilidade e impostos para lojas e empresas no Hauer.' },
    'curitiba/bairro-campo-comprido': { src: '/images/cartoon/contabilidade-campo-comprido-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM em reunião com prestador de serviços sobre folha de pagamento no Campo Comprido, Curitiba', caption: 'Folha de pagamento e contabilidade para prestadores de serviços no Campo Comprido.' },
    'curitiba/bairro-uberaba': { src: '/images/cartoon/contabilidade-uberaba-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com dono de oficina sobre folha de pagamento e impostos no Uberaba, Curitiba', caption: 'Departamento pessoal e folha de pagamento para oficinas e comércios no Uberaba.'  },
    'curitiba/bairro-xaxim': { src: '/images/cartoon/contabilidade-xaxim-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com lojista sobre contabilidade e impostos no Xaxim, Curitiba', caption: 'Contabilidade e impostos para o comércio no Xaxim.' },
    'curitiba/bairro-fazendinha': { src: '/images/cartoon/contabilidade-fazendinha-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM ajudando microempreendedora de lanchonete com guias e contabilidade no Fazendinha, Curitiba', caption: 'Atendimento para MEI e contabilidade para o comércio no Fazendinha.' },
    'curitiba/bairro-santa-candida': { src: '/images/cartoon/contabilidade-santa-candida-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com casal dono de loja de autopeças sobre folha de pagamento no Santa Cândida, Curitiba', caption: 'Folha de pagamento e departamento pessoal para empresas no Santa Cândida.' },
    'curitiba/bairro-tingui': { src: '/images/cartoon/contabilidade-tingui-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM mostrando gráficos em tablet para dona de clínica que vai abrir empresa no Tingui, Curitiba', caption: 'Abertura de empresa e contabilidade para clínicas e empresas no Tingui.' },
    'curitiba/bairro-novo-mundo': { src: '/images/cartoon/contabilidade-novo-mundo-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante sobre abertura de empresa e impostos no Novo Mundo, Curitiba', caption: 'Abertura de empresa e atendimento para MEI no comércio do Novo Mundo.' },
    'curitiba/bairro-alto-boqueirao': { src: '/images/cartoon/contabilidade-alto-boqueirao-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM mostrando gráficos em tablet para dona de loja de roupas sobre folha de pagamento no Alto Boqueirão, Curitiba', caption: 'Folha de pagamento e departamento pessoal para lojas e empresas no Alto Boqueirão.' },
    'curitiba/bairro-taruma': { src: '/images/cartoon/contabilidade-taruma-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com empresário sobre contabilidade e impostos no Tarumã, Curitiba, com o hipódromo do Jockey ao fundo', caption: 'Contabilidade e impostos para empresas no Tarumã.' },
    'curitiba/bairro-sao-braz': { src: '/images/cartoon/contabilidade-sao-braz-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com dona de restaurante sobre folha de pagamento no São Braz, Curitiba', caption: 'Folha de pagamento e contabilidade para restaurantes e empresas no São Braz.' },
    'curitiba/bairro-bairro-alto': { src: '/images/cartoon/contabilidade-bairro-alto-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante sobre contabilidade e impostos no Bairro Alto, Curitiba, com ônibus biarticulado no terminal ao fundo', caption: 'Contabilidade e impostos para o comércio no Bairro Alto.' },
    'curitiba/bairro-cabral': { src: '/images/cartoon/contabilidade-cabral-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com empresária sobre contabilidade e folha de pagamento no Cabral, Curitiba, com o terminal e ônibus biarticulado ao fundo', caption: 'Contabilidade e folha de pagamento para empresas no Cabral.' },
    'curitiba/bairro-juveve': { src: '/images/cartoon/contabilidade-juveve-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM mostrando gráficos em tablet para dona de clínica sobre abertura de empresa no Juvevê, Curitiba, em avenida arborizada', caption: 'Abertura de empresa e contabilidade para clínicas e prestadores no Juvevê.' },
    'curitiba/bairro-bigorrilho': { src: '/images/cartoon/contabilidade-bigorrilho-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com empresária em café sobre folha de pagamento no Bigorrilho, Curitiba, com praça e fonte ao fundo', caption: 'Folha de pagamento e contabilidade para restaurantes, cafés e empresas no Bigorrilho.' }, 'curitiba/bairro-alto-da-rua-xv': { src: '/images/cartoon/contabilidade-alto-da-rua-xv-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com lojista sobre contabilidade e impostos no Alto da Rua XV, Curitiba, com o comércio da região central-leste ao fundo', caption: 'Contabilidade e impostos para o comércio e serviços no Alto da Rua XV.' }, 'curitiba/bairro-hugo-lange': { src: '/images/cartoon/contabilidade-hugo-lange-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com dona de clínica sobre contabilidade e folha de pagamento no Hugo Lange, Curitiba, em rua arborizada', caption: 'Contabilidade e folha para clínicas e prestadores de serviços no Hugo Lange.' }, 'curitiba/bairro-jardim-social': { src: '/images/cartoon/contabilidade-jardim-social-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante local sobre abertura de empresa e contabilidade no Jardim Social, Curitiba, em rua arborizada', caption: 'Abertura de empresa e contabilidade para o comércio local no Jardim Social.' }, 'curitiba/bairro-cristo-rei': { src: '/images/cartoon/contabilidade-cristo-rei-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com empresário sobre departamento pessoal e impostos no Cristo Rei, Curitiba, com o Jardim Botânico ao fundo', caption: 'Departamento pessoal, impostos e contabilidade para empresas no Cristo Rei.' }, 'curitiba/bairro-ahu': { src: '/images/cartoon/contabilidade-ahu-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com advogada sobre contabilidade e folha de pagamento no Ahú, Curitiba, na região da Av. Anita Garibaldi e do Tribunal', caption: 'Contabilidade e folha para escritórios e empresas no Ahú.' }, 'curitiba/bairro-jardim-botanico': { src: '/images/cartoon/contabilidade-jardim-botanico-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante sobre contabilidade e impostos no Jardim Botânico, Curitiba, com a estufa do Jardim Botânico ao fundo', caption: 'Contabilidade e impostos para o comércio no Jardim Botânico.' }, 'curitiba/bairro-jardim-das-americas': { src: '/images/cartoon/contabilidade-jardim-das-americas-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com lojista sobre abertura de empresa e contabilidade no Jardim das Américas, Curitiba, na Av. Nossa Senhora de Lourdes', caption: 'Abertura de empresa e contabilidade para lojas no Jardim das Américas.' }, 'curitiba/bairro-capao-da-imbuia': { src: '/images/cartoon/contabilidade-capao-da-imbuia-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com comerciante sobre departamento pessoal e impostos no Capão da Imbuia, Curitiba, na Av. Victor Ferreira do Amaral', caption: 'Departamento pessoal, impostos e contabilidade para empresas no Capão da Imbuia.' }, 'curitiba/bairro-alto-da-gloria': { src: '/images/cartoon/contabilidade-alto-da-gloria-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com dona de loja sobre contabilidade e impostos no Alto da Glória, Curitiba, em rua comercial arborizada da região central próxima ao Passeio Público', caption: 'Contabilidade e impostos para lojas e empresas no Alto da Glória.' }, 'curitiba/bairro-centro-civico': { src: '/images/cartoon/contabilidade-centro-civico-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com empresário sobre contabilidade e folha de pagamento no Centro Cívico, Curitiba, em frente a prédio público moderno na Av. Cândido de Abreu', caption: 'Contabilidade e folha para empresas no Centro Cívico.' }, 'curitiba/bairro-bom-retiro': { src: '/images/cartoon/contabilidade-bom-retiro-cartoon.svg', alt: 'Ilustração em cartoon de contador da DSM conversando com casal dono de pequeno negócio sobre contabilidade e abertura de empresa no Bom Retiro, Curitiba, em rua residencial tranquila próxima ao centro histórico', caption: 'Contabilidade para pequenos negócios no Bom Retiro.' }, 'curitiba/bairro-merces': { src: '/images/cartoon/contabilidade-merces-cartoon.svg', alt: 'Ilustração em cartoon de contadora da DSM conversando com comerciante sobre contabilidade e impostos no Mercês, Curitiba, na Av. Manoel Ribas com vista urbana ao fundo', caption: 'Contabilidade e impostos para comércios e empresas no Mercês.' },
  } as Record<string, { src: string; alt: string; caption: string } | undefined>)[fullSlug];
  const reviewedDescription = isBoaVista ? boaVistaDescription : isAguaVerde ? aguaVerdeDescription : isBatel ? batelDescription : reviewedLocalDescription;
  const getPageTitle = () => {
    if (isBoaVista) return 'Contabilidade no Boa Vista, Curitiba | DSM Contabilidade';
    if (isAguaVerde) return 'Contabilidade no Água Verde, Curitiba | DSM Contabilidade';
    if (isBatel) return 'Contabilidade no Batel, Curitiba | DSM Contabilidade';
    if (isBacacheri) return 'Contabilidade no Bacacheri, Curitiba | DSM Contabilidade';
    if (reviewedLocalFaqs) return `Contabilidade no ${location.name}, Curitiba | DSM Contabilidade`;
    if (local?.title) return local.title;
    if (location.type === 'estado') {
      return `Contabilidade em ${location.name} | Abertura de Empresa Fácil — DSM`;
    }
    if (location.type === 'cidade_metropolitana') {
      return `Escritório de Contabilidade em ${location.name} / RMC | DSM Contabilidade`;
    }
    return `Contabilidade no Bairro ${location.name} em Curitiba | DSM Contabilidade`;
  };

  const getSubHeading = () => {
    if (reviewedDescription) return reviewedDescription;
    if (isBacacheri) return 'Contabilidade para empresas no Bacacheri, com atendimento na sede da DSM em Curitiba. Converse sobre abertura, troca de contador ou organização das rotinas da sua empresa.';
    if (local?.lead) return local.lead;
    if (location.type === 'estado') {
      return `Atendimento contábil completo e abertura simplificada de empresas para empresários em qualquer município de ${location.name}.`;
    }
    if (location.type === 'cidade_metropolitana') {
      return `Contador exclusivo e processos ágeis de formalização empresarial em ${location.name}. Economize impostos sem sair de sua sede.`;
    }
    return `A DSM Contabilidade se destaca no bairro ${location.name} pelo atendimento humanizado e soluções completas com um contador exclusivo para você.`;
  };

  const formattedWhatsAppContact = `https://api.whatsapp.com/send?phone=5541991430464&text=${encodeURIComponent(
    isReviewedLocal ? `Olá! Vi a página da DSM sobre contabilidade ${whereText} e gostaria de conversar sobre a minha empresa.` : `Olá Davy Santos Morais! Vi a página de atendimento exclusivo para *${location.name}* e gostaria de solicitar uma consultoria para abertura ou migração de contabilidade da minha empresa.`
  )}`;

  return (
    <div className="bg-slate-50 text-slate-905">
      
      {/* 1. Enhanced dynamic SEO tags injected dynamically */}
      <EnhancedSEO 
        title={getPageTitle()}
        description={reviewedDescription ?? local?.description ?? location.description}
        keywords={local?.keywords ?? location.keywords}
        canonicalUrl={canonicalUrl}
        schema={schemas[1]}
        extraSchemas={schemas.slice(0, 1)}
        locationName={location.name}
        faq={localFaqs}
      />

      {/* 2. Cozy Hero segment for custom locations */}
      <div className="relative py-16 sm:py-24 bg-gradient-to-b from-blue-50/50 via-slate-50 to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Link to="/" className="inline-flex items-center gap-2 text-slate-650 hover:text-blue-800 font-semibold text-sm mb-6 bg-white px-3 py-1.5 rounded-full border border-slate-200 transition-colors shadow-xs">
            <ArrowLeft size={14} />
            <span>Voltar ao início</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-8 space-y-6">
              <div className="inline-flex items-center gap-2 bg-blue-100 border border-blue-200 text-blue-800 font-bold px-3 py-1 rounded-full text-xs">
                <MapPin size={12} className="text-red-500 animate-pulse" />
                <span>{isBacacheri ? 'SEDE DA DSM NO BACACHERI' : isReviewedLocal ? `ATENDIMENTO ${whereText.toUpperCase()} • SEDE NO BACACHERI` : `ATENDIMENTO EXCLUSIVO EM ${location.name.toUpperCase()}`}</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 font-display tracking-tight leading-tight">
                {curated ? <>Contabilidade no <span className="text-blue-700">{location.name}</span>, Curitiba</> : local?.h1 ?? <>Contabilidade em <span className="text-blue-700">{location.name}</span></>}
              </h1>
              
              <p className="text-lg sm:text-xl text-slate-650 max-w-3xl font-light leading-relaxed">
                {getSubHeading()}{!isReviewedLocal && ' Aliamos tecnologia de ponta com um acompanhamento próximo para simplificar as rotinas de constituição, folha e impostos de sua marca.'}
              </p>

              {/* Dados locais conferidos (Prefeitura de Curitiba / IBGE) */}
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 text-xs sm:text-sm">
                {(local?.facts ?? [{ label: 'Escritório da DSM', value: 'Sede no Bacacheri' }]).slice(0, 4).map((f: { label: string; value: string }) => (
                  <div key={f.label} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
                    <dt className="text-slate-500 block mb-0.5">{f.label}</dt>
                    <dd className="text-slate-900 font-extrabold text-sm sm:text-base block">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Side CTA Card */}
            <div className="lg:col-span-4 bg-gradient-to-br from-blue-900 to-indigo-950 border border-blue-800/40 rounded-2xl p-6 shadow-2xl text-center space-y-4">
              <Building2 className="mx-auto text-blue-300" size={32} />
              <h3 className="text-lg font-bold text-white uppercase tracking-wider">{isReviewedLocal ? 'Converse com a DSM' : 'Abertura Grátis de CNPJ'}</h3>
              <p className="text-xs text-blue-100">
                {isReviewedLocal ? 'Conte quais rotinas você precisa incluir na proposta: contabilidade mensal, folha ou ambas.' : <>Garantimos a constituição acelerada de sua microempresa ou MEI em <strong>{location.name}</strong> contratando qualquer plano de assessoria contábil mensal!</>}
              </p>
              <a
                href={formattedWhatsAppContact}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#0052ff] hover:bg-[#003ecc] text-white font-black py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-transform hover:scale-102 text-sm shadow-md cursor-pointer"
              >
                <MessageSquare size={16} />
                <span>{isReviewedLocal ? 'Pedir uma orientação' : 'Abrir Empresa Agora'}</span>
              </a>
              <span className="text-[10px] text-slate-300 block">Suporte desde 1982 em Curitiba e Região</span>
            </div>

          </div>

        </div>
      </div>

      {/* 3. Deep Local Value Proposition section */}
      <div className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          
          <div className="space-y-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
              {isReviewedLocal && !isBacacheri ? `Contabilidade para empresas ${whereText}${curitibaSuffix}` : <>Por que a DSM Contabilidade é a escolha correta para {location.name}?</>}
            </h2>

            {cartoonIllustration && (
              <figure className="bg-white rounded-2xl overflow-hidden border border-slate-200 p-3 sm:p-4 shadow-md">
                <img src={cartoonIllustration.src} alt={cartoonIllustration.alt} width={1000} height={704} loading="lazy" decoding="async" className="w-full h-auto object-contain rounded-xl" />
                <figcaption className="text-sm text-slate-600 text-center mt-2.5">{cartoonIllustration.caption}</figcaption>
              </figure>
            )}

            {isBacacheri && <section aria-labelledby="primeira-conversa-bacacheri" className="rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6">
              <h3 id="primeira-conversa-bacacheri" className="text-lg font-bold text-slate-900">O que preparar para conversar com um contador no Bacacheri</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                <li><strong>Se ainda vai abrir:</strong> descreva sua atividade, se terá sócios e se já definiu o endereço de operação.</li>
                <li><strong>Se quer trocar de escritório:</strong> separe a lista de rotinas que já são atendidas e indique quais pontos precisam melhorar.</li>
                <li><strong>Se já tem equipe:</strong> anote o número de funcionários e quais tarefas de folha quer incluir no atendimento.</li>
              </ul>
              <p className="mt-3 text-sm text-slate-700">Na primeira mensagem, não envie senhas nem documentos pessoais. A equipe indica o canal adequado se precisar desses dados.</p>
              <Link to="/abrir-empresa" className="mt-3 inline-flex min-h-11 items-center font-semibold text-blue-800 underline underline-offset-4">Ver o guia de abertura de empresa</Link>
            </section>}
            {isBoaVista && <section aria-labelledby="troca-de-contador-boa-vista" className="rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-6">
              <h3 id="troca-de-contador-boa-vista" className="scroll-mt-28 text-lg font-bold text-slate-900">Antes de trocar de contador no Boa Vista</h3>
              <p className="mt-2 text-sm text-slate-700">Compare o que está incluído na proposta, não só a mensalidade.</p>
              <ul className="mt-3 list-disc space-y-3 pl-5 text-sm leading-relaxed text-slate-700">
                <li><strong>Rotinas que sua empresa usa:</strong> Liste notas fiscais, conciliação bancária e folha. Pergunte quais dessas rotinas estão incluídas e o que seria cobrado à parte.</li>
                <li><strong>Mês de transição:</strong> Confirme com os dois escritórios quem cuida do fechamento em andamento, quais arquivos precisam ser entregues e quando começa o novo atendimento.</li>
                <li><strong>Canal de envio:</strong> Combine o canal para entregar documentos e histórico. Na primeira mensagem, basta resumir a atividade e a necessidade, sem mandar senhas nem documentos pessoais.</li>
              </ul>
              <Link to="/contabilidade-em/curitiba/bairro-bacacheri" className="mt-3 inline-flex min-h-11 items-center font-semibold text-blue-800 underline underline-offset-4">Conhecer a sede da DSM no Bacacheri</Link>
            </section>}
            {isBacacheri && <section aria-labelledby="atendimento-mensal" className="rounded-2xl border border-blue-200 bg-white p-5 sm:p-6">
              <h3 id="atendimento-mensal" className="scroll-mt-28 text-xl font-bold text-slate-900">Como combinar o atendimento mensal</h3>
              <p className="mt-2 text-base leading-relaxed text-slate-700">Uma conversa inicial ajuda a separar o que sua empresa já faz do que precisa delegar. Combine a proposta antes de repassar documentos.</p>
              <dl className="mt-4 space-y-4 border-l-2 border-blue-200 pl-4 text-base leading-relaxed text-slate-700">
                <div><dt className="font-bold text-slate-900">Se você já emite notas</dt><dd>Faça uma lista dos tipos de venda ou serviço, das formas de receber e de quem emite as notas. Pergunte como será a conferência mensal e o que você precisa enviar.</dd></div>
                <div><dt className="font-bold text-slate-900">Se você tem funcionários</dt><dd>Informe quantas pessoas trabalham na empresa e quem registra ponto, férias e mudanças de horário. Combine quem informa essas ocorrências e quem devolve a folha para conferência.</dd></div>
                <div><dt className="font-bold text-slate-900">Se você vai trocar de escritório</dt><dd>Confirme quem fica responsável pelo último mês, quais relatórios ficam com a empresa e quem será seu contato no primeiro fechamento com a DSM.</dd></div>
              </dl>
              <p className="mt-4 text-base leading-relaxed text-slate-700">Se preferir conversar presencialmente, confirme o horário antes de ir à sede no Edifício Marsala, na Rua Deputado Atílio de Almeida Barbosa, 76, Bacacheri.</p>
              <Link to="/contato" className="mt-3 inline-flex min-h-11 items-center font-semibold text-blue-800 underline underline-offset-4">Ver os contatos e como chegar</Link>
            </section>}
            {/* Localized Semantic SEO Trust Card */}
            <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 p-3 sm:p-4 shadow-md">
              <img 
                src="https://img.dsmcontabilidade.digital/cartao-dsm.webp" 
                alt={`Cartão de contato de Davy Santos Morais, contador da DSM Contabilidade, que atende empresas ${whereText}`} 
                title={`Contador Davy Santos Morais: atendimento ${whereText}`}
                className="w-full h-auto object-contain rounded-xl hover:scale-101 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
              <p className="text-[11px] text-slate-500 text-center mt-2.5 font-bold uppercase tracking-wider">
                {isReviewedLocal && !isBacacheri ? 'DSM Contabilidade: sede no Bacacheri, Curitiba' : isBacacheri ? 'Atendimento contábil no Bacacheri' : <>Assessoria Credenciada para empresas em {location.name} — CRC/PR Ouvidoria Ativa</>}
              </p>
            </div>
            
            <p className="text-base text-slate-650 leading-relaxed pt-2">
              {isReviewedLocal && !isBacacheri ? `A DSM atende empresas ${whereText} a partir de sua sede no Bacacheri. Para atendimento presencial, combine com a equipe antes de ir.` : isBacacheri ? 'A DSM tem sede no Edifício Marsala. Na primeira conversa, informe em que fase está sua empresa e quais rotinas precisa organizar.' : <>O mercado contábil de <strong>{location.name}</strong> e Curitiba exige respostas imediatas e consultores fiscais que conheçam de perto as regras das prefeituras municipais, alvarás locais e obrigações federativas. Na DSM, abolimos as centrais de atendimento automatizado.</>}
            </p>

            <ul className="space-y-4">
              <li className="flex gap-3">
                <CheckCircle className="text-green-600 shrink-0 mt-1" size={18} />
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Atendimento Humanizado de Verdade</h4>
                  <p className="text-sm text-slate-600">{isReviewedLocal ? 'Use o WhatsApp para explicar sua necessidade e combinar o atendimento com a equipe.' : 'Você fala com um contador dedicado que estuda o seu negócio e responde suas dúvidas pelo WhatsApp em minutos.'}</p>
                </div>
              </li>
              <li className="flex gap-3">
                <CheckCircle className="text-green-600 shrink-0 mt-1" size={18} />
                <div>
                  <h4 className="font-bold text-slate-900 text-base">{isReviewedLocal ? 'Se ainda vai abrir a empresa' : 'Formalização Sem Custos Desnecessários'}</h4>
                  <p className="text-sm text-slate-600">{isReviewedLocal ? 'Descreva as atividades previstas, a estrutura do negócio e o endereço para discutir as etapas da abertura.' : 'Te orientamos a escolher a classificação tributária correta (Simples Nacional, Lucro Presumido) para evitar pagamento excessivo de impostos.'}</p>
                </div>
              </li>
              <li className="flex gap-3">
                <CheckCircle className="text-green-600 shrink-0 mt-1" size={18} />
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Contabilidade Digital com Suporte Físico</h4>
                  <p className="text-sm text-slate-600">{isReviewedLocal ? 'Para documentos e reuniões, confirme o canal de atendimento. O escritório fica no Edifício Marsala, no Bacacheri.' : 'Nossa plataforma digital permite despachar e gerir documentos online, mas nossa sede no Bacacheri, no Edifício Marsala, está sempre de portas abertas para recebê-lo.'}</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Form wrapper */}
          <div className="bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl shadow-md space-y-4">
            <div className="flex items-center gap-2.5 mb-2 border-b border-slate-100 pb-3">
              <Phone className="text-blue-700 text-lg shrink-0" />
              <div>
                <h3 className="text-lg font-bold text-slate-900">Solicite um Orçamento sem Compromisso</h3>
                <span className="text-xs text-slate-500">Preencha e fale direto com o Davy</span>
              </div>
            </div>

            <form onSubmit={handleLocalFormSubmit} className="space-y-4">
              <div>
                <label htmlFor="form-nome" className="block text-xs font-bold text-slate-750 uppercase tracking-wider mb-1 border-none outline-none">Seu Nome completo</label>
                <input 
                  id="form-nome"
                  type="text" 
                  name="nome"
                  required 
                  placeholder="Ex: Seu Bonifácio / Dona Maria" 
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg py-2.5 px-3.5 text-slate-800 font-medium scale-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="form-whatsapp" className="block text-xs font-bold text-slate-755 uppercase tracking-wider mb-1 border-none outline-none">Seu Telefone/WhatsApp</label>
                  <input 
                    id="form-whatsapp"
                    type="tel" 
                    name="whatsapp"
                    required 
                    placeholder="Ex: (41) 99999-9999" 
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg py-2.5 px-3.5 text-slate-800 font-medium scale-100"
                  />
                </div>
                <div>
                  <label htmlFor="form-servico" className="block text-xs font-bold text-slate-755 uppercase tracking-wider mb-1 border-none outline-none">Serviço Pretendido</label>
                  <select 
                    id="form-servico"
                    name="servico" 
                    className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg py-2.5 px-3.5 text-slate-800 font-medium scale-100 cursor-pointer"
                  >
                    <option value="Abertura de Empresa">Abrir Nova Empresa</option>
                    <option value="Contabilidade Mensal">Contabilidade Mensal/Assessoria</option>
                    <option value="Migração de Escritório">Trocar de Contador</option>
                    <option value="Regularização / Alvará">Regularizar Empresa / Alvarás</option>
                    <option value="Declaração Imposto de Renda">Imposto de Renda / IRPF</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="form-mensagem" className="block text-xs font-bold text-slate-755 uppercase tracking-wider mb-1 border-none outline-none">Descrição do Seu Negócio</label>
                <textarea 
                  id="form-mensagem"
                  name="mensagem"
                  rows={3}
                  required
                  placeholder="Conte um pouco sobre sua atividade comercial ou dúvidas contábeis..." 
                  className="w-full bg-slate-50 border border-slate-200 focus:border-blue-500 rounded-lg py-2.5 px-3.5 text-slate-800 font-medium scale-100"
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="w-full bg-green-600 hover:bg-green-500 text-white font-black py-4 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-transform hover:scale-101 text-base shadow-lg"
              >
                <MessageSquare size={18} />
                <span>Enviar pelo WhatsApp Conectado</span>
              </button>
            </form>
          </div>

        </div>
      </div>

      {local && (
        <div className="mx-auto max-w-4xl px-4 pb-12 sm:px-6 lg:px-8 space-y-10">
          {(curated ? local.sections.slice(0, 1) : local.sections).map((sec: { h2: string; paragraphs?: string[]; list?: { name: string; href: string; text: string }[] }) => (
            <section key={sec.h2} className="space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">{sec.h2}</h2>
              {sec.paragraphs?.slice(0, 1).map((t) => <p key={t} className="text-base leading-relaxed text-slate-700">{t}</p>)}
              {sec.list && (
                <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed text-slate-700">
                  {sec.list.map((li) => <li key={li.name}><Link to={li.href} className="font-semibold text-blue-800 underline underline-offset-4">{li.name}</Link>: {li.text}.</li>)}
                </ul>
              )}
              {sec.paragraphs?.slice(1).map((t) => <p key={t} className="text-base leading-relaxed text-slate-700">{t}</p>)}
            </section>
          ))}
          {local.related?.length > 0 && (
            <nav aria-labelledby="dsm-local-related" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <h2 id="dsm-local-related" className="text-xl font-bold text-slate-900">{local.relatedTitle}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {local.related.map((r: { name: string; href: string; note?: string }) => (
                  <li key={r.href}><Link to={r.href} className="inline-flex min-h-11 items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-800 hover:bg-blue-100">{r.name}{r.note ? ` (${r.note})` : ''}</Link></li>
                ))}
              </ul>
            </nav>
          )}
          {local.sources?.length > 0 && (
            <p className="text-xs text-slate-500">Fontes dos dados: {local.sources.map((src: { label: string; url: string }, i: number) => <React.Fragment key={src.url}>{i > 0 && ' · '}<a href={src.url} target="_blank" rel="noopener noreferrer" className="underline">{src.label}</a></React.Fragment>)}.</p>
          )}
        </div>
      )}

      {localFaqs && (
        <section aria-labelledby="dsm-local-faq" className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
          <h2 id="dsm-local-faq" className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">Dúvidas frequentes sobre contabilidade {whereText}</h2>
          <div className="mt-6 space-y-3">
            {localFaqs.map(({ q, a }) => (
              <details key={q} className="rounded-xl border border-slate-200 bg-white p-5">
                <summary className="cursor-pointer font-bold text-slate-900">{q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* 4. Logistic and neighborhood linking block */}
      <div className="bg-slate-100 py-12 border-t border-b border-slate-205">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto space-y-4">
            <h3 className="text-xl font-bold font-display text-slate-900">Outras Regiões e Cidades Atendidas</h3>
            <p className="text-sm text-slate-650">
              A DSM atende os 75 bairros de Curitiba e as cidades da região metropolitana. Veja o guia de cidades, bairros e ônibus ou estime o deslocamento até o Bacacheri.
            </p>
            <div className="flex gap-4 justify-center">
              <Link to="/contabilidade-em/regiao-metropolitana" className="text-blue-800 hover:text-blue-900 font-bold text-sm bg-blue-50 px-4 py-2 border border-blue-200 rounded-xl inline-flex items-center gap-1.5 transition-colors">
                <span>Guia de Curitiba e região</span>
                <ChevronRight size={14} />
              </Link>
              <Link to="/calculadora-deslocamento" className="text-blue-800 hover:text-blue-900 font-bold text-sm bg-blue-50 px-4 py-2 border border-blue-200 rounded-xl inline-flex items-center gap-1.5 transition-colors">
                <span>Calcular tempo RMC</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
