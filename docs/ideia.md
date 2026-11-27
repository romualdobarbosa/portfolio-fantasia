# Bloco do Fusca

Versão pública da ideia, escrita em 25/11/2026, antes de qualquer código. O original tem nomes e dúvidas sobre o conteúdo real e fica no repositório privado. No fim, uma seção conta como cada aposta terminou.

## Problema

Como fazer um portfólio de presente pra um amigo designer, apelidado de Fusca, que mostre o trabalho dele com destaque e deixe claro quem ele é? O template de portfólio que ele usa hoje não faz nenhuma das duas coisas.

## Direção escolhida

O site é o Bloco do Fusca. A cultura de carnaval de Fortaleza e Olinda e a música brasileira são a personalidade, e ficam na moldura (abertura, menu, transições, rodapé e Sobre). Os projetos aparecem limpos, com as imagens em primeiro plano.

A estrutura segue a de estúdios de branding brasileiros. Um menu flutuante acompanha o visitante com Projetos, Sobre e o e-mail. A abertura é o estandarte do Bloco do Fusca entrando com o nome do designer e confete caindo. Um scroll leva ao grid, com marca e produto em cada projeto. Dentro do projeto, só duas seções curtas, desafio e solução, e as imagens.

O conteúdo fica separado do visual. Quando ele quiser mudar, o site troca de fantasia, como no carnaval, sem reescrever os projetos.

## Apostas a validar

- O designer vai gostar de um site desenhado sem ele ver. Pra testar, alguém próximo olha o rascunho antes do presente.
- As imagens que ele já publicou aguentam tela cheia. Pra testar, baixar um projeto e ver em tela grande antes de qualquer código.
- Dá pra escrever desafio e solução dos projetos sem estragar a surpresa. Pra testar, tentar com dois projetos e ver o que falta saber.
- O estandarte animado carrega rápido no celular. Pra testar, medir a abertura num 4G simulado, que precisa abrir em menos de 3 segundos.
- Linguagem de carnaval não afasta cliente corporativo. Aceito por ora, porque há precedente de artista com carnaval e marca grande no mesmo portfólio, e a fantasia pode ser trocada.

## Primeira versão

Entra:
- Abertura com o estandarte animado em SVG e CSS, versão parada pra quem pede menos movimento
- Menu flutuante com Projetos, Sobre e e-mail visível
- Grid de projetos (uma coluna no celular), ordenado pelo que ele mais quer fazer
- Página de projeto com marca, produto, desafio, solução, imagens e crédito de agência
- Sobre com o boneco gigante ilustrado em destaque, foto real menor e duas ou três frases
- Projetos em arquivos de texto, separados do visual
- Imagens otimizadas (AVIF ou WebP, tamanhos por tela, carregamento sob demanda)
- Publicação num endereço provisório, com o domínio dele apontando pra lá depois

## Fora por enquanto

- Música e som. O navegador bloqueia som automático e escolher a trilha é um projeto à parte. Fica pra segunda fantasia.
- Recados dos amigos. Bonito, mas exige juntar gente sem ele saber. Entra depois do presente.
- Vote Fusca, uma fantasia de campanha eleitoral, guardada como possível próxima.
- 3D e WebGL. Pesado no celular e esconde o trabalho atrás de espera.
- CMS. Quem mantém sou eu, e arquivos de texto bastam.
- Versão em inglês e filtros por categoria. Poucos projetos não precisam de filtro, e o público agora é brasileiro.

## Como as apostas terminaram (26/11/2026)

- Metade dos projetos tinha imagem de 1920 px e aguentou tela cheia. A outra metade só tinha 942 px, então a regra virou nunca ampliar imagem, e as pequenas ficam centralizadas na largura delas.
- Desafio e solução dos seis projetos foram escritos a partir das próprias peças e revisados um a um. Cada projeto diz se o texto está confirmado, e o build indexável não sai com texto a confirmar.
- O site provisório passou no Lighthouse em perfil de celular, com LCP abaixo de 2,5 s nas páginas testadas, e abriu rápido num celular de verdade.
- Se o designer vai gostar, só no dia da entrega.
