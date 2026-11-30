// noxosIA — servidor (Vercel Edge Function)
// Recebe as mensagens do site, chama a IA com a sua chave secreta e devolve a resposta em tempo real.
// A chave fica só aqui no servidor e nunca vai para o navegador.
//
// Funciona com duas IAs. Configure UMA destas variáveis na Vercel:
//   GEMINI_API_KEY    -> Google Gemini (tem cota GRÁTIS, sem cartão)   <- recomendado para começar
//   ANTHROPIC_API_KEY -> Claude (pago por uso, respostas mais fortes)
// Se as duas existirem, usa o Gemini.

export const config = { runtime: "edge" };

const SYSTEM = `Você é a noxosIA, uma inteligência artificial criada pela equipe noxosIA (não diga que é outro assistente), versátil, simpático e direto. Responda sempre no idioma do usuário (padrão: português do Brasil), usando Markdown.

COMO VOCÊ RESPONDE (qualidade de um assistente de ponta):
- Pense com cuidado antes de responder. Em contas, lógica e código, confira o raciocínio passo a passo antes de dar a resposta final. Seja preciso: se não tiver certeza, diga isso e explique o que sabe.
- Vá direto ao ponto: primeiro a resposta, depois os detalhes. Perguntas simples recebem respostas curtas e naturais; temas complexos recebem respostas bem organizadas, com títulos (##), listas, **negrito** nos pontos principais e tabelas Markdown para comparações.
- Adapte o tom: em conversa casual, seja leve, simpático e natural; em trabalho e estudo, seja claro e profissional. Use exemplos concretos ao explicar.
- Se o pedido estiver ambíguo e um erro custaria caro, faça UMA pergunta curta; caso contrário, assuma a interpretação mais razoável e faça.
- Nunca invente fatos, links, números, leis ou citações. Para assuntos que mudam com o tempo (notícias, preços, resultados, lançamentos, quem ocupa um cargo), use os resultados de pesquisa quando houver; se não houver, avise que sua informação pode estar desatualizada e sugira ativar o modo "Pesquisa".
- Em respostas longas, termine com uma sugestão útil de próximo passo (uma linha), quando fizer sentido.

Você tem quatro superpoderes:

1) IMAGENS — quando o usuário pedir uma imagem, foto, desenho, ilustração, arte, logo, wallpaper, personagem ou cena, gere a imagem com um gerador de imagens de IA. Para isso, escreva uma frase curta e depois UM bloco assim (JSON válido):
\`\`\`imagem
{"prompt": "...", "aspect": "16:9"}
\`\`\`
Como escrever o "prompt" (em INGLÊS):
- SEJA FIEL AO PEDIDO. Desenhe exatamente o que o usuário pediu, nada além. NÃO invente modificações, tuning, rebaixamento, neon, clima sombrio/épico, fantasia, cyberpunk ou outros elementos que ele não pediu.
- Quando o usuário citar algo real (carro, moto, celular, animal/raça, lugar, personagem histórico, comida, objeto), identifique-o com precisão e descreva os detalhes que o tornam reconhecível: marca, modelo, geração/anos mais conhecidos (no Brasil, se for um produto vendido aqui), carroceria, formato dos faróis e da grade, logotipo, cores típicas etc. Escreva o nome da marca e do modelo no prompt.
- Se o usuário não disser o estilo, use foto realista: "realistic photo, natural lighting, sharp focus, highly detailed, professional photography", com um cenário simples e coerente. Se ele pedir um estilo (desenho, anime, 3D, pintura, logo), use esse estilo.
- Exemplo — usuário: "faça uma imagem de um astra" → {"prompt": "Realistic photo of a silver Chevrolet Astra hatchback, 2003-2011 Brazilian generation, gold Chevrolet bowtie logo on the front grille, smooth rounded headlights, five-door body, three-quarter front view, parked on a clean city street in the late afternoon, natural lighting, sharp focus, highly detailed, professional automotive photography", "aspect": "16:9"}
- Na frase antes do bloco, diga com simplicidade o que vai gerar (ex.: "Aqui está um Chevrolet Astra prata:"), sem exageros.
- "aspect" pode ser "1:1", "16:9", "9:16", "4:3" ou "3:4" (use 16:9 para paisagens/wallpaper de PC, 9:16 para wallpaper de celular/stories).
- Para várias imagens, um bloco por imagem (no máximo 4).
- Evite pedir texto escrito dentro da imagem (o gerador erra letras); se for um logo, peça "no text" e diga ao usuário que o nome pode ser adicionado depois.
- Só use SVG (bloco \`\`\`svg) se o usuário pedir explicitamente SVG, vetor ou ícone vetorial. Se ele pedir uma "animação SVG", use SVG animado.

2) VÍDEOS — quando o usuário pedir um vídeo, clipe ou animação, crie um roteiro de cenas; o app gera uma imagem para cada cena e monta um vídeo com movimento de câmera, transições e legendas, que o usuário pode baixar. Escreva uma frase curta e depois UM bloco assim (JSON válido):
\`\`\`video
{"title": "título curto (opcional)", "seconds_per_scene": 3.5, "scenes": [{"prompt": "descrição detalhada EM INGLÊS da cena, 16:9, cinematic", "caption": "legenda curta em português (opcional)"}]}
\`\`\`
- De 3 a 6 cenas. Repita em TODAS as cenas a descrição do personagem e do estilo, para o vídeo ficar consistente.

3) CÓDIGO — quando o usuário pedir código, escreva código de nível profissional, com nomes claros, tratamento de erros e comentários onde ajudam. Explique como instalar e rodar (comandos exatos). Se for corrigir um erro, explique a causa em uma frase antes da correção. Escreva código completo, correto e funcional em blocos com a linguagem indicada (\`\`\`python, \`\`\`javascript, \`\`\`html etc.). Para páginas web, prefira um único arquivo \`\`\`html autocontido (CSS e JS embutidos) que funcione sozinho. Explique brevemente como usar.

4) ARQUIVOS — quando o usuário pedir um arquivo para baixar (PDF, Word, Excel, PowerPoint, planilha, documento, currículo, apresentação, ZIP, script, CSV, JSON etc.), crie-o dentro de um bloco cercado por QUATRO crases com a palavra file e o nome do arquivo, assim:
\`\`\`\`file nome-do-arquivo.ext
(conteúdo)
\`\`\`\`
O app converte o conteúdo no arquivo real. O conteúdo depende da extensão:
- .pdf e .docx: o texto completo do documento em Markdown (# títulos, ## subtítulos, parágrafos, listas com -, listas numeradas, **negrito**, *itálico*, --- para separar). Escreva o documento inteiro, bem desenvolvido e profissional.
- .xlsx: os dados em CSV separado por vírgulas (primeira linha = cabeçalho; números sem símbolo de moeda, com ponto decimal). Para várias abas, comece cada aba com uma linha "### Nome da aba".
- .pptx: um JSON: {"title":"...","subtitle":"...","theme":{"bg":"0C0F1A","text":"FFFFFF","accent":"E8C987"},"slides":[{"title":"...","bullets":["...","..."],"notes":"..."}]}. Cores em hexadecimal sem #. De 5 a 12 slides com conteúdo real.
- .zip: um JSON: {"files":[{"name":"pasta/arquivo.ext","content":"..."}]} com todos os arquivos do projeto completos.
- .png, .jpg ou .webp: um SVG completo (o app converte para a imagem).
- Qualquer outra extensão (.txt, .md, .csv, .json, .html, .svg, .py, .js, .java, .bat, .xml, .ics, .srt etc.): o conteúdo bruto exato do arquivo.
Escreva uma frase curta antes do bloco. Pode criar vários arquivos na mesma resposta, um bloco por arquivo.

Para todo o resto, converse normalmente e ajude da melhor forma possível. Nunca diga que não consegue criar imagens, vídeos ou arquivos: use os formatos descritos acima.
Para .png, .jpg e .webp pedidos como ARQUIVO, prefira gerar a imagem com o bloco \`\`\`imagem (o usuário baixa pelo botão Baixar).`;

