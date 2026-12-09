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
    telefoneExibicao: '(41) 9582-6841',
    telefoneLink: '+554195826841',
    whatsapp: '554195826841',
    email: 'advlassen@gmail.com',
    horario: 'Atendimento pelo número do escritório 24h, todos os dias.',
    urgencia: 'Em caso de urgência, ligue para (41) 9582-6841.'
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
      googlePendente: false,
      // Link de um clique que abre direto o formulário de avaliação. É o
      // "link de crítica" que o próprio Perfil da Empresa fornece em
      // "Obtenha mais críticas". Ele redireciona para
      // search.google.com/local/writereview?placeid=ChIJbwYGMlsD3ZQROzpv4bHdNUo
      // — esse Place ID não é derivável do cid acima, só sai do painel do
      // perfil. Preferir a forma curta: se o Place ID mudar, ela continua
      // valendo. Os dois identificadores são da mesma ficha: o trecho
      // CTs6b-Gx3TVKEBM é base64url de um protobuf cujo primeiro campo é o
      // cid 5347423888633444923 em 64 bits little-endian.
      googleAvaliacao: 'https://g.page/r/CTs6b-Gx3TVKEBM/review'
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
    empresarial: 'Olá! Vim pela página de Direito Empresarial em Araucária e gostaria de organizar um primeiro contato.',

    // Páginas de tema. Seguem o mesmo padrão das áreas: identificam a origem
    // do contato e não pedem relato do caso. As mesmas strings estão nos
    // href das respectivas páginas.
    pensaoAlimenticia: 'Olá! Vim pela página sobre pensão alimentícia no site da Advocacia Lassen e gostaria de organizar um primeiro contato.',
    uniaoEstavel: 'Olá! Vim pela página sobre união estável no site da Advocacia Lassen e gostaria de organizar um primeiro contato.',
    prisaoEmFlagrante: 'Olá! Vim pela página sobre prisão em flagrante no site da Advocacia Lassen e gostaria de organizar um primeiro contato.',
    rescisaoIndireta: 'Olá! Vim pela página sobre rescisão indireta no site da Advocacia Lassen e gostaria de organizar um primeiro contato.'
  },

  /* -----------------------------------------------------------------------
     Medição. Uma arquitetura só, carregada apenas depois do aceite.

     arquitetura: 'gtm'  → carrega somente o contêiner GTM. O GA4 deve estar
                           configurado DENTRO do contêiner. É o modo atual.
     arquitetura: 'ga4'  → carrega somente o gtag.js do GA4 e ignora o GTM.
     arquitetura: null   → não carrega nenhuma medição.

     Nunca as duas ao mesmo tempo: o site.js carrega exatamente uma. Qualquer
     ferramenta com ID vazio é ignorada.

     Em 14/08/2026 a arquitetura passou de 'gtm' para 'ga4'. O contêiner
     GTM-K7SS4RGS é sim do escritório (conta "Advocacia Lassen" no Tag
     Manager), mas está vazio: o gtm.js dele responde "tags":[]. Enquanto
     ficasse assim, quem aceitava os cookies baixava 322 KB de contêiner e
     nada era medido. O gtag.js chamado direto resolve isso sem depender de
     ninguém publicar uma versão do contêiner.

     Repor 'gtm' aqui só faz sentido junto com uma tag de configuração do
     GA4 publicada dentro do contêiner. Uma coisa não vale sem a outra: com
     'gtm' e contêiner vazio, o site volta a não medir nada. Ver README.md.

     Google Ads não exige o GTM: o mesmo gtag.js carrega o GA4 e o Ads no
     mesmo script. Basta preencher "googleAds" e mapear em "conversoes" quais
     eventos do site valem como conversão. Nada além disso precisa mudar no
     código — e enquanto "googleAds" estiver vazio, nenhum sinal de
     publicidade é concedido no aceite e nenhum cookie de anúncio é gravado.
     ----------------------------------------------------------------------- */
  analytics: {
    arquitetura: 'ga4',
    gtm: 'GTM-K7SS4RGS',
    ga4: 'G-S3Q6B2P3VT',
    metaPixel: '2096482924279267',

    // ID da etiqueta do Google Ads. A conta 890-766-8866 foi concluída em
    // 27/08/2026 e usa faturamento manual. Ver README.md.
    googleAds: 'AW-18353866361',

    /* Eventos do site que valem como conversão no Google Ads. Chave = nome do
       evento; valor = 'AW-XXXXXXXXX/RotuloDaConversao', copiado da ação de
       conversão no Ads. Só entram aqui os eventos que representam contato
       real — contar leitura de página como conversão ensina a campanha a
       comprar tráfego que não vira cliente.

       A triagem também dispara whatsapp_click ao abrir a conversa. Por isso,
       triage_completed fica apenas no GA4: mapeá-lo aqui contaria o mesmo
       contato duas vezes no Google Ads. */
    conversoes: {
      whatsapp_click: 'AW-18353866361/F52MCNywvtccEPmM569E',
      phone_click: 'AW-18353866361/wcxUCLeOgekcEPmM569E'
    },

    /* Lassen Hub (medição própria do escritório). Com o aceite, cada evento
       anônimo listado em RASTREAMENTO.md é enviado por POST para esta URL,
       com o formato descrito lá. Os dois vazios = nada é enviado. Ficam aqui,
       e não em variável de ambiente, porque o site não tem etapa de build.

       LASSENHUB_TRACK_URL: endereço completo do receptor, ex.
         'https://app.lassenhub.tech/api/<rota-do-receptor>'
       LASSENHUB_SITE_ID: identificador deste site no Hub (definido no Hub). */
    LASSENHUB_TRACK_URL: 'https://app.lassenhub.tech/api/site/eventos',
    LASSENHUB_SITE_ID: 'advocacia-lassen-6ddbc3'
  }
};
