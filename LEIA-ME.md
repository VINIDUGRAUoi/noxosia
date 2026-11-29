# noxosIA: como colocar no ar

A noxosIA é um site que funciona como app. Ela conversa, cria imagens, gera vídeos animados, escreve código e cria arquivos (PDF, Word, Excel, PowerPoint, ZIP e outros).

Você vai precisar de 3 contas, e todas podem ser criadas com o mesmo e-mail:

| Conta | Para quê | Custo |
|---|---|---|
| **Google AI Studio** (aistudio.google.com) | A "chave" que faz a IA responder | **Grátis** (com limite diário) |
| **GitHub** (github.com) | Guardar os arquivos do site | Grátis |
| **Vercel** (vercel.com) | Deixar o site no ar | Grátis |

---

## Passo 1: Pegue a chave GRÁTIS da IA (Google Gemini)

1. Entre em **aistudio.google.com** com sua conta do Google (a mesma do Gmail).
2. Aceite os termos, se aparecerem.
3. Clique em **Get API key** (ou "Obter chave de API"), no menu da esquerda ou no canto da tela.
4. Clique em **Create API key** (ou "Criar chave de API"). Se ele pedir um projeto, deixe o que ele sugerir.
5. Vai aparecer um código grande que começa com **AIza...**. Clique para **copiar**.
   Guarde em segredo e não mostre para ninguém.

Não precisa de cartão de crédito. A cota grátis tem um limite de mensagens por minuto e por dia. Quando o limite acaba, a noxosIA tenta outro modelo grátis sozinha. Se todos acabarem, ela avisa e o limite volta no dia seguinte.

> No plano grátis, o Google pode usar as conversas para melhorar os produtos dele. Por isso, não coloque senhas nem dados pessoais nas conversas.

## Passo 1B: Imagens realistas grátis com a Cloudflare (recomendado)

Sem este passo, as imagens e os vídeos ainda funcionam pelo **Pollinations** (grátis, sem cadastro), mas ficam mais lentos: cerca de 1 imagem a cada 45 segundos, com marca d'água e menos fidelidade ao pedido. Com a Cloudflare, cada imagem fica pronta em poucos segundos, com cerca de **95 imagens grátis por dia** (FLUX.2), sem marca d'água.

1. Entre em **dash.cloudflare.com** e crie uma conta grátis (não precisa de cartão).
2. **Pegue o Account ID:** no menu, clique em **Workers AI** (ou em **AI**, depois **Workers AI**). Clique em **Use REST API** e copie o **Account ID** que aparece. Ele também fica na página inicial da conta, no lado direito.
3. **Crie a chave:** na mesma tela, clique em **Create a Workers AI API Token** (ou vá em **My Profile**, depois **API Tokens**, depois **Create Token** e escolha o modelo **Workers AI**). Confirme e **copie o token**. Ele só aparece uma vez.
4. Na Vercel, vá em **Settings**, depois **Environment Variables**, e adicione:
   - `CLOUDFLARE_ACCOUNT_ID` com o Account ID
   - `CLOUDFLARE_API_TOKEN` com o token
5. Vá em **Deployments**, clique nos **⋯** do primeiro e depois em **Redeploy**.

## Passo 2: Coloque os arquivos no GitHub

1. Entre em **github.com** e crie sua conta.
2. Clique em **+** e depois em **New repository**. Dê o nome `noxosia`, deixe **Public** ou **Private** e clique em **Create repository**.
3. Clique em **uploading an existing file**.
4. Descompacte o ZIP no seu computador e **arraste todos os arquivos e a pasta `api`** para a página.
5. Clique em **Commit changes**.

> Confira se a pasta `api` com o arquivo `chat.js` dentro foi enviada. Sem ela, a IA não responde.

## Passo 3: Publique na Vercel

1. Entre em **vercel.com** e clique em **Sign up** com a sua conta do GitHub.
2. Clique em **Add New…** e depois em **Project**, então escolha o repositório `noxosia` e clique em **Import**.
3. Em **Project Name**, deixe `noxosia`.
4. Abra **Environment Variables** e adicione:
   - Name: `GEMINI_API_KEY`, Value: a chave **AIza...** que você copiou no Passo 1
5. Clique em **Deploy** e espere cerca de 1 minuto.

Pronto! O site fica em **https://noxosia.vercel.app**. Se esse nome já estiver em uso, a Vercel mostra outro endereço; veja o Passo 5.

