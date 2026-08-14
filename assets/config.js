/* =========================================================================
   ADVOCACIA LASSEN — configuração central do site
   -------------------------------------------------------------------------
   Fonte única de verdade para nome institucional, contato, unidades,
   advogados, mensagens iniciais do WhatsApp e IDs de medição. Alterar aqui
   reflete em toda a parte dinâmica do site (triagem, botões, eventos).

   Os mesmos valores também estão escritos nos links do HTML, para que o site
   continue funcionando sem JavaScript. Ao trocar um dado aqui, procure a
   mesma string no HTML.

   PENDÊNCIA (analytics): este site é estático e publicado no Vercel sem etapa
   de build, portanto não há substituição de variáveis de ambiente em tempo de
   compilação. Os IDs abaixo ficam centralizados neste arquivo. São IDs
   públicos de medição — nenhum segredo é colocado no navegador. Para movê-los
   para variáveis de ambiente é necessário introduzir um passo de build.
   ========================================================================= */

window.LASSEN = {
  site: 'https://advocacialassen.com',

  institucional: {
    nome: 'ADVOCACIA LASSEN',
    nomeExibicao: 'Advocacia Lassen',
    subtitulo: 'ESCRITÓRIO E ASSESSORIA JURÍDICA',
    subtituloExibicao: 'Escritório e Assessoria Jurídica',
    desde: 2014
  },

  contato: {
    telefoneExibicao: '(41) 99582-6841',
    telefoneLink: '+5541995826841',
    whatsapp: '5541995826841',
    email: 'advlassen@gmail.com',
    horario: 'Segunda a sexta-feira, das 09h às 17h.',
    urgencia: 'Em caso de urgência, ligue para (41) 99582-6841.'
  },

  // Quadro de advogados. "cargo" e "qualificacao" são os textos exatos
  // autorizados — não substituir "pós-graduado" por "especialista".
  advogados: [
    {
      id: 'vitor-lassen',
      nome: 'Vitor Lassen',
      oab: 'OAB/PR 71.257',
      cargo: 'Sócio fundador',
      qualificacao: null
    },
    {
      id: 'jackson-lassen',
      nome: 'Jackson Lassen',
      oab: 'OAB/PR 104.381',
      cargo: 'Advogado',
      qualificacao: 'Pós-graduado em Direito e Processo Constitucional e Direito e Processo Penal pela ABDConst'
    }
  ],

  // A primeira da lista é a sede e é ela que o site coloca em primeiro plano.
  // A ordem aqui espelha a ordem usada no HTML — ao inverter, inverta nos dois.
  unidades: [
    {
      id: 'costeira',
      nome: 'Unidade Costeira',
      sede: true,
      endereco: 'Rua Manoel Ribas, 3416',
      bairro: 'Costeira',
      cidade: 'Araucária',
      estado: 'PR',
      rota: 'https://www.google.com/maps/dir/?api=1&destination=Rua+Manoel+Ribas%2C+3416+-+Costeira%2C+Arauc%C3%A1ria+-+PR',
      google: 'https://www.google.com/maps?cid=5347423888633444923',
      googlePendente: false
    },
    {
      id: 'capela-velha',
      nome: 'Unidade Capela Velha',
      sede: false,
      endereco: 'Rua Avestruz, 30, Piso Superior',
      bairro: 'Capela Velha',
      cidade: 'Araucária',
      estado: 'PR',
      rota: 'https://www.google.com/maps/dir/?api=1&destination=Rua+Avestruz%2C+30+-+Capela+Velha%2C+Arauc%C3%A1ria+-+PR',
      // PENDENTE: o perfil público próprio desta unidade no Google ainda não
      // foi fornecido. Enquanto "googlePendente" for true o site exibe apenas
      // "Traçar rota" — nunca o perfil da sede no lugar do desta unidade.
      google: null,
      googlePendente: true
    }
  ],

  // Perfis públicos do escritório. Os mesmos endereços alimentam o "sameAs"
  // do JSON-LD da home — ao alterar um, alterar o outro.
  redes: {
    facebook: 'https://www.facebook.com/advocacialassen',
    instagram: 'https://www.instagram.com/advlassen/',
    google: 'https://www.google.com/maps?cid=5347423888633444923'
  },

  /* -----------------------------------------------------------------------
     Mensagens iniciais do WhatsApp por página. O texto é apenas uma
     apresentação: não pede relato do caso nem dado sensível. As mesmas
     strings estão codificadas nos href do HTML para funcionar sem JavaScript.
     ----------------------------------------------------------------------- */
  mensagens: {
    home: 'Olá! Vim pelo site da Advocacia Lassen e gostaria de organizar um primeiro contato.',
    criminal: 'Olá! Vim pela página de Advocacia Criminal em Araucária e gostaria de organizar um primeiro contato.',
    familia: 'Olá! Vim pela página de Família e Sucessões em Araucária e gostaria de organizar um primeiro contato.',
    trabalhista: 'Olá! Vim pela página de Direito Trabalhista em Araucária e gostaria de organizar um primeiro contato.',
    civel: 'Olá! Vim pela página de Direito Cível em Araucária e gostaria de organizar um primeiro contato.',
    empresarial: 'Olá! Vim pela página de Direito Empresarial em Araucária e gostaria de organizar um primeiro contato.'
  },

  /* -----------------------------------------------------------------------
     Medição. Uma arquitetura só, carregada apenas depois do aceite.

     arquitetura: 'gtm'  → carrega somente o contêiner GTM. O GA4 deve estar
                           configurado DENTRO do contêiner. É o modo atual.
     arquitetura: 'ga4'  → carrega somente o gtag.js do GA4 e ignora o GTM.
     arquitetura: null   → não carrega nenhuma medição.

     Nunca as duas ao mesmo tempo: o site.js carrega exatamente uma. Qualquer
     ferramenta com ID vazio é ignorada.

     Em 14/08/2026 o contêiner GTM-K7SS4RGS saiu do ar do site. Ele existia,
     mas estava vazio ("tags":[]) e, pior, não é do escritório: a conta do
     escritório não tem conta alguma no Tag Manager. Um contêiner de terceiro
     é um ponto de injeção de JavaScript no domínio — quem o controla pode
     publicar uma tag de HTML personalizado a qualquer momento e rodar código
     arbitrário em advocacialassen.com. Por isso a arquitetura passou a 'ga4':
     o gtag.js só envia medição para uma propriedade fixa, não executa código
     de terceiro.

     O 'gtm' abaixo fica registrado apenas como histórico do ID que foi
     abandonado. Não repor 'gtm' em "arquitetura" sem que o escritório
     controle o contêiner. Ver README.md.
     ----------------------------------------------------------------------- */
  analytics: {
    arquitetura: 'ga4',
    gtm: 'GTM-K7SS4RGS',
    ga4: 'G-S3Q6B2P3VT',
    metaPixel: null,   // não fornecido
    googleAds: null    // não fornecido
  }
};
