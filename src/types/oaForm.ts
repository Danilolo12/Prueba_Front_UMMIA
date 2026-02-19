import type { CreateOAInput, OAEstado } from "./oa";

export type OAFormProps = {
    pais: string;
    onSubmit: (input: CreateOAInput) => Promise<unknown>;
    onSuccess: () => void;
    onError: (message: string) => void;
};

export type OAFormData = {
    codigo: string;
    descripcion: string;
    nivel: string;
    asignatura: string;
    estado: OAEstado;
};

export type OAFormErrors = Partial<Record<keyof OAFormData, string>>;
