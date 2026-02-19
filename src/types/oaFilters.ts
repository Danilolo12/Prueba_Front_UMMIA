import type { OAFilters } from "./oa";

export type OAFiltersPanelProps = {
    filters: OAFilters;
    asignaturas: string[];
    niveles: string[];
    onFilterChange: (filters: Partial<OAFilters>) => void;
    totalResults: number;
    totalActive: number;
};
