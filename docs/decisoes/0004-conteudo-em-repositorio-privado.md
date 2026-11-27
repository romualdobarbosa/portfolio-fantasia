# Conteúdo real em repositório privado

O código e o conteúdo real moram em repositórios separados. O código é público. Os projetos, as imagens, os textos e os dados do designer ficam num repositório privado, clonado localmente em `conteudo/` (pasta que o git público ignora). O código lê o conteúdo pela variável `CONTEUDO_DIR`, e sem ela usa o `conteudo-demo/`, que tem a mesma forma, com marcas e imagens fictícias.

O motivo é que o site é um presente surpresa e o código vira case público. Se tudo morasse no mesmo repositório, qualquer descuido no histórico entregaria o nome do designer, os clientes ou o próprio presente. Separando, quem clona o código roda o site inteiro com o conteúdo de demonstração, sem credencial, e nada real passa por ali.

Pra garantir, `scripts/checar-privacidade.mjs` varre os arquivos rastreados antes de cada commit, via hook. Ele procura os termos de uma lista que só existe no repositório privado e qualquer e-mail fora dos permitidos. Com `--historico`, varre o `git log -p` inteiro, e isso roda antes de o código virar público.

## Opções consideradas

- Um repositório só, com o conteúdo real num submódulo privado: o histórico do público guardaria a referência e o caminho, e o CI público tentaria baixar o que não pode.
- Um repositório só, privado pra sempre: resolve a privacidade, mas mata o case.
- Conteúdo real num CMS hospedado: mais uma conta, mais uma credencial, e o mantenedor já edita Markdown sem problema.
