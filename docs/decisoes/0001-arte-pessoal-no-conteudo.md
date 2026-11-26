# Arte pessoal fica no conteúdo, não na fantasia

Algumas peças de uma fantasia retratam o designer, como o boneco gigante do Sobre na fantasia Bloco. Elas ficam no conteúdo, em `fantasias/<fantasia>/`, e não junto do código da fantasia em `src/fantasias/`. Cada fantasia declara as artes pessoais de que precisa, e o build falha dizendo qual falta.

O motivo é privacidade: o código é público e uma caricatura identifica a pessoa. Assim a fantasia continua trocável por inteiro (a Vote Fusca traz a própria arte, sem herdar o boneco de Olinda) e o repositório público só carrega artes fictícias do conteúdo de demonstração.

## Opções consideradas

- Arte pessoal como conteúdo comum do Sobre, igual em toda fantasia: mais simples, mas trocar de fantasia deixaria um boneco de carnaval numa fantasia que não é de carnaval.
- Arte pessoal dentro da fantasia, em `src/`: a fantasia ficaria autocontida, mas a caricatura do designer vazaria quando o repositório do código virasse público.
