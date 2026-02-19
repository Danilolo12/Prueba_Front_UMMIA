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

export type OAFilters = {
    asignatura: string;
    nivel: string;
};
