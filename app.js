"use strict";

const cfg = window.RADIO_CONFIG || {};
const $ = (id) => document.getElementById(id);

// Só https sem credencial embutida (user:senha@) vira link válido:
// num repositório público, credencial no config é senha publicada.
// Link que só abre em outra aba (site da rádio): aceita http://.
function validSiteUrl(value) {
  const v = typeof value === "string" ? value.trim() : "";
  if (!/^http:\/\//i.test(v)) return validHttpsUrl(v);
  try {
    const parsed = new URL(v);
    return parsed.username || parsed.password ? "" : parsed.href;
  } catch (_) {
    return "";
  }
}

function validHttpsUrl(value) {
  if (typeof value !== "string") return "";
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) return "";
    return parsed.href;
  } catch (_) {
    return "";
  }
}
// Teto por campo: nome/slogan 120, título de slide 120, texto de
// slide 240 de verdade, URL do stream 2048 (link longo não corta).
function cfgText(value, max) {
  const teto = (typeof max === "number" && max > 0) ? max : 120;
  return typeof value === "string" ? value.trim().slice(0, teto) : "";
}

// ---------- Cores: só pelo editor/config ----------
// Só aceita #RRGGBB; cor inválida/plantada é ignorada e vale o
// padrão do CSS. Não há painel de cores dentro do app.
const COLOR_MAP = {
  fundo: "--bg1",
  fundo2: "--bg2",
  destaque: "--gold",
  destaque2: "--gold2",
  texto: "--text",
  textoSuave: "--muted",
  cartao: "--card" // só o retângulo do app; vazio = transparente
};
function validColor(value) {
  const v = typeof value === "string" ? value.trim().toLowerCase() : "";
  return /^#[0-9a-f]{6}$/.test(v) ? v : "";
}
(function applyRadioColors() {
  const fundoValido = validColor(cfg.cores && cfg.cores.fundo);
  Object.keys(COLOR_MAP).forEach((key) => {
    const value = validColor(cfg.cores && cfg.cores[key]);
    if (!value) return;
    // Guarda de contraste: texto igual ao fundo deixaria a tela
    // invisível — ignora e vale o padrão legível.
    if ((key === "texto" || key === "textoSuave") && fundoValido && value === fundoValido) return;
    document.documentElement.style.setProperty(COLOR_MAP[key], value);
    if (key === "fundo") {
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", value);
    }
  });
})();

// ---------- Textos e tamanhos da tela (editor/config) ----------
// Texto plantado/inválido (não-texto, vazio, gigante, controle)
// volta ao padrão; tudo entra por textContent, nunca como HTML.
// {nome}, {slogan}, {minutos}, {segundos}, {link} e {imagem}
// são trocados na hora de mostrar.
const TEXTOS_PADRAO = {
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
};
const TEXTOS_MAX = 300;
function textoTela(chave, vars) {
  const bruto = cfg.textos && cfg.textos[chave];
  let valor = (typeof bruto === "string" && bruto.trim() &&
    bruto.length <= TEXTOS_MAX && !/[\u0000-\u001f\u007f]/.test(bruto))
    ? bruto.trim() : TEXTOS_PADRAO[chave];
  const dados = Object.assign({
    nome: cfgText(cfg.nome) || "a rádio",
    slogan: cfgText(cfg.slogan).slice(0, 120)
  }, vars || {});
  Object.keys(dados).forEach((k) => {
    valor = valor.split("{" + k + "}").join(String(dados[k]));
  });
  return valor;
}
const TAMANHOS = {
  hora: ["--fs-hora", 30, 18, 44, "px"],
  dataTemp: ["--fs-data-temp", 14, 10, 20, "px"],
  tituloSlide: ["--fs-titulo-slide", 20, 12, 34, "px"],
  textoSlide: ["--fs-texto-slide", 15, 10, 24, "px"],
  musica: ["--fs-musica", 16, 11, 26, "px"],
  status: ["--fs-status", 14, 10, 22, "px"],
  botoes: ["--fs-botoes", 13, 10, 20, "px"],
  logoAltura: ["--logo-max", 18, 8, 30, "dvh"]
};
(function applyTamanhos() {
  Object.keys(TAMANHOS).forEach((chave) => {
    const [prop, padrao, min, max, unidade] = TAMANHOS[chave];
    const bruto = cfg.tamanhos && cfg.tamanhos[chave];
    let valor = (typeof bruto === "number" ||
      (typeof bruto === "string" && bruto.trim() !== ""))
      ? Number(bruto) : NaN;
    if (!Number.isFinite(valor)) valor = padrao;
    valor = Math.min(max, Math.max(min, valor));
    document.documentElement.style.setProperty(prop, valor + unidade);
  });
})();

const audio = $("audio");
const playBtn = $("playBtn");
const playIcon = $("playIcon");
const pauseIcon = $("pauseIcon");
const spinner = $("spinner");
const statusEl = $("status");
const volume = $("volume");
const volumeRow = $("volumeRow");
const muteBtn = $("muteBtn");
const soundIcon = $("soundIcon");
const muteIcon = $("muteIcon");
const sleepTimer = $("sleepTimer");
const installBtn = $("installBtn");
const installHelp = $("installHelp");
const shareBtn = $("shareBtn");
const copyBtn = $("copyBtn");
const whatsBtn = $("whatsBtn");
const nowTitle = $("nowTitle");
const autoplayOverlay = $("autoplayOverlay");
const autoplayMainBtn = $("autoplayMainBtn");
const autoplayCloseBtn = $("autoplayCloseBtn");

// Textos visíveis vindos do editor/config (com padrão seguro).
(function applyTextos() {
  const porId = {
    nowLabel: "tocandoAgora", installBtn: "botaoInstalar",
    shareBtn: "botaoCompartilhar", copyBtn: "botaoCopiar",
    whatsBtn: "botaoPedirMusica", slidesPause: "pausarSlides",
    autoplayOverlayText: "toqueParaOuvir",
    status: "statusParado"
  };
  Object.keys(porId).forEach((id) => {
    const el = $(id);
    if (el) el.textContent = textoTela(porId[id]);
  });
  const opcoes = { "0": "desligarNao", "15": "desligar15",
                   "30": "desligar30", "60": "desligar60" };
  Array.from(sleepTimer.options).forEach((op) => {
    if (opcoes[op.value]) op.textContent = textoTela(opcoes[op.value]);
  });
  $("nowPlaying").setAttribute("aria-label", textoTela("tocandoAgora"));
})();

