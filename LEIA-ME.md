# noxosIA: como colocar no ar

A noxosIA é um site que funciona como app. Ela conversa, cria imagens, gera vídeos animados, escreve código e cria arquivos (PDF, Word, Excel, PowerPoint, ZIP e outros).

Você vai precisar de 3 contas, e todas podem ser criadas com o mesmo e-mail:

| Conta | Para quê | Custo |
|---|---|---|
| **Anthropic Console** (console.anthropic.com) | A "chave" que faz a IA responder | Paga por uso (você coloca créditos) |
| **GitHub** (github.com) | Guardar os arquivos do site | Grátis |
| **Vercel** (vercel.com) | Deixar o site no ar | Grátis |

---

## Passo 1: Pegue a chave da IA

1. Entre em **console.anthropic.com** e crie sua conta.
2. Vá em **Billing** e adicione créditos. Comece com pouco, por exemplo US$ 5.
3. **Importante:** em **Limits**, defina um **limite de gasto mensal**. Assim você nunca paga mais do que quer.
4. Vá em **API Keys**, clique em **Create Key** e copie a chave (começa com `sk-ant-...`).
   Guarde em segredo e não mostre para ninguém.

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
   - Name: `ANTHROPIC_API_KEY`, Value: a chave que você copiou no Passo 1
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

Cada mensagem gasta um pouco dos seus créditos da Anthropic. Se o site ficar público, qualquer pessoa pode usar.

- **Sempre defina o limite de gasto** no Anthropic Console (Passo 1).
- **Quer liberar só para quem você escolher?** Na Vercel, vá em **Settings**, depois em **Environment Variables**, e adicione:
  - Name: `ACCESS_CODE`, Value: uma senha que você inventar
  Depois vá em **Deployments**, clique nos **⋯** do último e depois em **Redeploy**. Agora o site pede essa senha antes de responder.

## Configurações extras (opcional)

| Variável | O que faz |
|---|---|
| `ANTHROPIC_API_KEY` | **Obrigatória.** Sua chave da IA. |
| `ACCESS_CODE` | Senha para usar o site. |
| `MODEL` | Muda o modelo de IA (padrão: `claude-sonnet-5-5`). Use `claude-haiku-5-5` para gastar menos. |

## Problemas comuns

- **"O servidor ainda não tem a chave da IA configurada"**: falta a variável `ANTHROPIC_API_KEY` ou ela está errada. Corrija na Vercel e faça **Redeploy**.
- **"Muitas mensagens… ou limite de uso atingido"**: acabaram os créditos ou você atingiu o limite. Veja o Billing no Anthropic Console.
- **A IA não responde nada**: confira se a pasta `api` foi enviada ao GitHub.

## O que tem nesta pasta

- `index.html`: o site inteiro (tela, chat, criação de arquivos)
- `api/chat.js`: o servidor que conversa com a IA e guarda sua chave em segredo
- `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png`: fazem o site virar app no celular
- `favicon.svg`: ícone da aba do navegador
- `og-image.png`: imagem que aparece quando alguém compartilha o link
- `robots.txt`, `sitemap.xml`: ajudam o Google a encontrar o site
