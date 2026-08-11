/* =========================================================================
   ADVOCACIA LASSEN — configuração central do site
   -------------------------------------------------------------------------
   Fonte única de verdade para telefone, unidades, links do Google e IDs de
   medição. Alterar aqui reflete em toda a parte dinâmica do site (triagem,
   botões de avaliação, eventos de analytics).

   Os mesmos valores também estão escritos nos links do HTML, para que o site
   continue funcionando sem JavaScript. Ao trocar um dado aqui, procure a
   mesma string no HTML.

   PENDÊNCIA (analytics): este site é estático e publicado no Vercel sem etapa
   de build, portanto não há substituição de variáveis de ambiente em tempo de
   compilação. Os IDs abaixo ficam centralizados neste arquivo. Para movê-los
   para variáveis de ambiente é necessário introduzir um passo de build.
   ========================================================================= */

window.LASSEN = {
  site: 'https://advocacialassen.com',

  contato: {
    telefoneExibicao: '(41) 99582-6841',
    telefoneLink: '+5541995826841',
    whatsapp: '5541995826841',
    email: 'advlassen@gmail.com',
    horario: 'Segunda a sexta-feira, das 09h às 17h',
    urgencia: 'Em caso de urgência, ligue para (41) 99582-6841.'
  },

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
      // PENDENTE: link direto do perfil público desta unidade no Google ainda
      // não fornecido. Como esta unidade agora fica em segundo plano, o site
      // não exibe mais botão de perfil para ela — apenas a rota.
      google: 'https://www.google.com/maps/search/?api=1&query=Advocacia+Lassen+Rua+Avestruz+30+Capela+Velha+Arauc%C3%A1ria+PR',
      googlePendente: true
    }
  ],

  redes: {
    facebook: 'https://www.facebook.com/advocacialassen',
    instagram: 'https://www.instagram.com/advlassen/'
  },

  // IDs já instalados no site. Não duplicar: antes de adicionar qualquer novo
  // script de medição, conferir esta lista.
  analytics: {
    gtm: 'GTM-K7SS4RGS',
    ga4: 'G-S3Q6B2P3VT',
    metaPixel: null // não instalado
  }
};
