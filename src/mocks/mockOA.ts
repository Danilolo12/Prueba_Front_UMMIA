import data from './mockOA.json';

export type OAEstado = "ACTIVO" | "INACTIVO";

export type OA = {
  id: string;
  codigo: string;
  descripcion: string;
  nivel: string;
  asignatura: string;
  pais: string;
  estado: OAEstado;
  version: number;
  updatedAt: string;
  createdBy: string;
};

export type ListOAResult = {
  items: OA[];
  nextToken: string | null;
};

export type CreateOAInput = {
  codigo: string;
  descripcion: string;
  nivel: string;
  asignatura: string;
  pais: string;

  estado?: OAEstado;
  createdBy?: string;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const PAGES = data.pages as Record<string, ListOAResult>;

let store: OA[] = [...PAGES.PAGE_1.items, ...PAGES.PAGE_2.items] as OA[];

export async function listOA(pais: string, nextToken: string | null = "PAGE_1"): Promise<ListOAResult> {
  await sleep(450);

  const token = nextToken ?? "PAGE_1";
  const page = PAGES[token];

  if (!page) {

    throw new Error("Invalid nextToken");
  }

  const items = page.items.filter((x: any) => x.pais === pais) as OA[];
  return { items, nextToken: page.nextToken };
}

export async function createOA(input: CreateOAInput): Promise<OA> {
  await sleep(350);

  const now = new Date().toISOString();
  const createdBy = input.createdBy ?? `user_${input.pais.toLowerCase()}`;
  const estado = input.estado ?? "ACTIVO";

  const sameCode = store.filter((x) => x.pais === input.pais && x.codigo === input.codigo);
  const nextVersion = sameCode.length ? Math.max(...sameCode.map((x) => x.version)) + 1 : 1;

  const oa: OA = {
    id: `${input.codigo.toLowerCase()}-v${nextVersion}`,
    codigo: input.codigo,
    descripcion: input.descripcion,
    nivel: input.nivel,
    asignatura: input.asignatura,
    pais: input.pais,
    estado,
    version: nextVersion,
    updatedAt: now,
    createdBy,
  };

  store = [oa, ...store];

  return oa;
}

export function resetMockStore() {
  store = [...PAGES.PAGE_1.items, ...PAGES.PAGE_2.items] as OA[];
}
