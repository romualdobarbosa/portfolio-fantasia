# portfolio-fantasia

Um amigo designer, apelidado de Fusca, usava um template de portfólio que não mostrava direito o trabalho dele nem dizia quem ele era. Resolvi fazer um site novo e dar de presente, sem ele saber. O presente já foi entregue, e o site está no ar em [bloco-do-fusca.pages.dev](https://bloco-do-fusca.pages.dev). Este repositório é o código desse site. O conteúdo real (projetos, imagens, textos) mora num repositório privado, e aqui tudo roda com um conteúdo de demonstração fictício.

## O conceito

O site é o Bloco do Fusca. Carnaval de Fortaleza e Olinda e música brasileira dão a personalidade, mas só na moldura (abertura, menu, rodapé e Sobre). Os projetos aparecem limpos, com a imagem em primeiro plano, porque quem contrata designer passa o olho rápido e quase sempre pelo celular, abrindo um link do WhatsApp.

O visual é uma fantasia, no sentido de carnaval. Cada fantasia é um pacote em `src/fantasias/` com abertura, moldura, Sobre e cartaz da prévia de link, e trocar de fantasia é mudar uma linha em `src/fantasias/ativa.ts`. Os projetos não mudam. Hoje existem duas, a `bloco` (a de verdade, com o estandarte animado) e a `lisa`, mínima, que existe pra provar que a troca funciona.

## Decisões

Cada decisão que pesou tem um registro curto em `docs/decisoes/`, com o motivo e as opções que ficaram de fora.

- [Arte pessoal fica no conteúdo, não na fantasia](docs/decisoes/0001-arte-pessoal-no-conteudo.md)
- [Astro como gerador do site](docs/decisoes/0002-astro.md)
- [Cloudflare Pages com upload direto](docs/decisoes/0003-cloudflare-pages.md)
- [Conteúdo real em repositório privado](docs/decisoes/0004-conteudo-em-repositorio-privado.md)
- [Deploy pelo repositório privado](docs/decisoes/0005-deploy-pelo-repositorio-privado.md)
- [Fantasia trocável](docs/decisoes/0006-fantasia-trocavel.md)
- [Animação sem biblioteca](docs/decisoes/0007-animacao-sem-biblioteca.md)

Boa parte das decisões gira em torno da privacidade. Como o site era surpresa e o código ia virar público, nada do designer podia aparecer aqui, nem no histórico. Por isso são dois repositórios, o deploy sai do privado (logs de Actions de repositório público são públicos) e hooks do git procuram termos de uma lista que só existe no privado. Eles olham cada commit e a mensagem dele, e antes do push varrem o histórico inteiro, binários inclusive.

A ideia original e a pesquisa de portfólios que veio antes do código estão em [`docs/ideia.md`](docs/ideia.md) e [`docs/pesquisa-portfolios.md`](docs/pesquisa-portfolios.md). O vocabulário do projeto (fantasia, moldura, estandarte e o resto) está no [`GLOSSARY.md`](GLOSSARY.md), e a especificação completa no [`SPEC.md`](SPEC.md).

## Como rodar

Precisa de Node 22.23.4 ou mais novo (o Astro 7 não roda em versão anterior) e npm.

```
git clone https://github.com/romualdobarbosa/portfolio-fantasia.git
cd portfolio-fantasia
npm install
npm run dev
```

O site sobe em `http://localhost:4321` com o conteúdo de demonstração, sem credencial nem `.env`.

Pra trocar de fantasia, mude `src/fantasias/ativa.ts` de `"./bloco"` pra `"./lisa"`. Pra criar um projeto, copie uma pasta de `conteudo-demo/projetos/` e edite o `index.md`. Se faltar campo, um texto passar de 280 caracteres ou uma imagem não existir, o build falha dizendo onde.

## Testes

```
npx playwright install chromium   # uma vez, pros testes ponta a ponta
npm run verify
```

O Lighthouse usa o Chrome instalado na máquina. O `verify` roda, em ordem, a varredura de privacidade, a checagem de tipos, os testes unitários, o build, os testes ponta a ponta com Playwright e o Lighthouse CI. O CI deste repositório roda o mesmo comando em todo push. O do repositório privado roda tudo de novo com o conteúdo real e só publica se passar.

Pra ativar o hook de privacidade no seu clone:

```
git config core.hooksPath .githooks
```

## Números

Lighthouse em perfil de celular, com o conteúdo real, mediana de três execuções no CI do deploy:

| Página | Desempenho | Acessibilidade | Boas práticas | LCP | CLS | TBT |
|---|---|---|---|---|---|---|
| Home | 98 | 100 | 100 | 0,77 s | 0,001 | 169 ms |
| Página de projeto | 98 | 100 | 100 | 2,34 s | 0,003 | 0 ms |
| Sobre | 100 | 100 | 100 | 1,51 s | 0,003 | 0 ms |

O orçamento, que barra o deploy, é desempenho de pelo menos 90, acessibilidade e boas práticas de pelo menos 95, LCP de até 2,5 s, CLS de até 0,1 e TBT de até 200 ms.

## Como foi feito

Fiz o site com o Claude Code, usando o estojo, o meu próprio conjunto de skills pra agentes (design, revisão de código, testes e escrita, entre outras). Por isso os commits aparecem com coautoria do Claude.

## Stack

Astro 7 com TypeScript estrito, content collections com Zod, `astro:assets` pra AVIF e WebP, animação em CSS e Web Animations API, Playwright, Lighthouse CI, GitHub Actions e Cloudflare Pages.