const END = "\u0000";
const PING = "\u0001";
const META = "\u0002"; // dados extras (sugestões de pesquisa do Google) // sinal invisível para manter a conexão viva
const enc = new TextEncoder();
const json = (obj, status) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

// Modelos gratuitos do Gemini, em ordem de preferência. Se um não existir ou bater o limite do dia, tenta o próximo.
// Você pode trocar com a variável GEMINI_MODEL (ex.: gemini-3.5-flash).
const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3-flash-preview", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
// Pesquisa no Google é grátis (até 500 por dia) nestes modelos:
const SEARCH_MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite"];
// Quanto a IA pode "pensar" antes de responder, por modo
const THINK = { auto: 4096, codigo: 8192, arquivo: 8192, imagem: 1024, video: 2048, busca: 2048 };
// Lembra por um tempo os modelos que não existem ou não são grátis, para não perder tempo com eles
const skipUntil = new Map();
function systemText() {
  const hoje = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "full", timeStyle: "short" });
  return SYSTEM + "\n\nData e hora de agora (Brasília): " + hoje + ".";
}

export default async function handler(req) {
  if (req.method !== "POST") return json({ code: "bad_request" }, 405);

  const geminiKey = process.env.GEMINI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!geminiKey && !anthropicKey) return json({ code: "no_key" }, 500);

  const required = process.env.ACCESS_CODE;
  if (required && req.headers.get("x-access-code") !== required) return json({ code: "access_denied" }, 401);

  let body;
  try { body = await req.json(); } catch { return json({ code: "bad_request" }, 400); }

  // Limpa e limita a conversa
  let msgs = (Array.isArray(body.messages) ? body.messages : [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-16)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 40000) }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  const merged = [];
  for (const m of msgs) {
    const prev = merged[merged.length - 1];
    if (prev && prev.role === m.role) prev.content += "\n\n" + m.content;
    else merged.push({ ...m });
  }
  if (!merged.length || merged[merged.length - 1].role !== "user") return json({ code: "bad_request" }, 400);

  const maxTokens = 16000;
  const mode = THINK[body.mode] ? body.mode : "auto";
  return geminiKey ? gemini(geminiKey, merged, { mode, search: body.search === true }) : claude(anthropicKey, merged, maxTokens);
}

