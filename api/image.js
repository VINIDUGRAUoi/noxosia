// noxosIA — gerador de imagens (Vercel Edge Function)
//
// Usa o FLUX da Cloudflare Workers AI (grátis: ~170 imagens por dia) quando estas variáveis existem na Vercel:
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
  const sizes = { "1:1": [1024, 1024], "16:9": [1280, 720], "9:16": [720, 1280], "4:3": [1152, 864], "3:4": [864, 1152] };
  const [width, height] = sizes[body.aspect] || sizes["1:1"];

  const account = process.env.CLOUDFLARE_ACCOUNT_ID, token = process.env.CLOUDFLARE_API_TOKEN;
  if (account && token) {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/ai/run/@cf/black-forest-labs/flux-1-schnell`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ prompt, steps: 6, seed }),
    }).catch(() => null);
    if (r && r.ok) {
      const data = await r.json().catch(() => null);
      const b64 = data && ((data.result && data.result.image) || data.image);
      if (b64) {
        const bin = atob(b64), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Response(bytes, { headers: { "content-type": "image/jpeg", "cache-control": "no-store", "x-noxosia-engine": "flux-cloudflare" } });
      }
    }
    if (r) console.error("Cloudflare", r.status, (await r.text().catch(() => "")).slice(0, 300));
  }

  // Plano B: o navegador carrega a imagem direto do Pollinations (sem limite de tempo do servidor)
  return json({ url: pollinationsUrl(prompt, width, height, seed), engine: "pollinations" });
}
