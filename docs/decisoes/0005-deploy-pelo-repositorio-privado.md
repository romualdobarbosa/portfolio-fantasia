# Deploy pelo repositório privado

O workflow que publica o site mora no repositório de conteúdo, não no do código. Ele baixa o código, junta com o conteúdo real, roda tipos, build, Playwright e Lighthouse e só então envia o `dist/` pro Cloudflare Pages. Ele dispara em push no conteúdo ou à mão (`gh workflow run deploy`), que é o caminho quando só o código muda.

Logs e artefatos de Actions de um repositório público são públicos. Um build com o conteúdo real no CI do código deixaria nomes de projeto, caminhos de arquivo e capturas de tela de teste à vista de qualquer um. No privado, isso fica fechado. O CI público continua existindo e roda tudo com o conteúdo de demonstração.

O repositório do código não guarda nenhum segredo. Enquanto ele for privado, o deploy baixa o código com um token fino do GitHub, só de leitura e só naquele repositório, com validade de 60 dias. Quando o código virar público, o token é apagado e o checkout passa a ser anônimo.

Os testes antes do deploy já seguraram um problema real. No primeiro deploy, a página de um projeto ficou com LCP de 2,58 s no Lighthouse, acima do orçamento de 2,5 s, e o site não foi publicado. Com o conteúdo de demonstração o número passava. A segunda imagem da galeria era alta, entrava na primeira tela do celular e carregava sob demanda. A correção foi carregar as duas primeiras imagens na hora e baixar a qualidade do AVIF de 50 pra 45.

## Opções consideradas

- Deploy pelo CI do código, com o conteúdo baixado na hora: os logs públicos vazariam o conteúdo real.
- Deploy da máquina do mantenedor: funciona, mas pula os testes e depende de lembrar de rodar.
- O código disparar o deploy no conteúdo a cada push: exigiria um segredo no repositório público, que é justamente o que se quer evitar.
