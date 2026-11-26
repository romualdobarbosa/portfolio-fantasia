# Tarefas: Bloco do Fusca, V1

Plano: `tasks/plan.md`. Spec: `SPEC.md`. Toda tarefa também cumpre a definição de pronto do projeto e termina com `npm run verify` (ou a parte dele que já existir) passando.

Commits locais estão autorizados (25/11/2026) a partir da tarefa 2, depois que o hook de privacidade existir. A tarefa 1 não faz commit; o primeiro commit acontece no checkpoint da fundação e inclui os arquivos que já existem antes do código (`SPEC.md`, `GLOSSARY.md`, `docs/`, `scripts/demo/`, `tasks/`). Push, criação de repositório, segredos, deploy e visibilidade continuam pedindo autorização a cada vez.

As artes já estão prontas em `conteudo/artes/` (privado, só área de passagem). Em `saida/` estão as versões finais editadas: `boneco-demo.png`, `boneco-real.png`, `mare-capa.jpg` e `cajuina-03.jpg` (1920 px, gerada por `scripts/demo/`). Em `entrada/` estão as outras, usadas como saíram do Gemini: `foto-demo.jpeg`, `cajuina-capa.jpeg`, `cajuina-1.jpeg`, `cajuina-02.jpeg`, `varanda-*.jpeg`, `mare-01.jpeg`, `mare-02.jpeg` e `estandarte-ref-1.jpeg` (referência para o SVG da tarefa 8). Ignorar em `entrada/` os originais que já têm versão em `saida/`. A tarefa 3 move as de demonstração para `conteudo-demo/` com nomes em `.jpg`; `boneco-real.png` vai para `conteudo/fantasias/bloco/` na tarefa 12.

---

## Fase 1: Fundação

### Tarefa 1: Projeto Astro rodando em TypeScript estrito

**Descrição:** Criar o projeto com `npm create astro@latest` na raiz, em modo estrito, fixar a versão instalada no `package.json` e deixar os scripts `dev`, `check`, `build` e `preview` funcionando com uma home vazia. Instalar `@astrojs/check` e `typescript`.

**Critérios de aceite:**
- [x] `tsconfig.json` estende a configuração estrita do Astro
- [x] Versão do Astro fixada sem `^` nem `~`
- [x] `.gitignore` continua com tudo que a spec exige

**Verificação:**
- [x] `npm run check` e `npm run build` passam
- [x] `npm run dev` abre a home em `localhost`

**Dependências:** nenhuma

