// ============================================================
//  CONFIGURAÇÃO DA RÁDIO — edite pelo Editar_App.pyw (raiz do
//  projeto, prévia ao vivo) ou direto neste arquivo.
//  LOGO: clicar na logo abre o campo site (site oficial).
//  STREAM: precisa começar com https:// para tocar no celular.
//  REDES: campo vazio = ícone escondido. WHATSAPP: só números
//  com DDI e DDD. Nunca cole senha de painel aqui: repositório
//  público expõe tudo o que estiver neste arquivo.
// ============================================================

window.RADIO_CONFIG = {
  nome: "Na Boa Web Rádio",
  slogan: "Sua web rádio.",
  cidade: "Escada-PE",
  logo: "logo/logo.png",

  // Cores do aplicativo (formato #RRGGBB).
  cores: {
    fundo: "#071633",
    fundo2: "#0b2a6b",
    destaque: "#ffd400",
    destaque2: "#f5a800",
    texto: "#ffffff",
    textoSuave: "#c7d6ff",
    cartao: ""
  },

  streamUrl: "http://37.59.37.139:27000/;?xGubMQvNtaBmXt-ZwkMEtK8AM_qBqnnxZDv8ZzPAgr4u6eCt",

  // Conversor para streaming http:// (vazio = não usa).
  conversor: "",

  // Volume ao abrir o app: de 0 a 100 (iPhone ignora).
  volumeInicial: 70,

  // Autoplay: true tenta tocar sozinho ao abrir. O navegador
  // pode bloquear som sem toque; aí o primeiro toque inicia.
  autoplay: true,

  // Música em execução: vazio = procura sozinho no servidor
  // do stream (Icecast/Shoutcast). Sem título real, esconde.
  musicaAtualUrl: "",

  // Faixa abaixo da logo: hora certa, calendário, temperatura.
  mostrarRelogio: true,
  mostrarTemperatura: true,
  latitude: -8.359,
  longitude: -35.224,

  whatsapp: "5581987707507",
  site: "http://bethoescada.on-air.fm/free/",
  instagram: "",
  facebook: "",
  youtube: "https://www.youtube.com/@bethopagodinhoradio",
  tiktok: "",

  // Posição dos slides: "acima" ou "abaixo" do play.
  posicaoSlides: "acima",

  // Textos da tela ({nome}/{slogan}/{minutos}/{segundos}/
  // {link}/{imagem} trocam sozinhos).
  textos: {
    tocandoAgora: "Tocando agora",
    statusParado: "Toque em ▶ para ouvir",
    statusTocando: "Você está ouvindo {nome} ao vivo.",
    statusConectando: "Conectando à rádio…",
    statusReconectando: "Reconectando…",
    statusCarregando: "Carregando o áudio…",
    statusPausado: "Pausado. Toque em ▶ para ouvir de novo.",
    statusErroConexao: "Não consegui conectar ao stream. Confira se a rádio está no ar e toque para tentar de novo.",
    statusDesligado: "Desligado pelo temporizador. Toque em ▶ para ouvir de novo.",
    statusVaiDesligar: "A rádio vai desligar sozinha em {minutos} minutos.",
    statusInstalado: "Aplicativo instalado. Bom som!",
    botaoInstalar: "📲 Instalar o app",
    botaoInstalado: "✅ Aplicativo instalado",
    botaoCompartilhar: "💬 Compartilhar no WhatsApp",
    botaoCopiar: "Copiar link",
    botaoPedirMusica: "Pedir música no WhatsApp",
    pausarSlides: "Pausar slides",
    retomarSlides: "Retomar slides",
    desligarNao: "Desligar: não",
    desligar15: "Desligar: 15 min",
    desligar30: "Desligar: 30 min",
    desligar60: "Desligar: 1 hora",
    instalarArquivo: "Para instalar, primeiro publique a página no GitHub Pages e abra o endereço https:// no celular. Abrindo o arquivo solto, o navegador não instala.",
    instalarIos: "No iPhone/iPad: toque em Compartilhar no navegador e depois em “Adicionar à Tela de Início”.",
    instalarAndroid: "No Android: abra o menu ⋮ do Chrome e toque em “Instalar app” ou “Adicionar à tela inicial”. Se a opção não aparecer, feche e abra o link de novo depois de alguns segundos.",
    instalarComputador: "No computador: clique no ícone de instalar na barra de endereço do Chrome/Edge, ou abra o menu do navegador e procure “Instalar aplicativo”.",
    jaInstalado: "O aplicativo já está instalado neste aparelho.",
    linkCopiado: "Link copiado. É só colar onde quiser compartilhar.",
    compartilharTexto: "Ouça {nome} ao vivo: {slogan}",
    erroStreamSemLink: "Falta configurar o link do stream no arquivo config.js.",
    erroStreamInvalido: "O link do stream no config.js não é um endereço válido.",
    erroStreamSenha: "O link do stream não pode conter senha. Cole só o endereço de escuta.",
    erroStreamProtocolo: "O link do stream precisa começar com https://.",
    erroStreamHttp: "O stream está em http:// e o navegador bloqueia. É preciso um link https://.",
    statusSinalInstavel: "Sinal instável, aguardando o áudio…",
    statusTransmissaoEncerrou: "A transmissão encerrou a conexão.",
    statusNaoConectou: "Não consegui conectar.",
    statusAudioTravou: "O áudio travou. Reconectando…",
    statusSinalTravou: "O sinal travou. Reconectando…",
    statusNovaTentativa: "Nova tentativa em {segundos}s…",
    copiarReserva: "Copie o endereço da barra do navegador: {link}",
    copiarSemLink: "Publique a página no GitHub Pages para ter um link para compartilhar.",
    pedirMusicaTexto: "Olá, {nome}! Quero pedir uma música:",
    slideImagemQuebradaTitulo: "Imagem do comercial não carregou",
    slideImagemQuebradaTexto: "Confira o nome do arquivo no config.js: {imagem}",
    slideImagemQuebradaCurta: "Imagem do comercial não carregou: confira o nome no config.js.",
    toqueParaOuvir: "▶ Toque para ouvir"
  },

  // Tamanhos da tela em px (logoAltura em % da altura).
  tamanhos: {
    hora: 30,
    dataTemp: 14,
    tituloSlide: 20,
    textoSlide: 15,
    musica: 16,
    status: 14,
    botoes: 13,
    logoAltura: 18
  },

  // Slides de comerciais/anunciantes e avisos.
  slides: [
    {
      imagem: "slides/exemplo-anuncie.png",
      titulo: "Anúncie Aqui!",
      texto: "Fale com agente pelo: (81) 9 8770-7507",
      link: "https://www.youtube.com/@bethopagodinhoradio",
      segundos: 6
    },
    {
      imagem: "slides/exemplo-programacao.png",
      titulo: "",
      texto: "",
      link: "",
      segundos: 6
    }
  ]
};
