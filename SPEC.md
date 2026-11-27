# Spec: Bloco do Fusca, V1

> Revisão de 25/11/2026: depois da sessão de interrogatório do modelo de domínio, entraram o `GLOSSARY.md`, a arte pessoal no conteúdo (`docs/decisoes/0001-arte-pessoal-no-conteudo.md`), `ordem` única, o próximo projeto em ciclo e o bloqueio de texto a confirmar no build indexável.

## Objetivo

Um portfólio novo para um amigo designer, apelidado de Fusca, feito de presente e em segredo, para substituir o template de portfólio que ele usa hoje. O código é público e serve também como case de engenharia para quem construiu o site.

O conceito é o Bloco do Fusca: carnaval de Fortaleza e Olinda e música brasileira como personalidade. A personalidade fica na moldura (abertura, menu, transições, rodapé, sobre). Os projetos aparecem limpos, com as imagens em destaque. O visual é uma "fantasia" trocável: mudar de fantasia não mexe no conteúdo.

Quem usa:
- **Cliente ou recrutador de agência**, quase sempre no celular, abrindo um link vindo do WhatsApp ou do Instagram. Quer ver o trabalho rápido e saber como falar com o designer.
- **O designer**, que recebe o site como presente e precisa se reconhecer nele.
- **O mantenedor**, que adiciona e edita projetos mexendo em arquivos de texto.
- **Recrutador de tecnologia**, que chega pelo GitHub do mantenedor e quer entender o que foi feito, como e por quê.

Histórias:
1. Como visitante, abro o link e vejo o estandarte do Bloco do Fusca entrando. Com um scroll já estou no grid de projetos, sem esperar a animação acabar.
2. Como visitante, em qualquer página vejo o menu flutuante com Projetos, Sobre e o e-mail do designer.
3. Como visitante, no grid leio marca e produto de cada projeto e abro o que me interessa.
4. Como visitante, na página do projeto leio o desafio e a solução em poucas frases e vejo as imagens grandes.
5. Como visitante, no Sobre vejo o boneco gigante do designer, uma foto real e duas ou três frases.
6. Como mantenedor, adiciono um projeto criando uma pasta com um arquivo Markdown e as imagens. Se faltar campo obrigatório, o build falha dizendo qual.
7. Como mantenedor, troco a fantasia alterando um único arquivo.
8. Como recrutador de tecnologia, abro o repositório público, leio o README, vejo os testes passando na integração contínua, clono e rodo o site com conteúdo de demonstração sem precisar de nenhuma credencial.

## Dois repositórios

O código é público e o conteúdo real é privado. Nada que identifique o designer ou o mantenedor além do que eles escolherem mostrar entra no repositório público.

| | Repositório público (código) | Repositório privado (conteúdo) |
|---|---|---|
| Tem | Código, testes, CI, conteúdo de demonstração, docs anonimizados, README | Projetos reais, imagens, dados do designer, docs originais, lista de termos proibidos, workflow de deploy |
| Localmente | Raiz do projeto | Clonado em `conteudo/`, que é ignorado pelo git público |
| CI | Roda build e testes com o conteúdo de demonstração | Baixa o código público, faz o build com o conteúdo real, roda testes e publica no Cloudflare |
| Logs e artefatos | Públicos, por isso só tocam conteúdo de demonstração | Privados |

O deploy roda no repositório privado de propósito: os logs e artefatos de Actions de um repositório público são públicos, e um build com conteúdo real ali vazaria nomes, caminhos e capturas de tela.

Nomes no GitHub:
- Código: `portfolio-fantasia`. O nome brinca com a fantasia de carnaval e com o nome fantasia de empresa, o nome comercial que esconde o do documento.
- Conteúdo: `portfolio-fantasia-conteudo`, sempre privado.

Visibilidade: o repositório do código nasce **privado** e vira público no dia da entrega do presente. Até lá, a surpresa não depende de nome nem de anonimização perfeita; a partir daí, o histórico já chega limpo, com testes e documentação.

Gatilhos de deploy, todos no repositório privado:
- push na `main` do repositório de conteúdo
- disparo manual (botão "Run workflow" ou `gh workflow run deploy -R <dono>/portfolio-fantasia-conteudo`), usado quando o código muda

O repositório do código não guarda nenhum segredo e não dispara nada em outro repositório.