let wantPlaying = false;
let intentionalStop = false;
let retryCount = 0;
let retryTimer = null;
let retryPending = false;
let watchdogTimer = null;
let sleepTimeout = null;
let deferredInstall = null;
let lastVolume = 1;
let attemptId = 0;
let hasPlayedThisAttempt = false;
let uiState = "idle";
let gaveUp = false; // desistiu de reconectar: volta quando a internet voltar
let progressTimer = null;
let lastProgressTime = 0;
let lastProgressAt = 0;

const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone =
  window.matchMedia("(display-mode: standalone)").matches ||
  window.navigator.standalone === true;

function setText(id, value) {
  const el = $(id);
  if (el && value) el.textContent = value;
}

if (cfgText(cfg.nome)) document.title = cfgText(cfg.nome).slice(0, 60) + " — Ouça ao vivo";
(function setupLogo() {
  const logo = $("radioLogo");
  const link = $("logoLink");
  const raw = cfgText(cfg.logo, 300);
  // Logo é SÓ arquivo local do pacote, de propósito: logo https
  // viraria rastreador externo (o servidor dela veria cada
  // ouvinte) e sumiria offline. Logo https/data:/javascript: ou
  // caminho inválido cai no padrão logo/logo.png, com aviso no
  // console (sem reproduzir o endereço).
  const localOk = raw && !/[:<>\"'`\\]/.test(raw) && !raw.includes("..") && !raw.startsWith("/");
  if (raw && !localOk) console.warn("Logo: só arquivo local do pacote; usando logo/logo.png.");
  logo.src = localOk ? encodeURI(raw) : "logo/logo.png";
  logo.alt = "Logo da " + (cfgText(cfg.nome) || "rádio");
  logo.addEventListener("error", () => { logo.src = "icons/icon-512.png"; }, { once: true });
  const site = validSiteUrl(cfg.site);
  if (site) {
    link.href = site;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", "Abrir o site oficial da " + (cfgText(cfg.nome) || "rádio"));
  } else {
    link.removeAttribute("href");
    link.removeAttribute("target");
    link.removeAttribute("rel");
    link.setAttribute("aria-label", "Logo da " + (cfgText(cfg.nome) || "rádio"));
  }
})();

// Conversor http → https, preenchido pelo editor. Aceita o endereço
// com ou sem "/stream" no final.
const CONVERSOR = validHttpsUrl(cfg.conversor)
  .replace(/\/+$/, "").replace(/(\/stream)?$/, (m) => (cfg.conversor ? "/stream" : ""));

function streamSrc() {
  const url = cfgText(cfg.streamUrl, 2048);
  return CONVERSOR && /^http:\/\//i.test(url)
    ? CONVERSOR + "?u=" + encodeURIComponent(url) : url;
}

function streamProblem() {
  const url = cfgText(cfg.streamUrl, 2048);
  if (!url || url.includes("COLE_AQUI")) {
    return textoTela("erroStreamSemLink");
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch (_) {
    return textoTela("erroStreamInvalido");
  }
  if (parsed.username || parsed.password) {
    return textoTela("erroStreamSenha");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return textoTela("erroStreamProtocolo");
  }
  if (location.protocol === "https:" && parsed.protocol !== "https:" && !CONVERSOR) {
    return textoTela("erroStreamHttp");
  }
  return "";
}

function setStatus(text, isError) {
  statusEl.textContent = text;
  statusEl.classList.toggle("error", Boolean(isError));
}

// Ícones SVG não obedecem à propriedade .hidden (só HTMLElement):
// é preciso mexer no atributo, senão play não vira pausa na tela.
function setHidden(el, hide) {
  if (hide) el.setAttribute("hidden", "");
  else el.removeAttribute("hidden");
}

function setUi(state) {
  uiState = state;
  // state: idle | loading | playing | error
  setHidden(playIcon, state === "playing" || state === "loading");
  setHidden(pauseIcon, state !== "playing");
  setHidden(spinner, state !== "loading");
  playBtn.setAttribute("aria-label", state === "playing" ? "Pausar a rádio" : "Ouvir a rádio");
}

function clearRetry() {
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null;
  retryPending = false;
}

function clearWatchdog() {
  if (watchdogTimer) clearTimeout(watchdogTimer);
  watchdogTimer = null;
}

// Vigia de progresso: som que trava em silêncio sem disparar evento
// (currentTime parado) também reconecta, sem ficar "ouvindo" mudo.
function startProgressWatch() {
  stopProgressWatch();
  lastProgressTime = audio.currentTime || 0;
  lastProgressAt = Date.now();
  progressTimer = setInterval(() => {
    if (!wantPlaying || uiState !== "playing") return;
    const t = audio.currentTime || 0;
    if (t !== lastProgressTime) {
      lastProgressTime = t;
      lastProgressAt = Date.now();
    } else if (Date.now() - lastProgressAt > 15000) {
      stopProgressWatch();
      scheduleRetry(textoTela("statusAudioTravou"));
    }
  }, 5000);
}
function stopProgressWatch() {
  if (progressTimer) clearInterval(progressTimer);
  progressTimer = null;
}

function armWatchdog(ms) {
  clearWatchdog();
  watchdogTimer = setTimeout(() => {
    if (wantPlaying) scheduleRetry(textoTela("statusSinalTravou"));
  }, ms);
}

let autoplayBlocked = false;
let autoplayDismissed = false;
// Aviso grande NÃO bloqueante (pílula no rodapé): o contêiner tem
// pointer-events:none e só os botões recebem toque, então
// compartilhar/instalar/controles/redes/slides seguem clicáveis
// com o aviso visível. O corpo reserva espaço no rodapé para a
// pílula não cobrir os botões da tela.
function showAutoplayOverlay() {
  if (!autoplayOverlay || autoplayDismissed) return;
  autoplayOverlay.hidden = false;
  document.body.classList.add("autoplay-aviso");
}
function hideAutoplayOverlay() {
  if (autoplayOverlay) autoplayOverlay.hidden = true;
  document.body.classList.remove("autoplay-aviso");
}
// Fechar (× ou Esc) só dispensa o aviso: NÃO inicia a reprodução.
// O play e a área neutra continuam iniciando no primeiro toque.
function dismissAutoplayOverlay() {
  autoplayDismissed = true;
  hideAutoplayOverlay();
}
if (autoplayCloseBtn) autoplayCloseBtn.addEventListener("click", dismissAutoplayOverlay);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && autoplayOverlay && !autoplayOverlay.hidden) {
    dismissAutoplayOverlay();
  }
});
async function startPlayback(isRetry) {
  const problem = streamProblem();
  if (problem) {
    wantPlaying = false;
    setUi("error");
    setStatus(problem, true);
    return;
  }
  gaveUp = false;
  wantPlaying = true;
  intentionalStop = false;
  retryPending = false;
  hasPlayedThisAttempt = false;
  const myAttempt = ++attemptId;
  setUi("loading");
  setStatus(textoTela(isRetry ? "statusReconectando" : "statusConectando"));
  audio.src = streamSrc();
  armWatchdog(20000);
  try {
    await audio.play();
  } catch (err) {
    if (myAttempt !== attemptId) return;
    // Autoplay bloqueado pelo navegador (sem toque): não finge,
    // não entra em loop de reconexão; o primeiro toque inicia.
    if (err && err.name === "NotAllowedError") {
      wantPlaying = false;
      autoplayBlocked = true;
      clearWatchdog();
      setUi("idle");
      setStatus(textoTela("statusParado"));
      showAutoplayOverlay(); // aviso grande: um toque e toca
      return;
    }
    // Rejeição de tentativa antiga não agenda por cima da nova.
    if (wantPlaying && !intentionalStop) scheduleRetry();
  }
}

