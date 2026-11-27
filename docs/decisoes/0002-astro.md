# Astro como gerador do site

O site é feito em Astro, com TypeScript estrito. As páginas saem prontas do build como HTML estático, e o navegador só recebe JavaScript onde a fantasia pede, como o confete da abertura (um script de menos de 1 KB na home).

O que pesou foi o tipo de site. É um portfólio de imagens que o visitante abre quase sempre no celular, por um link do WhatsApp, e que o mantenedor atualiza poucas vezes por ano. Duas peças do Astro resolvem boa parte do trabalho. As content collections, com schema Zod, transformam o conteúdo em teste, e o build falha dizendo o campo quando um projeto vem sem desafio ou com imagem que não existe. O `astro:assets` gera AVIF e WebP em vários tamanhos a partir de um JPG grande, que é o formato em que as imagens de um designer costumam chegar.

## Opções consideradas

- Next.js ou outro framework de aplicação: daria conta, mas traz um runtime de React que esse site não usa em nada.
- HTML escrito à mão com um script de build próprio: zero dependência, mas eu teria que escrever validação de conteúdo e otimização de imagem do zero.
- Eleventy ou Hugo: também dariam conta, cada um com seu jeito de processar imagem. O Astro juntou validação de conteúdo com Zod, imagem e componentes no mesmo lugar, tudo em TypeScript.

## O que aprendi no caminho

A API de content collections muda entre versões, por isso a versão fica fixada no `package.json` sem `^` e o schema foi escrito olhando a documentação da versão instalada. E o Astro 7 exige Node 22.23.4 ou mais novo, então o projeto tem `.node-version`.
