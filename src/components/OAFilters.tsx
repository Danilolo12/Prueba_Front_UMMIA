import { memo } from "react";
import type { OAFiltersPanelProps } from "../types/oaFilters";

function OAFiltersInner({
    filters,
    asignaturas,
    niveles,
    onFilterChange,
    totalResults,
    totalActive,
}: OAFiltersPanelProps) {
    const hasActiveFilters = filters.asignatura !== "" || filters.nivel !== "";

    const clearFilters = () => {
        onFilterChange({ asignatura: "", nivel: "" });
    };

    return (
        <div className="bg-surface-800/40 backdrop-blur-sm border border-surface-700/40 rounded-2xl p-5 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                {[
                    {
                        id: "asignatura" as const,
                        label: "Asignatura",
                        value: filters.asignatura,
                        options: asignaturas,
                        placeholder: "Todas las asignaturas",
                    },
                    {
                        id: "nivel" as const,
                        label: "Nivel",
                        value: filters.nivel,
                        options: niveles,
                        placeholder: "Todos los niveles",
                    },
                ].map((config) => (
                    <div key={config.id} className="flex-1 min-w-0">
                        <label
                            htmlFor={`filter-${config.id}`}
                            className="block text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2"
                        >
                            {config.label}
                        </label>
                        <select
                            id={`filter-${config.id}`}
                            value={config.value}
                            onChange={(e) => onFilterChange({ [config.id]: e.target.value })}
                            className="
                                w-full bg-surface-900/60 border border-surface-600/40 rounded-xl
                                px-4 py-2.5 text-sm text-surface-200
                                focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500/60
                                transition-all duration-200 appearance-none cursor-pointer
                            "
                        >
                            <option value="">{config.placeholder}</option>
                            {config.options.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                    </div>
                ))}


                {hasActiveFilters && (
                    <button
                        onClick={clearFilters}
                        className="
                            px-4 py-2.5 rounded-xl text-sm font-medium
                            bg-surface-700/50 text-surface-300 hover:bg-surface-600/50 hover:text-surface-100
                            border border-surface-600/30 transition-all duration-200 cursor-pointer
                            whitespace-nowrap
                        "
                    >
                        Limpiar filtros
                    </button>
                )}
            </div>


            <div className="mt-3 flex items-center gap-2 text-xs text-surface-500">
                <span>
                    Mostrando {totalResults} de {totalActive} objetivos activos
                </span>
                {hasActiveFilters && (
                    <span className="px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-400 font-medium">
                        Filtrado
                    </span>
                )}
            </div>
        </div>
    );
}

export const OAFiltersPanel = memo(OAFiltersInner);