function stopPlayback(message) {
  gaveUp = false;
  wantPlaying = false;
  intentionalStop = true;
  attemptId += 1;
  hasPlayedThisAttempt = false;
  retryCount = 0;
  clearRetry();
  clearWatchdog();
  stopProgressWatch();
  if (sleepTimeout) { clearTimeout(sleepTimeout); sleepTimeout = null; sleepTimer.value = "0"; }
  hideAutoplayOverlay();
  clearNowPlaying();
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  setUi("idle");
  setStatus(message || textoTela("statusParado"));
  if ("mediaSession" in navigator) {
    try { navigator.mediaSession.playbackState = "paused"; } catch (_) {}
  }
}

function scheduleRetry(reason) {
  if (!wantPlaying || intentionalStop || retryPending) return;
  clearWatchdog();
  retryCount += 1;
  if (retryCount > 8) { // só seguidas; tocou entre elas, zera
    wantPlaying = false;
    gaveUp = true;
    stopProgressWatch();
    clearNowPlaying();
    try { audio.pause(); } catch (_) {}
    audio.removeAttribute("src");
    setUi("error");
    setStatus(textoTela("statusErroConexao"), true);
    return;
  }
  stopProgressWatch();
  try { audio.pause(); } catch (_) {}
  const wait = Math.min(2000 * retryCount, 15000);
  retryPending = true;
  setUi("loading");
  setStatus((reason || textoTela("statusNaoConectou")) + " " +
    textoTela("statusNovaTentativa", { segundos: Math.round(wait / 1000) }));
  retryTimer = setTimeout(() => startPlayback(true), wait);
}

// Internet voltou: retoma quem estava ouvindo (não quem pausou).
window.addEventListener("online", () => {
  if (!gaveUp && !(wantPlaying && retryPending)) return;
  clearRetry();
  retryCount = 0;
  startPlayback(true);
});

let suppressPlayClickUntil = 0;
let playPressedAt = 0;
playBtn.addEventListener("pointerdown", () => { playPressedAt = Date.now(); });
playBtn.addEventListener("click", () => {
  if (playPressedAt && Date.now() - playPressedAt > 900 && wantPlaying) {
    playPressedAt = 0; return; // segurou o play: soltar não pausa
  }
  playPressedAt = 0;
  // Toque que destravou o autoplay já iniciou no pointerdown;
  // o click do mesmo toque não pode cancelar (pausar) em seguida.
  if (Date.now() < suppressPlayClickUntil) { suppressPlayClickUntil = 0; return; }
  if (wantPlaying) stopPlayback();
  else { retryCount = 0; startPlayback(false); }
});

audio.addEventListener("playing", () => {
  hasPlayedThisAttempt = true;
  retryCount = 0;
  clearRetry();
  clearWatchdog();
  autoplayBlocked = false;
  autoplayDismissed = false;
  hideAutoplayOverlay();
  setUi("playing");
  setStatus(textoTela("statusTocando"));
  startProgressWatch();
  setupMediaSession();
});
audio.addEventListener("waiting", () => {
  if (wantPlaying) {
    setUi("loading");
    setStatus(textoTela("statusCarregando"));
    armWatchdog(20000);
  }
});
audio.addEventListener("stalled", () => {
  if (wantPlaying) {
    setStatus(textoTela("statusSinalInstavel"));
    armWatchdog(15000);
  }
});
audio.addEventListener("error", () => {
  if (wantPlaying && !intentionalStop) scheduleRetry();
});
audio.addEventListener("ended", () => {
  if (wantPlaying && !intentionalStop) scheduleRetry(textoTela("statusTransmissaoEncerrou"));
});
audio.addEventListener("pause", () => {
  // Pause externo (sistema/fone) após tocar é pausa, não queda:
  // não reconecta lutando com o ouvinte. Queda de verdade vem por
  // error/ended/stalled/vigia. Pause antes de tocar é ignorado.
  if (wantPlaying && !intentionalStop && !retryPending && hasPlayedThisAttempt) {
    stopPlayback(textoTela("statusPausado"));
  }
});