**Arquivos:** `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `src/pages/index.astro`

**Tamanho:** S

---

### Tarefa 2: Varredura de privacidade e hook de pre-commit

**Descrição:** Escrever `scripts/checar-privacidade.mjs`, sem dependências, que varre os arquivos rastreados pelo git (e os que estão no stage) e falha ao achar termo de `conteudo/privacidade.txt`, quando o arquivo existir, ou e-mail fora da lista permitida (`noreply` do GitHub e os fictícios do conteúdo de demonstração). Uma opção `--historico` varre `git log -p`. Criar `.githooks/pre-commit` e o script `npm run privacidade`. Configurar o e-mail `noreply` e o `core.hooksPath` no repo local.

**Critérios de aceite:**
- [x] Um arquivo de teste com um termo da lista privada faz a varredura falhar, dizendo arquivo e linha, sem imprimir o termo
- [x] Sem `conteudo/privacidade.txt`, roda só a checagem genérica de e-mail
- [x] O hook bloqueia um commit com achado

**Verificação:**
- [x] `npm run privacidade` passa no estado atual do repo
- [x] Teste manual com um arquivo temporário contendo um termo proibido e um e-mail qualquer

**Dependências:** tarefa 1

**Arquivos:** `scripts/checar-privacidade.mjs`, `.githooks/pre-commit`, `package.json`

**Tamanho:** S

---

### Checkpoint: Fundação
- [x] `npm run privacidade`, `npm run check` e `npm run build` passam
- [x] Revisão humana
- [x] Com autorização: primeiro commit, criação do `portfolio-fantasia` privado no GitHub e do `portfolio-fantasia-conteudo` privado, push dos dois

---

## Fase 2: Conteúdo e páginas neutras

### Tarefa 3: Coleções de conteúdo com validações e conteúdo de demonstração

**Descrição:** Conferir na documentação do Astro instalado a API de content collections e de `loadEnv`. Escrever `src/content.config.ts` com as coleções `projetos` e `site`, lendo de `CONTEUDO_DIR` (padrão `conteudo-demo`). Acrescentar as validações que o schema sozinho não cobre: `ordem` repetida e texto a confirmar com `NOINDEX=false`. Criar o conteúdo de demonstração com três projetos fictícios, imagens geradas (sem direitos de terceiros) e `site.json`.

**Critérios de aceite:**
- [x] `CONTEUDO_DIR=conteudo-demo` e o padrão sem variável leem o mesmo conteúdo; outro diretório troca o conteúdo
- [x] O build falha com mensagem que nomeia o projeto em cada caso: campo faltando, texto acima de 280 caracteres, imagem inexistente, `ordem` repetida, `textoConfirmado: false` com `NOINDEX=false`
- [x] Conteúdo de demonstração tem imagens de tamanhos diferentes (uma de 1920 px e uma menor) para exercitar a regra de nunca ampliar

**Verificação:**
- [x] `npm run build` passa com a demonstração
- [x] Cada caso de falha reproduzido com um diretório de conteúdo temporário no scratchpad

**Dependências:** tarefa 1

**Arquivos:** `src/content.config.ts`, `conteudo-demo/site.json`, `conteudo-demo/projetos/*/index.md` e imagens, `scripts/` se as imagens forem geradas por script

**Tamanho:** M

---

### Tarefa 4: Página de projeto

**Descrição:** Criar `src/pages/projetos/[slug].astro` e `GaleriaProjeto.astro`, neutros, com marca, produto, desafio, solução, crédito quando houver, imagens por `astro:assets` com `alt`, link para o próximo projeto (o último leva ao primeiro) e para o grid. Instalar Playwright e escrever o primeiro teste e2e, rodando contra `npm run preview` nas viewports 390x844 e 1440x900.

**Critérios de aceite:**
- [x] Cada imagem ocupa a largura da tela até o tamanho original e nunca é ampliada
- [x] O próximo do último projeto é o primeiro pela `ordem`
- [x] Nenhuma cor ou fonte solta no componente, só variáveis

**Verificação:**
- [x] `npm run test:e2e`: cada página mostra marca, produto, desafio, solução e ao menos uma imagem; o link de próximo segue a ordem em ciclo
- [x] Conferência manual da imagem de 1920 px e da menor, no celular e no desktop

**Dependências:** tarefa 3

**Arquivos:** `src/pages/projetos/[slug].astro`, `src/components/GaleriaProjeto.astro`, `src/layouts/Base.astro` (versão mínima), `playwright.config.ts`, `tests/e2e/projeto.spec.ts`

**Tamanho:** M

---

### Tarefa 5: Grid de projetos na home

**Descrição:** Criar `GridProjetos.astro` e `CardProjeto.astro` e montar na home, na ordem do campo `ordem`, cada card com marca e produto, levando à página do projeto. Uma coluna abaixo de 640 px, duas ou três acima.

**Critérios de aceite:**
- [x] Ordem do grid igual à do campo `ordem`
- [x] Imagens abaixo da dobra com carregamento sob demanda
- [x] Cards alcançáveis pelo teclado, com foco visível

**Verificação:**
- [x] `npm run test:e2e`: cada card leva à página certa; navegação por teclado alcança os cards
- [x] Conferência manual das colunas em 390, 640 e 1440 px

**Dependências:** tarefa 4

**Arquivos:** `src/components/GridProjetos.astro`, `src/components/CardProjeto.astro`, `src/pages/index.astro`, `tests/e2e/grid.spec.ts`

**Tamanho:** S

---

### Checkpoint: Conteúdo
- [x] Do grid até cada projeto e de volta, no celular e no desktop, com Playwright passando
- [x] Build falha com mensagem clara para cada regra de validação
- [x] Revisão humana

---

## Fase 3: Fantasia Bloco

### Tarefa 6: Mecanismo de fantasia, menu e rodapé

**Descrição:** Criar `src/fantasias/ativa.ts` como único ponto de troca e fazer o `Base.astro` montar a moldura da fantasia ativa. Criar na fantasia Bloco o menu flutuante (Projetos, Sobre e o e-mail do `site.json` como `mailto:`), o rodapé e `tokens.css` com valores provisórios. Criar a fantasia `lisa`, minimalista: fundo claro, fonte do sistema, sem arte nem animação, abertura só com o nome em texto. Escrever o teste das regras de importação.

**Critérios de aceite:**
- [x] Menu fixo e visível em todas as páginas, sem hambúrguer no celular
- [x] Trocar `ativa.ts` para `lisa` muda o visual sem alterar nenhum arquivo de conteúdo
- [x] Nada em `src/components/` importa de `src/fantasias/`, e nada em `src/` importa de `conteudo/` ou `conteudo-demo/`

**Verificação:**
- [x] `npm run test:e2e`: menu com três itens em home, projeto e sobre; `mailto:` igual ao do `site.json`; foco visível pelo teclado; teste de imports
- [x] Build com cada fantasia ativa, conferido no navegador

**Dependências:** tarefa 5

**Arquivos:** `src/fantasias/ativa.ts`, `src/fantasias/bloco/Menu.astro`, `src/fantasias/bloco/Rodape.astro`, `src/fantasias/bloco/tokens.css`, `src/fantasias/lisa/`, `src/layouts/Base.astro`, `tests/e2e/menu.spec.ts`, `tests/e2e/imports.spec.ts`

**Tamanho:** M (no limite; se crescer, a fantasia `lisa` vira tarefa própria)

---

### Tarefa 7: Arte pessoal e página Sobre

**Descrição:** Criar `artes.ts` na fantasia Bloco, declarando o boneco (arquivo e `alt`), e a validação que faz o build falhar quando falta uma arte pessoal da fantasia ativa, dizendo qual e de qual fantasia. Pôr no conteúdo de demonstração um boneco fictício em `fantasias/bloco/` e uma foto em `sobre/`. Criar `Sobre.astro` na fantasia e `src/pages/sobre.astro` com o boneco em destaque, a foto menor, as frases do `site.json` e os contatos.

**Critérios de aceite:**
- [x] Remover o boneco do conteúdo faz o build falhar com a mensagem certa
- [x] Nenhum arquivo em `src/fantasias/` retrata o designer
- [x] Sobre mostra boneco, foto, de uma a três frases e contatos

**Verificação:**
- [x] `npm run build` passa; teste da falha com um diretório de conteúdo temporário
- [x] `npm run test:e2e`: menu no Sobre e contatos presentes

**Dependências:** tarefa 6

**Arquivos:** `src/fantasias/bloco/artes.ts`, `src/fantasias/bloco/Sobre.astro`, `src/pages/sobre.astro`, `src/content.config.ts` ou módulo de validação, `conteudo-demo/fantasias/bloco/boneco.png`, `conteudo-demo/sobre/`

**Tamanho:** M

---

### Tarefa 8: Abertura com o estandarte animado

**Descrição:** Criar `Abertura.astro` na fantasia Bloco com o estandarte em SVG, animado com CSS e Web Animations API, sem biblioteca. O nome do designer entra como texto do `site.json` sobre a arte. Confete junto. A abertura ocupa no máximo a altura da tela e nada trava o scroll.

**Critérios de aceite:**
- [x] Animação termina em até 3 s
- [x] Com `prefers-reduced-motion: reduce`, o estandarte aparece parado e completo e não há confete
- [x] Um scroll a partir do topo mostra o primeiro card, inclusive com a animação em andamento

**Verificação:**
- [x] `npm run test:e2e`: movimento reduzido e scroll durante a animação
- [x] Medição manual do peso da home até o primeiro scroll (meta: 500 KB) no painel de rede
- [x] Conferência visual no celular

**Dependências:** tarefa 6

**Arquivos:** `src/fantasias/bloco/Abertura.astro`, `src/fantasias/bloco/estandarte.svg` (provisório), `src/pages/index.astro`, `tests/e2e/abertura.spec.ts`

**Tamanho:** M

---

### Tarefa 9: Metadados, Open Graph, `noindex` e 404

**Descrição:** Completar o `Base.astro` com título, descrição e Open Graph por página (imagem de capa nas páginas de projeto), `meta robots noindex` enquanto `NOINDEX` não for `false`, e criar a página 404 dentro da moldura.

**Critérios de aceite:**
- [x] `noindex` presente sem a variável e ausente com `NOINDEX=false`
- [x] Toda página tem `og:title`, `og:description` e `og:image` com URL absoluta
- [x] 404 mostra o menu e leva de volta ao grid

**Verificação:**
- [x] `npm run test:e2e`: teste do `noindex` nos dois estados e da 404
- [ ] Prévia conferida com um validador de Open Graph sobre o `preview` exposto, ou no WhatsApp na fase 5

**Nota:** o domínio vem de `SITE_URL` no build (padrão `http://localhost:4321`), para nunca entrar no repositório. O cartaz da home é gerado no build pela fantasia ativa (`og.png`). A conferência da prévia fica para a fase 5, quando houver endereço público.

**Dependências:** tarefa 6

**Arquivos:** `src/layouts/Base.astro`, `src/pages/404.astro`, `astro.config.mjs` (`site`), `tests/e2e/metadados.spec.ts`

**Tamanho:** S

---

### Checkpoint: Site completo com demonstração
- [x] Todas as histórias de visitante funcionam com o conteúdo de demonstração
- [x] Troca de fantasia comprovada
- [x] Revisão humana do visual provisório

---

## Fase 4: Qualidade e CI público

### Tarefa 10: Lighthouse CI com os orçamentos da spec

**Descrição:** Instalar `@lhci/cli`, escrever `lighthouserc.cjs` com perfil celular sobre home, uma página de projeto e sobre, e os orçamentos da spec. Fechar o `npm run verify` com todas as etapas.

**Critérios de aceite:**
- [x] Desempenho ≥ 90, acessibilidade ≥ 95, boas práticas ≥ 95
- [x] LCP < 2,5 s, CLS < 0,1, TBT < 200 ms
- [x] `npm run verify` roda privacidade, check, testes unitários (`test:unit`), build, e2e e Lighthouse em sequência

**Verificação:**
- [x] `npm run test:lh` passa com a demonstração
- [x] Piorar um orçamento de propósito faz o comando falhar

**Nota:** a config ficou em `lighthouserc.cjs` (JS) para achar a página de projeto no `dist/`, já que o slug muda entre demonstração e conteúdo real. Primeira medição com a demonstração: 100 nas três categorias nas três páginas, LCP entre 1,0 e 1,2 s, CLS 0, TBT 0. O `package-lock.json` saiu só da checagem genérica de e-mail da varredura (autorizado em 26/11/2026), porque o `@lhci/cli` trouxe o e-mail de um mantenedor num aviso de "deprecated".

**Dependências:** tarefas 8 e 9

**Arquivos:** `lighthouserc.cjs`, `package.json`

**Tamanho:** S

---

### Tarefa 11: CI público no GitHub Actions

**Descrição:** Escrever `.github/workflows/ci.yml` rodando em todo push a varredura genérica, tipos, build, Playwright e Lighthouse com o conteúdo de demonstração, sem segredo nenhum e sem enviar artefato com conteúdo real (não há nenhum lá).

**Critérios de aceite:**
- [x] Workflow verde no primeiro push autorizado
- [x] Nenhum `secrets.` no arquivo
- [x] Node 22 e cache de npm

**Verificação:**
- [x] Execução verde no GitHub (`gh run watch`)
- [x] Clone limpo num diretório temporário: `npm install` e `npm run dev` sobem sem `.env`

**Dependências:** tarefa 10

**Arquivos:** `.github/workflows/ci.yml`

**Tamanho:** XS

---

### Checkpoint: Repositório público pronto
- [x] `npm run verify` passa local e no CI
- [x] Revisão humana

---

## Fase 5: Conteúdo real e deploy

### Tarefa 12: Conteúdo real dos seis projetos no repositório privado

**Descrição:** Montar em `conteudo/` o `site.json` real, os seis projetos com imagens de `originais/`, a foto, o boneco em `fantasias/bloco/` e os textos marcados com `textoConfirmado` conforme as notas privadas.

**Critérios de aceite:**
- [x] `CONTEUDO_DIR=conteudo npm run build` passa
- [x] Todo texto chutado com `textoConfirmado: false`
- [x] Nenhum arquivo de `conteudo/` aparece no `git status` do público

**Verificação:**
- [x] `CONTEUDO_DIR=conteudo npm run test:e2e` e `npm run test:lh` com conteúdo real
- [x] Conferência visual dos seis projetos no celular

**Nota (26/11/2026):** conteúdo montado e commitado no repositório privado. Foto real entregue, textos e ordem aprovados pelo mantenedor (`textoConfirmado: true`). Build, 92 testes ponta a ponta e Lighthouse 100/100/100 com o conteúdo real. Crédito da agência e anos ficam pendentes em `conteudo/docs/notas.md`.

**Dependências:** checkpoint da fase 4

**Arquivos:** `conteudo/site.json`, `conteudo/projetos/*/`, `conteudo/sobre/`, `conteudo/fantasias/bloco/`

**Tamanho:** M

---

### Tarefa 13: Workflow de deploy no repositório privado

**Descrição:** Escrever `conteudo/.github/workflows/deploy.yml`, disparado por push na `main` e manualmente, que baixa o código com `CODIGO_TOKEN`, faz o build com o conteúdo real, `noindex` e `SITE_URL` do endereço publicado, roda os testes e publica com `wrangler pages deploy`. Criar o projeto no Cloudflare Pages e os segredos só com autorização.

**Critérios de aceite:**
- [ ] Site no ar num `*.pages.dev`, com `noindex`
- [ ] Nenhum artefato de Playwright ou Lighthouse enviado para lugar público
- [ ] Token do GitHub só de leitura, só no `portfolio-fantasia`, com validade

**Verificação:**
- [ ] Execução verde no GitHub e disparo manual com `gh workflow run deploy`
- [ ] Abrir o link num celular real pelo WhatsApp: prévia do link e tempo de abertura em 4G

**Dependências:** tarefa 12

**Arquivos:** `conteudo/.github/workflows/deploy.yml`

**Tamanho:** S

---

### Checkpoint: Site provisório no ar
- [ ] Critérios de sucesso 1 a 12 conferidos com conteúdo real
- [ ] Revisão humana

---

## Fase 6: Case

### Tarefa 14: Registros de decisão e docs anonimizados

**Descrição:** Escrever em `docs/decisoes/` os registros de Astro, Cloudflare Pages, conteúdo em repositório privado, deploy pelo repositório privado, fantasia trocável e animação sem biblioteca, seguindo o formato do 0001. Escrever `docs/ideia.md` e `docs/pesquisa-portfolios.md` como versões anonimizadas dos originais privados.

**Critérios de aceite:**
- [ ] Pelo menos quatro registros além do 0001
- [ ] Os docs anonimizados falam de "um amigo designer" e não citam nada da lista privada
- [ ] Termos iguais aos do `GLOSSARY.md`

**Verificação:**
- [ ] `npm run privacidade` passa com a lista privada
- [ ] Leitura humana dos docs

**Dependências:** nenhuma técnica; melhor depois da fase 5, quando as decisões já foram testadas

**Arquivos:** `docs/decisoes/0002-*.md` a `0007-*.md`, `docs/ideia.md`, `docs/pesquisa-portfolios.md`

**Tamanho:** M

---

### Tarefa 15: README para recrutador

**Descrição:** Escrever o `README.md` com o problema, o conceito, as decisões técnicas (com link para os registros), como rodar com o conteúdo de demonstração e os números do Lighthouse. Sem link do site até a entrega. Passar pela skill `voz-romualdo`.

**Critérios de aceite:**
- [ ] Os passos de rodar funcionam num clone limpo
- [ ] Números do Lighthouse iguais aos do último CI
- [ ] Texto revisado pela `voz-romualdo`

**Verificação:**
- [ ] Seguir o README do zero num diretório temporário
- [ ] `npm run privacidade` passa

**Dependências:** tarefa 14

**Arquivos:** `README.md`

**Tamanho:** S

---

### Checkpoint: Pronto para a entrega
- [ ] Critérios de sucesso conferidos um a um
- [ ] `npm run privacidade -- --historico` com a lista privada sem achados
- [ ] Revisão humana; daí em diante, o roteiro "Dia da entrega" da `SPEC.md`
