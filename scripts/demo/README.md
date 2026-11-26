# Imagens geradas em código para o conteúdo de demonstração

`prancha-cajuina.html` vira uma imagem de 1920x1080, usada para testar que imagens grandes ocupam a largura toda sem serem ampliadas.

```
google-chrome --headless --hide-scrollbars --window-size=1920,1080 \
  --screenshot=/tmp/prancha.png scripts/demo/prancha-cajuina.html
magick /tmp/prancha.png -quality 88 cajuina-03.jpg
```

Usa as fontes Inter e Noto Serif instaladas no sistema. Com outras fontes o desenho muda um pouco, mas o tamanho continua o mesmo.