// ---------- Volume e mudo ----------
function syncMuteUi() {
  const muted = audio.muted || audio.volume === 0;
  setHidden(soundIcon, muted);
  setHidden(muteIcon, !muted);
  muteBtn.setAttribute("aria-pressed", String(muted));
  muteBtn.setAttribute("aria-label", muted ? "Ativar o som" : "Silenciar");
}

volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
  if (audio.volume > 0) {
    lastVolume = audio.volume;
    audio.muted = false;
  }
  syncMuteUi();
});
// Volume ao abrir: config volumeInicial (0 a 100); inválido = 80.
(function applyInitialVolume() {
  const rawVolume = cfg.volumeInicial;
  let v = (typeof rawVolume === "number" || typeof rawVolume === "string")
    ? Number(rawVolume) : NaN;
  if (rawVolume === "") v = NaN;
  if (!Number.isFinite(v)) v = 80;
  v = Math.min(100, Math.max(0, v)) / 100;
  audio.volume = v;
  volume.value = String(v);
  lastVolume = v || 0.8;
})();

muteBtn.addEventListener("click", () => {
  if (audio.muted || audio.volume === 0) {
    audio.muted = false;
    audio.volume = lastVolume || 0.8;
    volume.value = String(audio.volume);
  } else {
    lastVolume = audio.volume;
    audio.muted = true;
  }
  syncMuteUi();
});
syncMuteUi();

// No iPhone/iPad o Safari ignora o volume da página: esconde o
// controle deslizante e mantém só o botão de mudo.
if (isIos) {
  volume.hidden = true;
  const label = volumeRow.querySelector("label");
  if (label) label.hidden = true;
}

// ---------- Desligar sozinho ----------
sleepTimer.addEventListener("change", () => {
  if (sleepTimeout) clearTimeout(sleepTimeout);
  sleepTimeout = null;
  const minutes = Number(sleepTimer.value);
  if (minutes && !wantPlaying) {
    sleepTimer.value = "0";
    setStatus(textoTela("statusParado"));
    return; // desligar sozinho só arma com a rádio tocando
  }
  if (!minutes) {
    if (uiState !== "loading") {
      setStatus(textoTela(wantPlaying ? "statusTocando" : "statusParado"));
    }
    return;
  }
  sleepTimeout = setTimeout(() => {
    sleepTimer.value = "0";
    stopPlayback(textoTela("statusDesligado"));
  }, minutes * 60 * 1000);
  if (uiState !== "loading") setStatus(textoTela("statusVaiDesligar", { minutos: minutes }));
});

function setupMediaSession() {
  if (!("mediaSession" in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: nowTitle.textContent || cfgText(cfg.nome) || "Rádio ao vivo",
      artist: cfgText(cfg.nome) || "Rádio ao vivo",
      album: cfgText(cfg.cidade),
      artwork: [
        { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }
      ]
    });
    navigator.mediaSession.playbackState = "playing";
  } catch (_) {}
  [["play", () => { retryCount = 0; startPlayback(false); }],
   ["pause", () => stopPlayback()],
   ["stop", () => stopPlayback()]].forEach(([action, handler]) => {
    try { navigator.mediaSession.setActionHandler(action, handler); } catch (_) {}
  });
}

// ---------- Tocando agora (sem inventar música) ----------
// Com musicaAtualUrl no config, usa esse endereço. Vazio, procura
// sozinho no servidor do stream: status-json.xsl (Icecast) e
// 7.html (Shoutcast). A caixa só aparece com título de verdade;
// título velho some na 2ª falha seguida ou ao parar.
let nowFailures = 0; // falhas seguidas p/ o título velho sumir (2ª)
let nowBackoff = 0;  // recuo entre tentativas: NÃO zera ao limpar
                     // o título; só um título válido zera.