Credencial: enquanto o código for privado, o workflow de deploy baixa o código com um token fino do GitHub (fine-grained personal access token), só de leitura de conteúdo, só no repositório `portfolio-fantasia`, com data de validade, guardado como segredo `CODIGO_TOKEN` no repositório de conteúdo. Quando o código virar público, o token é apagado e o checkout passa a ser anônimo. Os segredos do Cloudflare (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`) também ficam só no repositório de conteúdo, com o token do Cloudflare limitado a editar Pages.

## Stack

- Astro, versão estável atual no momento do `npm create astro@latest` (fixada no `package.json` depois de instalada)
- TypeScript em modo estrito
- Node 22 e npm
- `astro:assets` para imagens (AVIF e WebP, tamanhos por tela)
- Content collections do Astro com schema Zod, lendo do diretório indicado por `CONTEUDO_DIR`
- Animação do estandarte em SVG com CSS e Web Animations API, sem biblioteca
- Testes: Playwright (ponta a ponta) e Lighthouse CI (`@lhci/cli`)
- GitHub Actions nos dois repositórios
- Cloudflare Pages com upload direto via `wrangler pages deploy`, endereço provisório `*.pages.dev`

## Comandos

```
Instalar:        npm install
Desenvolvimento: npm run dev            # astro dev, usa CONTEUDO_DIR (padrão: conteudo-demo)
Checagem tipos:  npm run check          # astro check
Build:           npm run build          # astro build, saída em dist/
Prévia do build: npm run preview        # astro preview
Testes e2e:      npm run test:e2e       # playwright test
Lighthouse:      npm run test:lh        # lhci autorun, sobre o dist/
Privacidade:     npm run privacidade    # varre arquivos rastreados atrás de dado pessoal
Tudo:            npm run verify         # privacidade, check, build, test:e2e, test:lh

Com conteúdo real (local):  CONTEUDO_DIR=conteudo npm run dev
Deploy (só no CI privado):  npx wrangler pages deploy dist --project-name <projeto>
```

`CONTEUDO_DIR` vem de `.env` local (ignorado pelo git) ou da variável de ambiente do CI.

## Estrutura do projeto

Repositório público:

```
src/
  content.config.ts       Coleções projetos e site, lidas de CONTEUDO_DIR
  fantasias/
    bloco/                A fantasia de carnaval
      Abertura.astro      Abertura com o estandarte animado
      Menu.astro          Menu flutuante
      Rodape.astro
      Sobre.astro         Boneco gigante, foto e texto
      tokens.css          Cores, tipos, espaçamentos
      artes.ts            Artes pessoais que a fantasia exige do conteúdo (arquivo e alt)
      fontes/             Só fontes com licença livre para web
    ativa.ts              Exporta a fantasia em uso. Único ponto de troca
  components/             Peças neutras, sem cara de fantasia
    GridProjetos.astro
    CardProjeto.astro
    GaleriaProjeto.astro
  layouts/
    Base.astro            HTML, metadados, Open Graph, noindex, monta a fantasia ativa
  pages/
    index.astro           Abertura e grid
    projetos/[slug].astro Página de projeto
    sobre.astro
    404.astro
conteudo-demo/            Conteúdo fictício, mesma forma do real
  site.json               Nome, e-mail, redes, frases do sobre (fictícios)
  sobre/                  Foto de exemplo
  fantasias/
    bloco/
      boneco.png          Arte pessoal fictícia da fantasia Bloco
  projetos/
    marca-exemplo/
      index.md
      capa.jpg, 01.jpg    Imagens geradas, sem direitos de terceiros
scripts/
  checar-privacidade.mjs  Varredura de dado pessoal, sem dependências
.githooks/
  pre-commit              Roda a varredura antes de cada commit
.github/workflows/
  ci.yml                  Build e testes com conteúdo de demonstração
tests/e2e/                Testes Playwright
docs/
  ideia.md                Ideia refinada, anonimizada
  pesquisa-portfolios.md  Pesquisa de portfólios, anonimizada
  decisoes/               Registros de decisão (ADRs)
lighthouserc.cjs
.gitignore
README.md                 Case para recrutador
GLOSSARY.md               Linguagem do domínio
SPEC.md
```

Repositório privado, clonado em `conteudo/`:

```
site.json, sobre/, projetos/, fantasias/   Mesma forma de conteudo-demo, com dados reais
privacidade.txt                Termos que nunca podem aparecer no repositório público
docs/                          Ideia, pesquisa e notas originais, sem anonimizar
.github/workflows/deploy.yml   Build com conteúdo real, testes e publicação
```

Regras:
- Nada em `src/` importa de `conteudo/` ou `conteudo-demo/` direto. Só as coleções do Astro leem conteúdo.
- Nada em `src/components/` importa de `src/fantasias/`. As fantasias recebem o conteúdo, nunca o contrário.
- Nada em `src/fantasias/` retrata o designer. Toda arte pessoal vem do conteúdo, em `fantasias/<fantasia>/`, e a fantasia só declara quais precisa.
- O estandarte não tem nome desenhado na arte. O nome do designer entra como texto, vindo do `site.json`.

## Privacidade

- `.gitignore` do público inclui pelo menos: `conteudo/`, `.env*`, `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`, `.lighthouseci/`, `.wrangler/`.
- E-mail dos commits no repositório público é o endereço `noreply` do GitHub, configurado no repositório antes do primeiro commit.
- `scripts/checar-privacidade.mjs` varre os arquivos rastreados pelo git e falha se achar:
  - qualquer termo de `conteudo/privacidade.txt`, quando o arquivo existir (local)
  - qualquer endereço de e-mail que não seja o `noreply` do GitHub nem os fictícios do `conteudo-demo`
- O hook `pre-commit` roda a varredura em toda máquina que tiver `git config core.hooksPath .githooks`.
- O CI público roda a varredura genérica (sem a lista privada).
- O repositório público nasce limpo: os documentos atuais, que têm dados pessoais, vão para o privado antes do primeiro commit público, e só versões anonimizadas entram no público.
- Logs do CI público nunca imprimem conteúdo real, porque ele nunca está lá.

## Estilo de código

Nomes do domínio em português, iguais aos do conteúdo (projeto, marca, desafio, solução). Componentes em PascalCase, slugs e pastas em kebab-case. CSS com variáveis da fantasia, sem cor ou fonte solta em componente neutro.

```ts
// src/content.config.ts
import { defineCollection, z } from "astro:content";
import { glob, file } from "astro/loaders";
import { loadEnv } from "vite";

// process.env não enxerga o .env aqui; loadEnv lê os dois.
const { CONTEUDO_DIR } = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");
const base = CONTEUDO_DIR || "conteudo-demo";
const frase = z.string().min(20).max(280);

const projetos = defineCollection({
  loader: glob({ pattern: "*/index.md", base: `./${base}/projetos` }),
  schema: ({ image }) =>
    z.object({
      marca: z.string(),
      produto: z.string(),
      ordem: z.number().int().positive(),
      ano: z.number().int().optional(),
      capa: image(),
      capaAlt: z.string().min(5),
      desafio: frase,
      solucao: frase,
      imagens: z.array(z.object({ src: image(), alt: z.string().min(5) })).min(1),
      credito: z.string().optional(), // agência ou colaboradores
      textoConfirmado: z.boolean().default(false),
    }),
});

const site = defineCollection({
  loader: file(`./${base}/site.json`),
  schema: z.object({
    nome: z.string(),
    apelido: z.string(),
    email: z.string().email(),
    redes: z.array(z.object({ rede: z.string(), url: z.string().url() })),
    sobre: z.array(z.string()).min(1).max(3),
  }),
});

export const collections = { projetos, site };
```

Exemplo de projeto em `conteudo-demo`:

```md
---
marca: Cajuína Serena
produto: Identidade e rótulo
ordem: 1
capa: ./capa.jpg
capaAlt: Garrafa de cajuína com rótulo amarelo sobre fundo azul
desafio: Uma cajuína artesanal que precisava sair da feira e chegar à prateleira do supermercado.
solucao: Rótulo de cor chapada e tipografia de cartaz, legível a três metros da gôndola.
imagens:
  - { src: ./01.jpg, alt: Rótulo aplicado em três tamanhos de garrafa }
textoConfirmado: true
---
```

## Dia da entrega

Roteiro único, nesta ordem, depois que o designer recebe o presente:

1. Revisar com ele os textos marcados `textoConfirmado: false` e o crédito de agência.
2. Rodar `npm run privacidade` com a lista privada sobre o histórico inteiro (`git log -p`) do repositório do código.
3. Tornar público o repositório `portfolio-fantasia`.
4. Apagar o segredo `CODIGO_TOKEN` do repositório de conteúdo e revogar o token no GitHub. Rodar o deploy manual para confirmar que o checkout anônimo funciona.
5. Definir `NOINDEX=false` no deploy e publicar.
6. Ligar o domínio do designer ao projeto no Cloudflare Pages (ele faz a mudança de DNS na conta dele).
7. Pôr o link do site no README e publicar o README final.

## Documentação do case

- `GLOSSARY.md` com a linguagem do domínio, em português.
- `docs/decisoes/` com um registro curto por decisão relevante, começando por `0001-arte-pessoal-no-conteudo.md`: Astro, Cloudflare Pages, conteúdo em repositório privado, deploy pelo repositório privado, fantasia trocável, sem biblioteca de animação.
- `docs/ideia.md` e `docs/pesquisa-portfolios.md`: versões anonimizadas dos documentos de ideação e pesquisa.
- `README.md` escrito para recrutador de tecnologia: o problema, o conceito, as decisões técnicas, como rodar com conteúdo de demonstração, os números do Lighthouse e o link do site no ar (só depois da entrega do presente). Passa pela skill `voz-romualdo` antes de ficar pronto.

## Estratégia de testes

- **Conteúdo:** o schema Zod e as validações do build são o teste. `npm run build` falha, dizendo onde, se:
  - faltar campo, texto passar de 280 caracteres ou imagem não existir
  - dois projetos tiverem a mesma `ordem`
  - faltar alguma arte pessoal declarada pela fantasia ativa
  - `NOINDEX=false` e algum projeto tiver `textoConfirmado: false`

  Vale para o conteúdo de demonstração e para o real.
- **Tipos:** `npm run check` sem erros.
- **Privacidade:** `npm run privacidade` sem achados, local e no CI público.
- **Ponta a ponta (Playwright, `tests/e2e/`)**, rodando contra `npm run preview`, em viewport de celular (390x844) e desktop (1440x900). Os testes não dependem de texto específico do conteúdo, para rodar igual com demonstração e com real:
  - menu visível e com os três itens em home, projeto e sobre
  - link de e-mail com `mailto:` igual ao de `site.json`
  - um scroll a partir do topo deixa o primeiro card do grid visível, inclusive com a animação em andamento
  - cada card leva à página certa, que mostra marca, produto, desafio, solução e ao menos uma imagem
  - com `prefers-reduced-motion: reduce`, nenhuma animação roda no estandarte e não há confete
  - navegação por teclado alcança menu, cards e links com foco visível
  - `meta robots noindex` presente enquanto a variável `NOINDEX` não for `false`
  - regras de importação respeitadas (teste que varre os imports de `src/components`)
- **Lighthouse CI** (`lighthouserc.cjs`), perfil celular, em home, uma página de projeto e sobre:
  - desempenho ≥ 90, acessibilidade ≥ 95, boas práticas ≥ 95
  - LCP < 2,5 s, CLS < 0,1, TBT < 200 ms
  - no CI público roda sobre o conteúdo de demonstração; no privado, sobre o real
- **CI privado** não envia artefatos de Playwright nem relatórios do Lighthouse para lugar público.
- **Manual, antes de entregar:** abrir num celular real pelo WhatsApp, conferir prévia do link e tempo de abertura em 4G.

## Fronteiras

- **Sempre:**
  - rodar `npm run verify` antes de cada commit
  - passar toda imagem por `astro:assets`, com `alt`
  - manter conteúdo real só no repositório privado
  - manter as regras de importação
  - deixar `textoConfirmado: false` em todo texto chutado até alguém validar
  - manter o site provisório com `noindex` até o presente ser entregue
  - testar no celular primeiro
- **Perguntar antes:**
  - adicionar qualquer dependência além das listadas na stack
  - decidir cor, tipografia ou forma da fantasia (são decisões de design, não de código)
  - usar fonte que não seja de licença livre para web
  - criar repositório, fazer commit ou push
  - criar ou alterar segredos e tokens no GitHub ou no Cloudflare
  - mudar a visibilidade de qualquer repositório
  - tirar o `noindex`, ligar domínio definitivo ou pôr o link do site no README
- **Nunca:**
  - commitar no repositório público qualquer dado real do designer ou dado pessoal do mantenedor (nome do designer, domínio, e-mails, imagens dos projetos reais, histórias pessoais)
  - rodar build com conteúdo real no CI público
  - publicar no domínio atual do designer ou contatar o designer (é surpresa)
  - commitar token, chave ou qualquer segredo
  - tocar som sozinho
  - usar 3D ou WebGL
  - travar o acesso ao grid atrás da animação ou de um clique

## Critérios de sucesso

Site:
1. Home: o estandarte do Bloco do Fusca entra animado com o nome do designer e confete, e a animação de entrada termina em até 3 s. Depois dela, só a ginga decorativa do cortejo continua, em transform, pausada quando a abertura sai da tela e ausente com movimento reduzido. A abertura ocupa no máximo a altura da tela, e um scroll mostra o grid.
2. Menu flutuante fixo em todas as páginas, com Projetos, Sobre e o e-mail clicável, sem menu hambúrguer no celular.
3. Grid com os projetos na ordem do campo `ordem`, cada card com marca e produto. Uma coluna abaixo de 640 px, duas ou três acima.
4. Página de projeto com marca, produto, desafio, solução, imagens grandes, crédito quando houver, e link para o próximo projeto (o último leva ao primeiro) e para o grid. Cada imagem ocupa a largura da tela até o limite do próprio tamanho original e nunca é ampliada: imagens de 1920 px ocupam a largura toda no desktop; imagens menores ficam centralizadas na largura delas.
5. Sobre com o boneco gigante (arte pessoal da fantasia, vinda do conteúdo) em destaque, foto real menor, duas ou três frases e os contatos.
6. Com movimento reduzido ligado, o estandarte aparece parado e completo.
7. Lighthouse dentro dos orçamentos, nas três páginas, com conteúdo real.
8. Página inicial transfere no máximo 500 KB até o primeiro scroll, com as demais imagens carregando sob demanda.
9. Prévia de link (Open Graph) com título, descrição e imagem ao colar no WhatsApp.
10. Trocar `src/fantasias/ativa.ts` para outra fantasia muda o visual sem alterar nenhum arquivo de conteúdo.
11. Os 6 projetos escolhidos publicados, com textos marcados como confirmados ou não.
12. Site no ar num endereço `*.pages.dev`, com `noindex`, publicado pelo CI privado.

Repositório público e case:
13. `git clone`, `npm install` e `npm run dev` sobem o site com conteúdo de demonstração, sem credencial nem `.env`.
14. CI público verde em todo push: privacidade, tipos, build, Playwright e Lighthouse.
15. `npm run privacidade` com a lista privada não acha nada em nenhum arquivo rastreado nem no histórico (`git log -p`).
16. Todos os commits públicos com o e-mail `noreply` do GitHub.
17. README e docs anonimizados publicados, com pelo menos quatro registros de decisão.
18. Nenhum segredo configurado no repositório do código; os segredos existem só no repositório de conteúdo.

## Fora do escopo (adiado)

- Música e botão de som: exige curadoria de trilha, fica pra segunda fantasia.
- Recados dos amigos e clientes: exige juntar gente em segredo, entra depois do presente.
- Fantasia Vote Fusca: ideia guardada para uma troca futura.
- 3D e WebGL: pesado no celular e esconde o trabalho.
- CMS: o mantenedor edita arquivos.
- Versão em inglês: público atual é brasileiro.
- Filtros por categoria: 6 projetos não precisam.
- Analytics: dá pra ligar o do Cloudflare depois, sem código.
- Página de case no portfólio pessoal do mantenedor: o README cumpre esse papel por agora.

## Perguntas em aberto

Perguntas sobre o conteúdo real (clientes dos KVs, créditos de agência, ordem dos projetos, e-mail de contato, qualidade das imagens) ficam em `conteudo/docs/` no repositório privado.

Respondidas em 25/11/2026:
- Artes da fantasia (estandarte, boneco, tipografia): geradas com IA pelo mantenedor, como teste. O código não depende delas para funcionar, então troca de arte é troca de arquivo.
- Contas: GitHub do mantenedor, Cloudflare em conta nova do mantenedor.

- Repositórios: `portfolio-fantasia` (código, privado até a entrega) e `portfolio-fantasia-conteudo` (sempre privado).
- Deploy: sem `repository_dispatch`. Token fino só de leitura no repositório de conteúdo, apagado quando o código virar público.

Nenhuma pergunta aberta bloqueia o plano.
