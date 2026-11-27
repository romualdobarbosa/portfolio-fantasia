# Fantasia trocável

O visual do site é uma fantasia, no sentido de carnaval. Cada fantasia mora em `src/fantasias/<nome>/` e entrega a moldura (tokens, menu e rodapé), a abertura, o Sobre, o cartaz da prévia de link e a lista de artes pessoais de que precisa. O contrato é a interface `Fantasia` em `src/fantasias/tipos.ts`, e trocar de fantasia é mudar uma linha em `src/fantasias/ativa.ts`.

A ideia veio da pesquisa de portfólios. Uma designer web refaz o site todo ano e mantém o conteúdo. Aqui havia várias ideias de conceito na mesa (bloco de carnaval, campanha eleitoral, gôndola de supermercado) e a fantasia evita ter que escolher uma pra sempre. A primeira é o Bloco do Fusca, e outras entram depois sem reescrever nenhum projeto.

A personalidade fica só na moldura. Os componentes neutros (`GridProjetos`, `CardProjeto`, `GaleriaProjeto`) nunca importam de uma fantasia, então os projetos aparecem sempre limpos, com a imagem em primeiro plano. Pra provar que a troca funciona, existe a `lisa`, uma fantasia mínima sem arte nem animação. Os testes ponta a ponta servem pras duas, é só trocar a fantasia ativa e rodar.

## Opções consideradas

- Temas só de CSS, trocando variáveis: troca cor e fonte, mas não troca a abertura nem o Sobre, que é onde o conceito aparece.
- Um conceito só, desenhado direto nas páginas: mais rápido de fazer, mas mudar de ideia depois significaria mexer em tudo.
- Fantasia como pacote npm separado: organização a mais pra um site que tem uma fantasia em uso por vez.
