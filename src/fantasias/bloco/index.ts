import type { Fantasia } from "../tipos";
import Abertura from "./Abertura.astro";
import { artes } from "./artes";
import { cartaz } from "./cartaz";
import Moldura from "./Moldura.astro";
import Perdido from "./Perdido.astro";
import Sobre from "./Sobre.astro";

export const fantasia: Fantasia = { nome: "bloco", artes, Moldura, Abertura, Sobre, Perdido, cartaz };
