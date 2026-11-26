import type { Fantasia } from "../tipos";
import Abertura from "./Abertura.astro";
import { cartaz } from "./cartaz";
import Moldura from "./Moldura.astro";
import Sobre from "./Sobre.astro";

export const fantasia: Fantasia = { nome: "lisa", artes: [], Moldura, Abertura, Sobre, cartaz };