let nowSeq = 0;
let nowNextAt = 0;
function clearNowPlaying() {
  nowSeq += 1;
  nowFailures = 0; // nowBackoff fica: falha permanente recua de verdade
  nowTitle.textContent = "";
  $("nowPlaying").hidden = true;
  if ("mediaSession" in navigator && navigator.mediaSession.metadata) {
    try { navigator.mediaSession.metadata = new MediaMetadata({
      title: cfgText(cfg.nome) || "Rádio ao vivo",
      artist: cfgText(cfg.nome) || "Rádio ao vivo" }); } catch (_) {}
  }
}
function nowPlayingCandidates() {
  const configured = validHttpsUrl(cfg.musicaAtualUrl);
  if (configured) return [{ url: configured, plain: true }];
  const stream = validHttpsUrl(cfg.streamUrl);
  if (!stream) return [];
  try {
    const origin = new URL(stream).origin;
    return [
      { url: origin + "/status-json.xsl", plain: false },
      { url: origin + "/7.html", plain: false }
    ];
  } catch (_) {
    return [];
  }
}
// Título pode vir número (JSON title:123, icestats title número):
// número finito é título válido e aparece como texto. Booleano,
// objeto e afins continuam sem título.
function titleValue(value) {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}
function titleFromNowPlayingText(text, allowPlain) {
  const clean = String(text || "").trim();
  if (!clean) return "";
  try {
    const data = JSON.parse(clean);
    if (!data || typeof data !== "object") return "";
    for (const key of ["title", "titulo", "musica", "song", "songtitle", "current_song"]) {
      const v = titleValue(data[key]);
      if (v) return v;
    }
    const source = data.icestats && data.icestats.source;
    const mounts = Array.isArray(source) ? source : (source ? [source] : []);
    let mount = "";
    try { mount = decodeURIComponent(new URL(cfgText(cfg.streamUrl, 2048)).pathname).replace(/\/+$/, ""); } catch (_) {}
    const withTitle = mounts.filter((m) => m && titleValue(m.title));
    // Sem mount certo = sem título: nunca mostrar outra estação.
    const chosen = withTitle.find((m) => {
      try {
        const p = decodeURIComponent(new URL(String(m.listenurl || ""), new URL(cfgText(cfg.streamUrl, 2048)).origin).pathname).replace(/\/+$/, "");
        // Mount EXATO (caminho inteiro): /outra/live não casa stream /live.
        return mount && p === mount;
      } catch (_) { return false; }
    }) || (withTitle.length === 1 && !withTitle[0].listenurl ? withTitle[0] : null);
    return chosen ? titleValue(chosen.title) : "";
  } catch (_) {
    // Shoutcast 7.html: "ouvintes,...,título" — o DNAS real vem
    // embrulhado em <HTML><body>...</body></HTML>; procura o padrão.
    const shout = clean.match(/(?:^|>)(\d{1,7}),(\d),(\d{1,7}),(\d{1,7}),(\d{1,7}),(\d{1,4}),([^<]*)/) && clean.match(/\d+,\d+,\d+,\d+,\d+,\d+,([^<]*)/);
    if (shout) {
      const t = shout[1].trim();
      return /^unknown$/i.test(t) ? "" : t;
    }
    // Texto puro só vale do endereço configurado pelo dono; nos
    // derivados, texto de erro do servidor não vira "música".
    if (!allowPlain || clean.length > 200 || clean.includes("<")) return "";
    if (/^(unknown|error|not found|unauthorized|forbidden)\b/i.test(clean)) return "";
    return clean;
  }
}
async function fetchTextCapped(url, maxBytes, rotulo) {
  const controller = "AbortController" in window ? new AbortController() : null;
  const abortTimer = controller ? setTimeout(() => controller.abort(), 8000) : null;
  try {
    const res = await fetch(url, {
      cache: "no-store",
      signal: controller ? controller.signal : undefined
    });
    if (!res.ok) {
      // Erro HTTP não é silencioso: avisa o status (nunca a URL,
      // que pode carregar token) e conta para o recuo de quem chamou.
      console.warn((rotulo || "Pedido") + ": servidor respondeu HTTP " + res.status + ".");
      return null;
    }
    if (res.body && res.body.getReader) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      let total = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.length;
        if (total > maxBytes) { try { reader.cancel(); } catch (_) {} return null; }
        text += decoder.decode(value, { stream: true });
      }
      return text + decoder.decode();
    }
    const text = await res.text();
    return text.length > maxBytes ? null : text;
  } finally {
    if (abortTimer) clearTimeout(abortTimer);
  }
}
// Recuo progressivo em falha permanente (404/CORS/HTTP): 20s,
// 20s, 40s, 60s, 2min, 3min, 4min e teto de ~5min entre
// tentativas. Parado, o piso é 40s (título velho some na 2ª falha).
function nowDelayMs() {
  const tabela = [20, 20, 40, 60, 120, 180, 240, 300];
  const seg = tabela[Math.min(nowBackoff, tabela.length - 1)];
  return Math.max(seg, wantPlaying ? 0 : 40) * 1000;
}
async function updateNowPlaying() {
  const mySeq = ++nowSeq;
  nowNextAt = Date.now() + 20000; // provisório: não sobrepõe busca
  for (const cand of nowPlayingCandidates()) {
    try {
      const text = await fetchTextCapped(cand.url, 65536, "Tocando agora");
      if (text === null) continue;
      if (mySeq !== nowSeq) return; // resposta velha / após stop
      const title = titleFromNowPlayingText(text, cand.plain).slice(0, 140);
      if (title && !/^unknown$/i.test(title)) {
        nowFailures = 0;
        nowBackoff = 0; // só título válido zera o recuo
        nowNextAt = Date.now() + nowDelayMs();
        nowTitle.textContent = title;
        $("nowPlaying").hidden = false;
        if (wantPlaying) setupMediaSession();
        return;
      }
    } catch (_) {
      // Rede/CORS: avisa sem URL/token e conta para o recuo.
      console.warn("Tocando agora: falha de rede ao buscar o título.");
    }
  }
  if (mySeq !== nowSeq) return;
  nowFailures += 1;
  nowBackoff += 1;
  nowNextAt = Date.now() + nowDelayMs();
  if (nowFailures >= 2) clearNowPlaying(); // título velho some; recuo fica
}
updateNowPlaying();
if (nowPlayingCandidates().length) {
  // Confere a cada 5s se já é hora: o recuo (nowNextAt) manda.
  // Tocando 20s, parado 40s, falha permanente recua até ~5min.
  setInterval(() => {
    if (document.hidden) return;
    if (Date.now() >= nowNextAt) updateNowPlaying();
  }, 5000);
}

