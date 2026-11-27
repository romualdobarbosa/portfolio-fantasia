# Animação sem biblioteca

A abertura da fantasia Bloco anima o estandarte com CSS (`@keyframes` pra desenrolar o tecido, balançar o estandarte e a franja e mostrar o nome) e o confete com a Web Animations API, num script de pouco mais de 30 linhas. Não há GSAP, Motion nem outra biblioteca de animação.

A animação é curta e decorativa, termina em até 3 s e não pode atrasar a chegada ao trabalho. Uma biblioteca acrescentaria dezenas de KB de JavaScript pra fazer o que o navegador já faz sozinho. O script que vai pro navegador na home tem menos de 1 KB. Com movimento reduzido ligado, o CSS não anima, o confete não é criado e o estandarte aparece parado e completo.

Em 27/11 entrou o cortejo: músicos e objetos em stencil em volta do estandarte. Eles sobem junto com a entrada e depois ficam gingando, cada um no seu tempo. A ginga é o único movimento que não termina, e por isso tem regras: mexe só em `rotate` e `translate`, que o navegador anima sem ocupar a thread principal; pausa quando a abertura sai da tela; e não existe com movimento reduzido. Cada figura é uma máscara CSS de duas camadas pintada pelos tokens da fantasia, não SVG inline, pra não pesar o HTML.

O estandarte é um SVG com camadas separadas (haste, cordão, tecido, franja, emblema e ornamentos), e o nome do designer entra como texto vindo do conteúdo. Assim cada parte anima sozinha e nenhum nome fica desenhado na arte.

## Opções consideradas

- GSAP ou Motion: linha do tempo e easing mais cômodos, mas pesam mais do que a animação inteira precisa.
- Lottie: exigiria fazer a animação num editor externo e carregar um player.
- Canvas ou WebGL: pesado no celular, e a pesquisa mostrou que espera antes de ver o trabalho é o maior risco de um portfólio experimental.
