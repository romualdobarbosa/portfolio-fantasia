# Cloudflare Pages com upload direto

O site é publicado no Cloudflare Pages, com o `dist/` já pronto enviado pelo `wrangler pages deploy`. O Cloudflare não lê nenhum repositório e não faz build. Quem constrói e testa é o CI (ver 0005), e o Cloudflare só recebe os arquivos.

Precisava de três coisas. Hospedagem estática de graça, com CDN, porque o visitante está no celular. Um endereço provisório pra testar antes da entrega, que o Pages dá em `*.pages.dev`. E um jeito de ligar o domínio do designer depois, sem trocar de serviço. O upload direto entra por causa da privacidade, já que a integração com Git do Pages teria que enxergar o repositório de conteúdo real e fazer o build do lado de lá.

O token do Cloudflare guardado no CI só tem a permissão de editar Pages, limitada à conta, sem filtro de IP (os runners do GitHub mudam de IP a cada execução) e com validade de um ano.

## Opções consideradas

- Netlify ou Vercel: oferecem praticamente o mesmo pra um site estático, e qualquer um serviria. Ficou o Cloudflare, que também tem um analytics pra ligar depois sem mexer no código.
- GitHub Pages: publicar a partir de repositório privado exige plano pago, e publicar a partir do público exigiria o conteúdo real ali.
- Integração com Git do próprio Pages: mais simples de configurar, mas o build com o conteúdo real sairia do controle do CI privado e dos testes que rodam antes de publicar.

## O que aprendi no caminho

O wrangler 4.168 tenta mandar todo projeto novo pro Pages dentro de Workers. Rodado na raiz do repositório, ele detectou o Astro e foi logo editando o `package.json`. A saída foi criar o projeto uma vez com `wrangler pages project create --force`, numa pasta vazia. Com o projeto existindo, o `pages deploy` vai direto pro Pages clássico.