// ---------- Faixa: hora certa, calendário e temperatura ----------
(function setupInfoBar() {
  const bar = $("infoBar");
  const clockEl = $("infoClock");
  const dateEl = $("infoDate");
  const tempEl = $("infoTemp");
  const showClock = cfg.mostrarRelogio === true;
  const showTemp = cfg.mostrarTemperatura === true;
  if (!showClock && !showTemp) return;

  // Faixa estável: a estrutura (separadores/visibilidade) só muda
  // quando uma parte aparece ou some; a cada segundo muda SÓ o texto
  // do relógio, sem reconstruir a faixa nem mexer na data/temperatura.
  let barSignature = null;
  let lastClockText = "";
  let lastDateText = "";
  function renderBar() {
    const parts = [clockEl, dateEl, tempEl].filter((el) => el.textContent);
    const signature = parts.map((el) => el.id).join(",");
    if (signature === barSignature) return;
    barSignature = signature;
    bar.hidden = parts.length === 0;
    // Empilhado: hora grande em cima; embaixo data • temperatura.
    // O separador só entra antes da temperatura quando há data.
    [clockEl, dateEl, tempEl].forEach((el) => {
      el.classList.toggle("info-sep",
        el === tempEl && Boolean(dateEl.textContent) && Boolean(tempEl.textContent));
    });
  }
  function tickClock() {
    if (!showClock) return;
    const now = new Date();
    const clockText = now.toLocaleTimeString("pt-BR", { hour12: false });
    if (clockText !== lastClockText) {
      lastClockText = clockText;
      clockEl.textContent = clockText;
    }
    const date = now.toLocaleDateString("pt-BR", {
      weekday: "long", day: "numeric", month: "long"
    });
    const dateText = date.charAt(0).toUpperCase() + date.slice(1);
    if (dateText !== lastDateText) {
      lastDateText = dateText;
      dateEl.textContent = dateText;
    }
    renderBar();
  }
  tickClock();
  if (showClock) setInterval(tickClock, 1000);

  async function updateTemp() {
    if (!showTemp || document.hidden) return;
    const lat = cfg.latitude;
    const lon = cfg.longitude;
    // Só número de verdade: null/true/texto não vira 0,0 nem 1,1
    // rotulado com a cidade. 0,0 também é recusado.
    if (typeof lat !== "number" || typeof lon !== "number" ||
        !Number.isFinite(lat) || !Number.isFinite(lon) ||
        Math.abs(lat) > 90 || Math.abs(lon) > 180 || (lat === 0 && lon === 0)) return;
    const url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat +
      "&longitude=" + lon + "&current=temperature_2m&timezone=America%2FSao_Paulo";
    try {
      const text = await fetchTextCapped(url, 32768, "Temperatura");
      if (text === null) throw new Error("sem resposta");
      const data = JSON.parse(text);
      const temp = data && data.current && data.current.temperature_2m;
      if (typeof temp !== "number" || !Number.isFinite(temp) || temp < -50 || temp > 60) {
        throw new Error("temperatura inválida");
      }
      const cidade = cfgText(cfg.cidade);
      const tempText = Math.round(temp) + "°C" + (cidade ? " em " + cidade : "");
      if (tempEl.textContent !== tempText) tempEl.textContent = tempText;
    } catch (_) {
      if (tempEl.textContent) tempEl.textContent = ""; // falha esconde só a temperatura
    }
    renderBar();
  }
  updateTemp();
  if (showTemp) {
    setInterval(updateTemp, 15 * 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) updateTemp();
    });
  }
})();

// ---------- Instalar como aplicativo ----------
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstall = event;
});

function installInstructions() {
  if (location.protocol === "file:") return textoTela("instalarArquivo");
  if (isIos) return textoTela("instalarIos");
  if (/android/i.test(navigator.userAgent)) return textoTela("instalarAndroid");
  return textoTela("instalarComputador");
}

let installBusy = false;
installBtn.addEventListener("click", async () => {
  if (installBusy) return;
  installBusy = true;
  try { await installClick(); } finally { installBusy = false; }
});
async function installClick() {
  if (isStandalone) {
    installHelp.textContent = textoTela("jaInstalado");
    installHelp.hidden = false;
    return;
  }
  if (deferredInstall) {
    deferredInstall.prompt();
    try { await deferredInstall.userChoice; } catch (_) {}
    deferredInstall = null;
    return;
  }
  installHelp.textContent = installInstructions();
  installHelp.hidden = false;
}

window.addEventListener("appinstalled", () => {
  installBtn.textContent = textoTela("botaoInstalado");
  installHelp.hidden = true;
  if (uiState !== "loading" && !wantPlaying) setStatus(textoTela("statusInstalado"));
});
if (isStandalone) installBtn.textContent = textoTela("botaoInstalado");

// ---------- Compartilhar ----------
function cleanPageUrl() {
  if (location.protocol === "file:") return "";
  return location.origin + location.pathname;
}
function shareText() {
  const url = cleanPageUrl();
  return (textoTela("compartilharTexto") + (url ? " " + url : "")).trim();
}

shareBtn.addEventListener("click", () => {
  const whats = "https://wa.me/?text=" + encodeURIComponent(shareText());
  window.open(whats, "_blank", "noopener,noreferrer");
});

copyBtn.addEventListener("click", async () => {
  try {
    if (!cleanPageUrl()) throw new Error("file");
    await navigator.clipboard.writeText(cleanPageUrl());
    setStatus(textoTela("linkCopiado"));
    setTimeout(() => { if (wantPlaying && uiState === "playing") setStatus(textoTela("statusTocando")); }, 3000);
  } catch (_) {
    setStatus(cleanPageUrl()
      ? textoTela("copiarReserva", { link: cleanPageUrl() })
      : textoTela("copiarSemLink"));
  }
});

// ---------- WhatsApp e redes sociais com ícones ----------
const digits = (typeof cfg.whatsapp === "string" ? cfg.whatsapp : "").replace(/\D/g, "");
const whatsNumber = digits.length >= 12 && digits.length <= 15 && !/^(\d)\1+$/.test(digits) ? digits : "";
if (whatsNumber) {
  whatsBtn.href = "https://wa.me/" + whatsNumber + "?text=" +
    encodeURIComponent(textoTela("pedirMusicaTexto"));
  whatsBtn.hidden = false;
}

const ICONS = {
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.9.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.9.1-3.2 0-3.6 0-4.8-.1-3.3-.1-4.8-1.7-4.9-4.9-.1-1.3-.1-1.6-.1-4.8s0-3.6.1-4.8C2.4 4 4 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zm0 3.6a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.5 12 4.5 12 4.5s-7 0-8.9.6A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.6 8.9.6 8.9.6s7 0 8.9-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.5 12 31 31 0 0 0 23 7.2zM9.8 15.5v-7l6 3.5-6 3.5z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.6 6.7a5.8 5.8 0 0 1-3.5-4.2V2h-3.4v13.7a2.9 2.9 0 1 1-2-2.7V9.5a6.3 6.3 0 1 0 5.4 6.2V8.6a9 9 0 0 0 5.2 1.6V6.8c-.6 0-1.2 0-1.7-.1z"/></svg>',
  site: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm7.9 6h-3a15.6 15.6 0 0 0-1.4-3.3A8 8 0 0 1 19.9 8zM12 4.1c.9 1.2 1.9 2.8 2.4 3.9H9.6C10.1 6.9 11.1 5.3 12 4.1zM4.1 8a8 8 0 0 1 4.4-3.3A15.6 15.6 0 0 0 7.1 8h-3zM4.1 10h2.6c-.1.7-.2 1.3-.2 2s.1 1.3.2 2H4.1a8.2 8.2 0 0 1 0-4zm.9 6h3c.3 1.2.8 2.3 1.4 3.3A8 8 0 0 1 5 16zm7 3.9c-.9-1.2-1.9-2.8-2.4-3.9h4.8c-.5 1.1-1.5 2.7-2.4 3.9zm2.6-5.9H9.4a14 14 0 0 1 0-4h5.2a14 14 0 0 1 0 4zm.9 5.3c.6-1 1.1-2.1 1.4-3.3h3a8 8 0 0 1-4.4 3.3zm1.4-5.3c.1-.7.2-1.3.2-2s-.1-1.3-.2-2h2.6a8.2 8.2 0 0 1 0 4h-2.6z"/></svg>'
};

