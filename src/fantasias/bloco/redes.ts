// Ícones chapados das redes do rodapé, em grade de 24, pintados com a cor do
// texto. A chave é o nome da rede em minúsculas, como vem do site.json; rede
// sem ícone aqui aparece escrita.

const icones: Record<string, string> = {
  instagram:
    '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<circle cx="17.3" cy="6.7" r="1.3" fill="currentColor"/>',
  behance:
    '<path fill="currentColor" fill-rule="evenodd" d="M1 6h5.2c2.4 0 3.8 1.1 3.8 3 0 1.1-.6 1.9-1.5 2.3 1.3.4 2 1.4 2 2.8 0 2.4-1.7 3.9-4.4 3.9H1zM3.8 8.2V11h2.1c1 0 1.5-.5 1.5-1.4s-.5-1.4-1.5-1.4zM3.8 13.1v2.7h2.4c1.1 0 1.7-.5 1.7-1.4s-.6-1.3-1.7-1.3z"/>' +
    '<path fill="currentColor" d="M15 6.8h5.6v1.8H15z"/>' +
    '<path fill="none" stroke="currentColor" stroke-width="2.2" d="M14.2 14H21.5A3.65 3.65 0 1 0 20.65 16.35"/>',
  linkedin:
    '<path fill="currentColor" fill-rule="evenodd" d="M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zM6 10h3v8H6zM7.5 5.4a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 1 0 0-3.3zM11 10h2.8v1.2c.6-.9 1.6-1.5 2.9-1.5 2.1 0 3.3 1.3 3.3 3.8V18h-3v-4c0-1.1-.5-1.8-1.5-1.8S14 12.9 14 14v4h-3z"/>',
};

export function iconeDaRede(rede: string): string | undefined {
  return icones[rede.trim().toLowerCase()];
}
