# Plano de implementação: Bloco do Fusca, V1

Spec de origem: `SPEC.md` (revisada em 25/11/2026). Linguagem: `GLOSSARY.md`.

## Visão geral

Portfólio em Astro com conteúdo separado do código e visual trocável por fantasia. O código cresce primeiro sobre o conteúdo de demonstração, no repositório público, com privacidade, testes e CI desde o começo. O conteúdo real e o deploy entram por último, no repositório privado. O case (ADRs, docs anonimizados, README) fecha o plano. O roteiro do dia da entrega já está na spec e não vira tarefa aqui.

## Decisões de arquitetura

- **Privacidade antes do primeiro commit.** A varredura e o hook entram na tarefa 2, antes de qualquer coisa ir pro git. O histórico público nasce limpo, sem limpeza retroativa.
- **Conteúdo de demonstração primeiro.** Toda funcionalidade é feita e testada sobre `conteudo-demo/`. O conteúdo real só aparece na fase 5, quando o código já está pronto e verificado.
- **Fatias verticais.** Cada tarefa entrega uma página ou um comportamento visível, com o teste Playwright dela junto, em vez de uma fase de testes no fim.
- **Fantasia com arte provisória.** Cor, tipografia e forma são decisões de design (fronteira "perguntar antes"). As tarefas de fantasia usam tokens e artes provisórias e ficam prontas para receber as finais sem mexer em código.
- **Uma fantasia mínima para provar a troca.** A fantasia `lisa` é minimalista, sem arte nem animação, e existe para provar o critério 10.
- **Artes geradas no app do Gemini.** O API não tem tier grátis para imagem, então as artes saem do Nano Banana 2 no app, à mão, a partir de prompts preparados. O estandarte é desenhado em SVG a partir da referência, porque a animação precisa de camadas. Lista completa em `conteudo/docs/artes.md` (privado).
- **Versão do Astro confirmada na documentação.** A API de content collections e o import do `z` mudam entre versões. A tarefa 3 confere na documentação oficial da versão instalada antes de escrever o schema.

## Lista de tarefas

Detalhes, critérios e verificação de cada tarefa em `tasks/todo.md`.

### Fase 1: Fundação
- [x] Tarefa 1: Projeto Astro rodando em TypeScript estrito
- [x] Tarefa 2: Varredura de privacidade e hook de pre-commit

### Checkpoint: Fundação
- [x] `npm run privacidade`, `npm run check` e `npm run build` passam
- [x] Revisão humana, depois primeiro commit e criação do repo `portfolio-fantasia` privado (só com autorização)

### Fase 2: Conteúdo e páginas neutras
- [x] Tarefa 3: Coleções de conteúdo com validações e conteúdo de demonstração
- [x] Tarefa 4: Página de projeto
- [x] Tarefa 5: Grid de projetos na home

### Checkpoint: Conteúdo
- [x] Do grid até cada projeto e de volta, no celular e no desktop, com Playwright passando
- [x] Build falha com mensagem clara para cada regra de validação

### Fase 3: Fantasia Bloco
- [x] Tarefa 6: Mecanismo de fantasia, menu e rodapé
- [x] Tarefa 7: Arte pessoal e página Sobre
- [x] Tarefa 8: Abertura com o estandarte animado
- [x] Tarefa 9: Metadados, Open Graph, `noindex` e 404

### Checkpoint: Site completo com demonstração
- [x] Todas as histórias de visitante funcionam com o conteúdo de demonstração
- [x] Troca para a fantasia `lisa` muda o visual sem tocar no conteúdo
- [x] Revisão humana do visual provisório

### Fase 4: Qualidade e CI público
- [x] Tarefa 10: Lighthouse CI com os orçamentos da spec
- [x] Tarefa 11: CI público no GitHub Actions

### Checkpoint: Repositório público pronto
- [x] `npm run verify` passa local e no CI
- [x] `git clone`, `npm install` e `npm run dev` funcionam sem `.env`

### Fase 5: Conteúdo real e deploy
- [x] Tarefa 12: Conteúdo real dos seis projetos no repositório privado
- [ ] Tarefa 13: Workflow de deploy no repositório privado

### Checkpoint: Site provisório no ar
- [x] Site no `*.pages.dev` com `noindex`, publicado pelo CI privado
- [x] Lighthouse dentro dos orçamentos com conteúdo real
- [ ] Teste manual no celular real, abrindo pelo WhatsApp, em 4G

### Fase 6: Case
- [ ] Tarefa 14: Registros de decisão e docs anonimizados
- [ ] Tarefa 15: README para recrutador

### Checkpoint: Pronto para a entrega
- [ ] Critérios de sucesso 1 a 18 conferidos um a um (o 12 e o domínio dependem do dia da entrega)
- [ ] Varredura com a lista privada sobre `git log -p` sem achados

## Riscos e mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| `loadEnv` não chegar ao `content.config.ts` como a spec supõe | Alto | Tarefa 3 começa provando que `CONTEUDO_DIR` troca o conteúdo, antes do schema |
| API de content collections diferente na versão instalada do Astro | Médio | Conferir a documentação oficial da versão fixada antes de escrever |
| Dado pessoal no histórico do repo público | Alto | Hook desde o primeiro commit, varredura no CI e varredura do histórico no checkpoint final |
| Estandarte, fontes e confete estourarem os 500 KB ou o LCP | Médio | Orçamento medido na tarefa 8 e travado pelo Lighthouse na tarefa 10 |
| Imagens reais pequenas (942 px) ficarem fracas no desktop | Médio | Regra de nunca ampliar já está na spec; a coluna estreita é a decisão provisória das notas privadas |
| Decisões de design atrasarem a fantasia | Médio | Tokens e artes provisórias; troca final é só arquivo |
| Token fino do GitHub expirar antes da entrega | Baixo | Validade escolhida para depois da data da entrega, anotada no repo privado |

## Perguntas em aberto

- Paleta e tipografia da fantasia Bloco: decisão do mantenedor, a partir das propostas.
- Enviar a foto do designer ao Gemini para gerar o boneco: decisão do mantenedor.
