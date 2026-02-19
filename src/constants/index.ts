import type { Country } from "../types/countrySelector";

export const COUNTRIES: Country[] = [
    { code: "CL", name: "Chile", flag: "" },
    { code: "CO", name: "Colombia", flag: "" },
] as const;

export const NIVELES: string[] = [
    "1B", "2B", "3B", "4B",
    "1M", "2M", "3M", "4M",
] as const;

export const ASIGNATURAS: string[] = [
    "Matematica",
    "Lenguaje",
    "Ciencias",
    "Historia",
    "Ingles",
    "Artes",
    "Musica",
    "Educacion Fisica",
] as const;

export const TOAST_DURATION = 4000;

export const TOAST_EXIT_ANIMATION_MS = 300;

export const OPTIMISTIC_ID_PREFIX = "__optimistic_";

export const DESCRIPCION_MAX_LENGTH = 200;

export const DESCRIPCION_MIN_LENGTH = 5;
