// Conversor http → https para o player do app. Sem dependências.
// Variável APP_URL: endereço do app publicado, ex.:
// https://usuario.github.io/radio/  O conversor lê o config.js de lá e
// libera só o streaming que está no ar. Trocou no editor e publicou:
// ele acompanha sozinho em até 1 minuto.
const http = require("http");
const net = require("net");

const APP_URL = (process.env.APP_URL || "").trim().replace(/\/*$/, "/");
let cache = { quando: 0, host: "" };

async function hostLiberado() {
  if (Date.now() - cache.quando < 60000) return cache.host;
  try {
    const r = await fetch(APP_URL + "config.js?t=" + Date.now(), { signal: AbortSignal.timeout(10000) });
    const m = r.ok && (await r.text()).match(/^\s*streamUrl:\s*("(?:[^"\\\n]|\\.)*")/m);
    if (m) {
      const u = new URL(JSON.parse(m[1]));
      cache = { quando: Date.now(), host: u.hostname + ":" + (u.port || "80") };
    }
  } catch (_) {}
  return cache.host;
}

function relay(target, res, saltos, liberado) {
  let url;
  try { url = new URL(target); } catch (_) { return fail(res, 400); }
  const port = url.port || "80";
  if (url.protocol !== "http:" || url.hostname + ":" + port !== liberado) return fail(res, 403);

  const sock = net.connect(Number(port), url.hostname);
  let head = Buffer.alloc(0);
  sock.setTimeout(20000, () => sock.destroy());
  sock.on("error", () => fail(res, 502));
  sock.on("close", () => (res.headersSent ? res.end() : fail(res, 502)));
  res.on("close", () => sock.destroy());
  sock.on("connect", () => sock.write(
    "GET " + url.pathname + url.search + " HTTP/1.0\r\nHost: " + url.host +
    "\r\nUser-Agent: WinampMPEG/5.0\r\nIcy-MetaData: 0\r\nConnection: close\r\n\r\n"));

  // Lê o cabeçalho à mão: Shoutcast antigo responde "ICY 200 OK".
  sock.on("data", function ler(chunk) {
    // Resposta estranha da rádio não pode derrubar o servidor.
    try { tratar(chunk); } catch (_) { sock.destroy(); }
  });

  function tratar(chunk) {
    head = Buffer.concat([head, chunk]);
    const fim = head.indexOf("\r\n\r\n");
    if (fim < 0) { if (head.length > 16384) sock.destroy(); return; }
    sock.removeAllListeners("data");
    const texto = head.slice(0, fim).toString("latin1");
    const status = Number((texto.split("\r\n")[0].split(" ")[1]) || 0);
    const campo = (nome) => (texto.match(new RegExp("^" + nome + ":\\s*(.+)$", "im")) || [])[1];
    if (status >= 301 && status <= 308 && campo("location") && saltos < 3) {
      sock.removeAllListeners("close"); sock.destroy();
      return relay(new URL(campo("location"), url).href, res, saltos + 1, liberado);
    }
    const tipo = (campo("content-type") || "audio/mpeg").trim();
    if (status !== 200 || !/^(audio\/|application\/ogg)/i.test(tipo)) return sock.destroy();
    res.writeHead(200, { "Content-Type": tipo, "Cache-Control": "no-store" });
    res.write(head.slice(fim + 4));
    sock.pipe(res);
  }
}

function fail(res, code) {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(code);
  res.end();
}

http.createServer(async (req, res) => {
  let u;
  try { u = new URL(req.url, "http://x"); } catch (_) { return fail(res, 400); }
  if (u.pathname === "/stream") {
    try { return relay(u.searchParams.get("u") || "", res, 0, await hostLiberado()); } catch (_) { return fail(res, 502); }
  }
  res.writeHead(u.pathname === "/" ? 200 : 404);
  res.end(u.pathname === "/" ? "conversor ativo" : "");
}).listen(process.env.PORT || 3000);
