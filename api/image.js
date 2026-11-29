// noxosIA — gerador de imagens (Vercel Edge Function)
//
// Usa o FLUX.2 da Cloudflare Workers AI (grátis: ~95 imagens por dia) quando estas variáveis existem na Vercel:
//   CLOUDFLARE_ACCOUNT_ID  e  CLOUDFLARE_API_TOKEN
// Sem elas (ou se a cota do dia acabar), o site usa o Pollinations, que é grátis e não pede cadastro, mas é mais lento.

export const config = { runtime: "edge" };

const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });

function pollinationsUrl(prompt, width, height, seed) {
  const q = new URLSearchParams({ width: String(width), height: String(height), seed: String(seed), model: "flux", nologo: "true", referrer: "noxosia" });
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?${q}`;
}

export default async function handler(req) {
  if (req.method !== "POST") return json({ code: "bad_request" }, 405);

  const required = process.env.ACCESS_CODE;
  if (required && req.headers.get("x-access-code") !== required) return json({ code: "access_denied" }, 401);

  let body;
  try { body = await req.json(); } catch { return json({ code: "bad_request" }, 400); }
  const prompt = String(body.prompt || "").trim().slice(0, 1800);
  if (!prompt) return json({ code: "bad_request" }, 400);
  const seed = Math.abs(parseInt(body.seed, 10)) % 2147483647 || Math.floor(Math.random() * 1e9);
  // Tamanhos que cabem em 4 "blocos" de 512 px (mais imagens por dia na cota grátis)
  const sizes = { "1:1": [1024, 1024], "16:9": [1024, 576], "9:16": [576, 1024], "4:3": [1024, 768], "3:4": [768, 1024] };
  const [width, height] = sizes[body.aspect] || sizes["1:1"];

  const account = process.env.CLOUDFLARE_ACCOUNT_ID, token = process.env.CLOUDFLARE_API_TOKEN;
  if (account && token) {
    const base = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/ai/run/`;
    const auth = { authorization: `Bearer ${token}` };
    // 1) FLUX.2 [klein] — mais fiel ao pedido, aceita formato retangular
    const form = new FormData();
    form.append("prompt", prompt); form.append("width", String(width)); form.append("height", String(height)); form.append("seed", String(seed));
    const img = await toImage(await fetch(base + "@cf/black-forest-labs/flux-2-klein-4b", { method: "POST", headers: auth, body: form }).catch(() => null), "flux-2-klein");
    if (img) return img;
    // 2) FLUX.1 [schnell] — reserva (só quadrada)
    const img2 = await toImage(await fetch(base + "@cf/black-forest-labs/flux-1-schnell", {
      method: "POST", headers: { ...auth, "content-type": "application/json" }, body: JSON.stringify({ prompt, steps: 6, seed }),
    }).catch(() => null), "flux-1-schnell");
    if (img2) return img2;
  }

  // Plano B: o navegador carrega a imagem direto do Pollinations (sem limite de tempo do servidor)
  return json({ url: pollinationsUrl(prompt, width, height, seed), engine: "pollinations" });
}

async function toImage(r, engine) {
  if (!r) return null;
  if (!r.ok) { console.error("Cloudflare", engine, r.status, (await r.text().catch(() => "")).slice(0, 300)); return null; }
  const ct = r.headers.get("content-type") || "";
  if (ct.startsWith("image/")) return new Response(await r.arrayBuffer(), { headers: { "content-type": ct, "cache-control": "no-store", "x-noxosia-engine": engine } });
  const data = await r.json().catch(() => null);
  const b64 = data && ((data.result && data.result.image) || data.image);
  if (!b64) { console.error("Cloudflare", engine, "sem imagem na resposta"); return null; }
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const type = bin.startsWith("\x89PNG") ? "image/png" : "image/jpeg";
  return new Response(bytes, { headers: { "content-type": type, "cache-control": "no-store", "x-noxosia-engine": engine } });
}