## Passo 4: Instale como app no celular (opcional)

- **Android (Chrome):** abra o site, toque nos **⋮** e depois em **Instalar app** ou **Adicionar à tela inicial**.
- **iPhone (Safari):** abra o site, toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.

## Passo 5: Se o endereço for diferente de noxosia.vercel.app

Troque `https://noxosia.vercel.app` pelo seu endereço nestes 3 arquivos (no GitHub, abra o arquivo e clique no lápis ✏️ para editar):

- `index.html` (aparece algumas vezes, no começo do arquivo)
- `robots.txt`
- `sitemap.xml`

A Vercel atualiza o site sozinha depois de cada alteração.

## Passo 6: Faça aparecer no Google

1. Entre em **search.google.com/search-console**.
2. Clique em **Adicionar propriedade**, escolha **Prefixo do URL** e cole o endereço do seu site.
3. Para confirmar que o site é seu, escolha a opção **Tag HTML**, copie a linha `<meta name="google-site-verification" ...>` e cole no `index.html`, logo abaixo da linha `<meta name="robots" ...>`. Salve e clique em **Verificar**.
4. No menu, vá em **Sitemaps**, digite `sitemap.xml` e clique em **Enviar**.
5. Vá em **Inspeção de URL**, cole o endereço do site e clique em **Solicitar indexação**.

Normalmente leva **de alguns dias a algumas semanas** para aparecer quando alguém pesquisar "noxosIA" ou "noxos ia".

**Dica:** um domínio próprio (ex.: `noxosia.com.br`, comprado no registro.br) ajuda muito. Para usar, vá na Vercel em **Settings**, depois em **Domains**, e siga as instruções. Depois troque o endereço nos 3 arquivos do Passo 5.

---

## Protegendo o seu dinheiro

Com a chave grátis do Gemini você **não paga nada**: quando a cota do dia acaba, a IA só para de responder até o dia seguinte. Mas, se o site ficar público, outras pessoas também gastam a sua cota diária.

- **Nunca ative o faturamento (billing)** no Google AI Studio se não quiser ter custos.
- **Quer liberar só para quem você escolher?** Na Vercel, vá em **Settings**, depois em **Environment Variables**, e adicione:
  - Name: `ACCESS_CODE`, Value: uma senha que você inventar
  Depois vá em **Deployments**, clique nos **⋯** do último e depois em **Redeploy**. Agora o site pede essa senha antes de responder.

## Configurações extras (opcional)

| Variável | O que faz |
|---|---|
| `GEMINI_API_KEY` | Chave grátis do Google Gemini (recomendada). |
| `ANTHROPIC_API_KEY` | Chave do Claude (paga, opcional). Usada só se não houver `GEMINI_API_KEY`. |
| `GEMINI_MODEL` | Escolhe o modelo do Gemini (padrão: `gemini-3.5-flash`). |
| `CLOUDFLARE_ACCOUNT_ID` | Conta da Cloudflare, para gerar imagens com o FLUX (grátis). |
| `CLOUDFLARE_API_TOKEN` | Token da Cloudflare com permissão de Workers AI. |
| `ACCESS_CODE` | Senha para usar o site. |
| `MODEL` | Modelo do Claude, se usar a chave paga (padrão: `claude-sonnet-5-5`). |

## Problemas comuns

- **"O servidor ainda não tem a chave da IA configurada"**: falta a variável `GEMINI_API_KEY` ou ela está errada. Corrija na Vercel e faça **Redeploy** (em **Deployments**, clique nos **⋯** e depois em **Redeploy**).
- **"Muitas mensagens… ou limite de uso atingido"**: a cota grátis do dia acabou. Espere algumas horas ou até o dia seguinte.
- **A IA não responde nada**: confira se a pasta `api` foi enviada ao GitHub.

## O que tem nesta pasta

- `index.html`: o site inteiro (tela, chat, criação de arquivos)
- `api/chat.js`: o servidor que conversa com a IA e guarda sua chave em segredo
- `api/image.js`: o servidor que gera as imagens (FLUX na Cloudflare ou Pollinations)
- `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`: fazem o site virar app no celular
- `favicon.svg`: ícone da aba do navegador
- `og-image.png`: imagem que aparece quando alguém compartilha o link
- `robots.txt`, `sitemap.xml`: ajudam o Google a encontrar o site
