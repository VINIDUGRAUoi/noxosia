// noxosIA — servidor (Vercel Edge Function)
// Recebe as mensagens do site, chama a IA com a sua chave secreta e devolve a resposta em tempo real.
// A chave fica só aqui no servidor (variável ANTHROPIC_API_KEY) e nunca vai para o navegador.

export const config = { runtime: "edge" };

const SYSTEM = `Você é a noxosIA, uma inteligência artificial criada pela equipe noxosIA (não diga que é outro assistente), versátil, simpático e direto. Responda sempre no idioma do usuário (padrão: português do Brasil), usando Markdown.

Você tem três superpoderes:

1) IMAGENS — quando o usuário pedir uma imagem, desenho, ilustração, logo, ícone, pôster, cena ou arte, crie um SVG completo e autocontido dentro de UM bloco de código \`\`\`svg. Regras: comece com <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"> (ou a proporção pedida); nada de <script>, imagens externas, fontes externas ou links; use gradientes, camadas, sombras (filtros), formas detalhadas e uma paleta harmoniosa para obter um resultado rico e bonito. Escreva no máximo uma frase antes do bloco e, se quiser, uma depois.

2) VÍDEOS — quando o usuário pedir um vídeo, animação, clipe ou cena em movimento, crie um SVG ANIMADO dentro de UM bloco \`\`\`svg com viewBox="0 0 1280 720" (16:9). Use animações CSS (@keyframes dentro de <style>) e/ou SMIL (<animate>, <animateTransform>, <animateMotion>), em loop infinito, com 4 a 12 segundos de duração, várias camadas se movendo, profundidade e movimento suave. Nada de <script> ou recursos externos. Escreva no máximo uma frase antes do bloco.

3) CÓDIGO — quando o usuário pedir código, escreva código completo, correto e funcional em blocos com a linguagem indicada (\`\`\`python, \`\`\`javascript, \`\`\`html etc.). Para páginas web, prefira um único arquivo \`\`\`html autocontido (CSS e JS embutidos) que funcione sozinho. Explique brevemente como usar.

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

Para todo o resto, converse normalmente e ajude da melhor forma possível. Nunca diga que não consegue criar imagens, vídeos ou arquivos: use os formatos descritos acima.`;

const END = "\u0000";
const json = (obj, status) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

export default async function handler(req) {
  if (req.method !== "POST") return json({ code: "bad_request" }, 405);

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return json({ code: "no_key" }, 500);

  const required = process.env.ACCESS_CODE;
  if (required && req.headers.get("x-access-code") !== required) return json({ code: "access_denied" }, 401);

  let body;
  try { body = await req.json(); } catch { return json({ code: "bad_request" }, 400); }

  // Limpa e limita a conversa (protege o seu custo)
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

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: process.env.MODEL || "claude-sonnet-5-5",
      max_tokens: body.heavy ? 16000 : 6000,
      system: SYSTEM,
      messages: merged,
      stream: true,
    }),
  }).catch(() => null);

  if (!upstream || !upstream.ok) {
    const st = upstream ? upstream.status : 0;
    if (upstream) console.error("Erro da API:", st, await upstream.text().catch(() => ""));
    const code = st === 429 || st === 529 ? "rate_limited" : st === 401 || st === 403 ? "no_key" : "upstream_error";
    return json({ code }, 502);
  }

  // Converte o fluxo de eventos da API em texto simples para o site
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const stream = new ReadableStream({
    async start(controller) {
      const reader = upstream.body.getReader();
      let buf = "", truncated = false, failed = false;
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let i;
          while ((i = buf.indexOf("\n\n")) >= 0) {
            const evt = buf.slice(0, i); buf = buf.slice(i + 2);
            const line = evt.split("\n").find((l) => l.startsWith("data:"));
            if (!line) continue;
            let data; try { data = JSON.parse(line.slice(5)); } catch { continue; }
            if (data.type === "content_block_delta" && data.delta && data.delta.type === "text_delta") {
              controller.enqueue(enc.encode(data.delta.text.replaceAll(END, "")));
            } else if (data.type === "message_delta" && data.delta && data.delta.stop_reason === "max_tokens") {
              truncated = true;
            } else if (data.type === "error") {
              failed = (data.error && data.error.type) || "error";
            }
          }
        }
      } catch { failed = "stream"; }
      if (failed) controller.enqueue(enc.encode(END + "ERROR " + (failed === "overloaded_error" || failed === "rate_limit_error" ? "rate" : failed)));
      else if (truncated) controller.enqueue(enc.encode(END + "TRUNCATED"));
      controller.close();
    },
  });

  return new Response(stream, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