const social = $("social");
[
  ["whatsapp", "WhatsApp da rádio", whatsNumber ? "https://wa.me/" + whatsNumber : ""],
  ["site", "Site da rádio", cfg.site],
  ["instagram", "Instagram da rádio", cfg.instagram],
  ["facebook", "Facebook da rádio", cfg.facebook],
  ["youtube", "YouTube da rádio", cfg.youtube],
  ["tiktok", "TikTok da rádio", cfg.tiktok]
].forEach(([key, label, rawUrl]) => {
  const url = rawUrl === cfg.site ? validSiteUrl(rawUrl) : validHttpsUrl(rawUrl);
  if (!url) return;
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.className = key;
  a.setAttribute("aria-label", label);
  a.title = label;
  a.innerHTML = ICONS[key];
  social.appendChild(a);
});

// ---------- Slides de fotos, textos e comerciais ----------
// Posição configurável: "abaixo" move a área para depois do status.
if (String(cfg.posicaoSlides || "acima").trim().toLowerCase() === "abaixo") {
  const slidesBoxEl = $("slidesBox");
  if (slidesBoxEl && statusEl && statusEl.parentNode) {
    statusEl.parentNode.insertBefore(slidesBoxEl, statusEl.nextSibling);
  }
}
(function setupSlides() {
  const box = $("slidesBox");
  const track = $("slidesTrack");
  const dotsBox = $("slidesDots");
  const pauseBtn = $("slidesPause");
  const raw = Array.isArray(cfg.slides) ? cfg.slides : [];

  function validImage(value) {
    const v = String(value || "").trim();
    if (!v) return "";
    if (/^https:\/\//i.test(v)) return validHttpsUrl(v);
    // Caminho relativo dentro do pacote: aceita espaço e acento no
    // nome do arquivo; recusa esquema, //, .. e caracteres de HTML.
    if (!/[:<>\"'`\\]/.test(v) && !v.includes("..") && !v.startsWith("/")) return v;
    return "";
  }

  if (raw.length > 30) console.warn("Slides: só os 30 primeiros são usados.");
  const slides = raw
    .filter((s) => s && (validImage(s.imagem) || cfgText(s.titulo) || cfgText(s.texto)))
    .slice(0, 30)
    .map((s) => ({
      imagem: validImage(s.imagem),
      titulo: cfgText(s.titulo, 120),
      texto: cfgText(s.texto, 240),
      imagemInvalida: Boolean(String(s.imagem || "").trim()) && !validImage(s.imagem),
      link: validHttpsUrl(s.link),
      segundos: Math.min(30, Math.max(3, Number(s.segundos) || 6))
    }));

  if (!slides.length) return;
  box.hidden = false;

  let index = 0;
  let timer = null;
  let userPaused = false;
  let hoverPaused = false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  slides.forEach((slide, i) => {
    const el = document.createElement(slide.link ? "a" : "div");
    el.className = "slide";
    if (slide.link) {
      el.href = slide.link;
      el.target = "_blank";
      el.rel = "noopener noreferrer";
      el.setAttribute("aria-label", (slide.titulo || "Comercial") + " (abre em nova aba)");
    }
    if (slide.imagem) {
      const img = document.createElement("img");
      img.src = encodeURI(slide.imagem).replace(/#/g, "%23");
      img.alt = slide.titulo || "Comercial da rádio";
      img.loading = i === 0 ? "eager" : "lazy";
      img.addEventListener("error", () => {
        img.remove();
        if (slide.titulo || slide.texto) {
          const warn = document.createElement("div");
          warn.className = "slide-caption";
          const span = document.createElement("span");
          span.textContent = textoTela("slideImagemQuebradaCurta");
          warn.appendChild(span);
          el.appendChild(warn);
        }
        if (!slide.titulo && !slide.texto) {
          const warn = document.createElement("div");
          warn.className = "slide-text-only";
          const strong = document.createElement("strong");
          strong.textContent = textoTela("slideImagemQuebradaTitulo");
          const span = document.createElement("span");
          span.textContent = textoTela("slideImagemQuebradaTexto", { imagem: slide.imagem });
          warn.appendChild(strong);
          warn.appendChild(span);
          el.appendChild(warn);
        }
      });
      el.appendChild(img);
      if (slide.imagemInvalida) {
        const warn = document.createElement("div");
        warn.className = "slide-caption";
        const span = document.createElement("span");
        span.textContent = textoTela("slideImagemQuebradaCurta");
        warn.appendChild(span);
        el.appendChild(warn);
      } else if (slide.titulo || slide.texto) {
        const cap = document.createElement("div");
        cap.className = "slide-caption";
        if (slide.titulo) {
          const strong = document.createElement("strong");
          strong.textContent = slide.titulo;
          cap.appendChild(strong);
        }
        if (slide.texto) {
          const span = document.createElement("span");
          span.textContent = slide.texto;
          cap.appendChild(span);
        }
        el.appendChild(cap);
      }
    } else {
      const textBox = document.createElement("div");
      textBox.className = "slide-text-only";
      if (slide.titulo) {
        const strong = document.createElement("strong");
        strong.textContent = slide.titulo;
        textBox.appendChild(strong);
      }
      if (slide.texto) {
        const span = document.createElement("span");
        span.textContent = slide.texto;
        textBox.appendChild(span);
      }
      if (slide.imagemInvalida) {
        const span = document.createElement("span");
        span.textContent = textoTela("slideImagemQuebradaCurta");
        textBox.appendChild(span);
      }
      el.appendChild(textBox);
    }
    track.appendChild(el);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", "Ir para o slide " + (i + 1));
    dot.addEventListener("click", () => goTo(i, true));
    dotsBox.appendChild(dot);
  });

  const dots = Array.from(dotsBox.children);
  const slideEls = Array.from(track.children);

  function render() {
    track.style.transform = "translateX(-" + index * 100 + "%)";
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    slideEls.forEach((el, i) => {
      const active = i === index;
      el.setAttribute("aria-hidden", active ? "false" : "true");
      if (el.tagName === "A") el.tabIndex = active ? 0 : -1;
    });
  }

  function schedule() {
    if (timer) clearTimeout(timer);
    timer = null;
    if (slides.length < 2 || userPaused || hoverPaused || reducedMotion || document.hidden) return;
    timer = setTimeout(() => goTo(index + 1, false), slides[index].segundos * 1000);
  }

  function goTo(next, manual) {
    index = ((next % slides.length) + slides.length) % slides.length;
    render();
    schedule();
  }

  $("slidePrev").addEventListener("click", () => goTo(index - 1, true));
  $("slideNext").addEventListener("click", () => goTo(index + 1, true));

  pauseBtn.addEventListener("click", () => {
    userPaused = !userPaused;
    pauseBtn.textContent = textoTela(userPaused ? "retomarSlides" : "pausarSlides");
    pauseBtn.setAttribute("aria-label", userPaused ? "Retomar os slides" : "Pausar os slides");
    schedule();
  });

  const viewport = $("slidesViewport");
  ["mouseenter", "focusin", "touchstart"].forEach((eventName) =>
    viewport.addEventListener(eventName, () => { hoverPaused = true; schedule(); }, { passive: true })
  );
  ["mouseleave", "focusout", "touchend"].forEach((eventName) =>
    viewport.addEventListener(eventName, () => { hoverPaused = false; schedule(); }, { passive: true })
  );

  let touchX = null;
  let suppressClickUntil = 0;
  viewport.addEventListener("touchstart", (event) => {
    touchX = event.changedTouches[0].clientX;
  }, { passive: true });
  viewport.addEventListener("touchend", (event) => {
    if (touchX === null) return;
    const dx = event.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 45) {
      // Arrastar para passar o slide não pode abrir o link do anunciante.
      suppressClickUntil = Date.now() + 600;
      goTo(index + (dx < 0 ? 1 : -1), true);
    }
  }, { passive: true });
  viewport.addEventListener("click", (event) => {
    if (Date.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);

  document.addEventListener("visibilitychange", schedule);

  if (slides.length < 2) {
    $("slidePrev").hidden = true;
    $("slideNext").hidden = true;
    pauseBtn.hidden = true;
    dotsBox.hidden = true;
  }
  render();
  schedule();
})();

// Estado inicial: só o play visível.
setUi("idle");
const initialProblem = streamProblem();
if (initialProblem) {
  setUi("error");
  setStatus(initialProblem, true);
} else if (cfg.autoplay === true && !document.getElementById("mrsPlayer")) {
  // Autoplay ligado no config/editor: tenta tocar ao abrir. Se o
  // navegador bloquear o som sem toque, o status pede o toque e o
  // primeiro toque em qualquer lugar da página inicia.
  retryCount = 0;
  startPlayback(false);
  const tentarAutoplay = () => {
    if (!autoplayBlocked || wantPlaying) return;
    autoplayBlocked = false;
    hideAutoplayOverlay(); // se bloquear de novo, o aviso volta
    retryCount = 0;
    startPlayback(false); // se bloquear de novo, o aviso volta
  };
  if (autoplayMainBtn) autoplayMainBtn.addEventListener("click", tentarAutoplay);
  document.addEventListener("pointerdown", (event) => {
    if (!autoplayBlocked || wantPlaying) return;
    const alvo = event.target;
    // Fechar o aviso (×) nunca inicia, nem pelo pointerdown.
    if (alvo && alvo.closest && alvo.closest("#autoplayCloseBtn")) return;
    // Toque em compartilhar/instalar/redes/slide/controle NÃO inicia:
    // só o aviso grande, o play ou área neutra da página.
    if (alvo && alvo.closest && alvo.closest("a, input, select, .slide, .social, .actions, .controls-row")) return;
    if (alvo && alvo.closest && alvo.closest("button") && !playBtn.contains(alvo) &&
        !(autoplayOverlay && autoplayOverlay.contains(alvo))) return;
    if (alvo && playBtn.contains(alvo)) suppressPlayClickUntil = Date.now() + 1000;
    tentarAutoplay();
  });
  // Voltou o foco/visibilidade: tenta de novo (app instalado costuma
  // ganhar permissão); bloqueado de novo, o aviso continua.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tentarAutoplay(); });
  window.addEventListener("focus", tentarAutoplay);
  window.addEventListener("pageshow", tentarAutoplay);
}

// ---------- Service worker ----------
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}


// Player embutido: a própria página da rádio (campo "Site oficial").
const mrsFrame = document.getElementById("mrsPlayer");
if (mrsFrame) {
  const pagina = validSiteUrl(cfg.site);
  const bloqueia = location.protocol === "https:" && /^http:/i.test(pagina);
  if (pagina) document.getElementById("mrsAbrir").href = pagina;
  if (pagina && !bloqueia) mrsFrame.src = pagina;
  else mrsFrame.srcdoc = "<p style='color:#fff;font:14px sans-serif;text-align:center'>O player não pode ser embutido neste endereço. Use o link abaixo.</p>";
}