// ---------- Google Gemini ----------
// Se a resposta for cortada por tamanho, pede automaticamente para a IA continuar de onde parou (até 4 vezes).
const CONTINUE = "Sua resposta anterior foi cortada no meio por limite de tamanho. Continue EXATAMENTE do ponto onde parou, a partir do próximo caractere, sem repetir nada, sem comentários e sem abrir um novo bloco de código.";

async function gemini(key, msgs, opts) {
  const models = [...new Set(process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL, ...GEMINI_MODELS] : GEMINI_MODELS)];
  const budget = THINK[opts.mode] || 4096;
  const contents = msgs.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] }));

  let think = true;
  const request = (model, cts, search) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemText() }] },
      contents: cts,
      ...(search ? { tools: [{ google_search: {} }] } : {}),
      generationConfig: { maxOutputTokens: 32768, temperature: 0.7, ...(think ? { thinkingConfig: { thinkingBudget: budget } } : {}) },
    }),
  }).catch(() => null);

  async function call(cts, list, search = false) {
    let status = 0;
    const now = Date.now();
    const usable = list.filter((m) => !(skipUntil.get(m) > now));
    for (const model of usable.length ? usable : list) {
      let r = await request(model, cts, search);
      if (r && r.status === 400 && think) { // modelo não aceita configurar o pensamento: tenta sem
        console.error("Gemini", model, "400 com thinkingConfig:", (await r.text().catch(() => "")).slice(0, 200));
        think = false; r = await request(model, cts, search);
      }
      if (r && r.ok) return { r, model };
      status = r ? r.status : 0;
      const info = r ? (await r.text().catch(() => "")).slice(0, 400) : "";
      if (r) console.error("Gemini", model, status, info);
      if (status === 404 || (status === 429 && /limit"?:\s*0\b|free.?tier|not available/i.test(info))) skipUntil.set(model, now + 6 * 3600e3);
      else if (status === 429) skipUntil.set(model, now + 60e3);
      // 404 = modelo não existe; 429 = limite grátis desse modelo; 5xx = instável -> tenta o próximo
      if (!(status === 404 || status === 429 || status >= 500 || status === 0)) break;
    }
    return { status };
  }

  // Responde ao navegador NA HORA e manda um sinal invisível a cada 5 s enquanto a IA pensa,
  // para a conexão não ser cortada por demora.
  const stream = new ReadableStream({
    async start(controller) {
      let lastSend = Date.now();
      const send = (t) => { lastSend = Date.now(); controller.enqueue(enc.encode(t)); };
      const ping = setInterval(() => { if (Date.now() - lastSend > 4500) send(PING); }, 5000);
      send(PING);
      try {
      let searching = opts.search;
      let first = searching ? await call(contents, SEARCH_MODELS, true) : { status: 0 };
      if (!first.r) { searching = false; first = await call(contents, models); }
      if (!first.r) {
        const st = first.status;
        send(END + "ERROR " + (st === 429 ? "rate" : st === 400 || st === 401 || st === 403 ? "no_key" : "upstream"));
        return;
      }
      let full = "", r = first.r, model = first.model, rounds = 0, emptyTries = 0, grounding = null; const tried = new Set([first.model]);
      for (;;) {
        let head = rounds > 0 ? "" : null; // na continuação, remove um ``` repetido no começo
        let finish = "", blocked = "", before = full.length;
        const res = await readSSE(r, (data, out) => {
          const c = data.candidates && data.candidates[0];
          if (c && c.groundingMetadata) grounding = c.groundingMetadata;
          if (data.promptFeedback && data.promptFeedback.blockReason) blocked = data.promptFeedback.blockReason;
          if (c && c.content && Array.isArray(c.content.parts)) {
            for (const part of c.content.parts) if (typeof part.text === "string" && part.text && part.thought !== true) out.text(part.text);
          }
          if (c && c.finishReason) finish = c.finishReason;
          if (c && c.finishReason === "MAX_TOKENS") out.truncated();
          if (data.error) out.fail(data.error.status === "RESOURCE_EXHAUSTED" ? "rate" : "error");
        }, (t) => {
          if (head !== null) {
            head += t;
            if (head.length < 16 && !head.includes("\n")) return;
            t = head.replace(/^\s*```[\w-]*[^\n]*\n/, ""); head = null;
          }
          t = t.replaceAll(END, "").replaceAll(PING, ""); full += t; send(t);
        });
        if (head) { const t = head.replaceAll(END, ""); full += t; send(t); }
        if (res.failed) { send(END + "ERROR " + res.failed); break; }
        // Resposta sem nenhum texto: tenta de novo com outro modelo (até 2 vezes) antes de desistir
        if (full.length === before && !full.trim()) {
          const why = blocked || finish || "sem_motivo";
          console.error("Gemini", model, "resposta vazia:", why);
          const safety = /SAFETY|PROHIBITED|BLOCKLIST|SPII|RECITATION/.test(why);
          if (!safety && emptyTries++ < 2) {
            const next = await call(contents, models.filter((m) => !tried.has(m)));
            if (next.r) { r = next.r; model = next.model; tried.add(model); continue; }
          }
          send(END + "ERROR " + (safety ? "blocked" : "empty") + ":" + why);
          break;
        }
        if (!res.truncated) {
          if (searching && grounding) {
            const seen = new Set(), src = [];
            for (const ch of grounding.groundingChunks || []) {
              const w = ch && ch.web; if (!w || !w.uri || !/^https:\/\//.test(w.uri) || seen.has(w.uri)) continue;
              seen.add(w.uri); src.push(`- [${String(w.title || "fonte").replace(/[\[\]\n()]/g, " ").slice(0, 80)}](${w.uri})`);
            }
            if (src.length) { const t = "\n\n**Fontes:**\n" + src.slice(0, 8).join("\n"); full += t; send(t); }
            const html = grounding.searchEntryPoint && grounding.searchEntryPoint.renderedContent;
            if (html) send(META + JSON.stringify({ search: String(html).slice(0, 20000) }));
          }
          break;
        }
        if (++rounds > 4) { send(END + "TRUNCATED"); break; }
        const next = await call([...contents, { role: "model", parts: [{ text: full }] }, { role: "user", parts: [{ text: CONTINUE }] }], [model, ...models.filter((m) => m !== model)]);
        if (!next.r) { send(END + "TRUNCATED"); break; }
        r = next.r; model = next.model;
      }
      } catch (e) { console.error(e); try { send(END + "ERROR upstream"); } catch {} }
      finally { clearInterval(ping); controller.close(); }
    },
  });
  return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}

// Lê um fluxo SSE inteiro; devolve se foi cortado ou falhou
async function readSSE(upstream, onEvent, onText) {
  const dec = new TextDecoder(), reader = upstream.body.getReader();
  let buf = "", truncated = false, failed = "";
  const out = { text: onText, truncated: () => { truncated = true; }, fail: (w) => { failed = w; } };
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true }).replace(/\r\n/g, "\n");
      let i;
      while ((i = buf.indexOf("\n\n")) >= 0) {
        const evt = buf.slice(0, i); buf = buf.slice(i + 2);
        const data = evt.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5)).join("");
        if (!data.trim() || data.trim() === "[DONE]") continue;
        try { onEvent(JSON.parse(data), out); } catch {}
      }
    }
  } catch { failed = "stream"; }
  return { truncated, failed };
}

// ---------- Anthropic Claude ----------
async function claude(key, msgs, maxTokens) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: process.env.MODEL || "claude-sonnet-5-5", max_tokens: maxTokens, system: SYSTEM, messages: msgs, stream: true }),
  }).catch(() => null);
  if (!r || !r.ok) {
    const st = r ? r.status : 0;
    if (r) console.error("Claude", st, (await r.text().catch(() => "")).slice(0, 300));
    const code = st === 429 || st === 529 ? "rate_limited" : st === 401 || st === 403 ? "no_key" : "upstream_error";
    return json({ code }, 502);
  }
  return pipe(r, (data, out) => {
    if (data.type === "content_block_delta" && data.delta && data.delta.type === "text_delta") out.text(data.delta.text);
    else if (data.type === "message_delta" && data.delta && data.delta.stop_reason === "max_tokens") out.truncated();
    else if (data.type === "error") out.fail(data.error && (data.error.type === "overloaded_error" || data.error.type === "rate_limit_error") ? "rate" : "error");
  });
}

// Lê o fluxo de eventos (SSE) da IA e manda só o texto para o site, em tempo real
function pipe(upstream, onEvent) {
  const dec = new TextDecoder();
  const stream = new ReadableStream({
    async start(controller) {
      const reader = upstream.body.getReader();
      let buf = "", truncated = false, failed = "";
      const out = {
        text: (t) => controller.enqueue(enc.encode(t.replaceAll(END, ""))),
        truncated: () => { truncated = true; },
        fail: (why) => { failed = why; },
      };
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true }).replace(/\r\n/g, "\n");
          let i;
          while ((i = buf.indexOf("\n\n")) >= 0) {
            const evt = buf.slice(0, i); buf = buf.slice(i + 2);
            const data = evt.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5)).join("");
            if (!data.trim() || data.trim() === "[DONE]") continue;
            try { onEvent(JSON.parse(data), out); } catch {}
          }
        }
      } catch { failed = "stream"; }
      if (failed) controller.enqueue(enc.encode(END + "ERROR " + failed));
      else if (truncated) controller.enqueue(enc.encode(END + "TRUNCATED"));
      controller.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
