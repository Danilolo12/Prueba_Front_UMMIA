import { memo } from "react";
import type { OAListProps, OARowProps, ErrorStateProps } from "../types/oaList";
import { StatusBadge } from "./StatusBadge";
import { OPTIMISTIC_ID_PREFIX } from "../constants";

function LoadingSkeleton() {
    return (
        <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
                <div
                    key={i}
                    className="animate-shimmer h-16 rounded-xl"
                    style={{ animationDelay: `${i * 0.15}s` }}
                />
            ))}
        </div>
    );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-surface-800/60 flex items-center justify-center mb-4">
                <span className="text-2xl text-surface-500">0</span>
            </div>
            <h3 className="text-lg font-semibold text-surface-300 mb-1">
                Sin resultados
            </h3>
            <p className="text-sm text-surface-500 text-center max-w-xs">
                No se encontraron objetivos de aprendizaje activos. Intenta ajustar los
                filtros o crear uno nuevo.
            </p>
        </div>
    );
}

function ErrorState({ error, onRetry }: ErrorStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mb-4">
                <span className="text-xl text-red-400">!</span>
            </div>
            <h3 className="text-lg font-semibold text-red-300 mb-1">
                Error al cargar
            </h3>
            <p className="text-sm text-surface-400 text-center max-w-xs mb-4">
                {error}
            </p>
            <button
                onClick={onRetry}
                className="
                    px-5 py-2.5 rounded-xl text-sm font-medium cursor-pointer
                    bg-red-500/15 text-red-300 hover:bg-red-500/25
                    border border-red-500/30 transition-all duration-200
                "
            >
                Reintentar
            </button>
        </div>
    );
}

const OARow = memo(function OARow({ item, index }: OARowProps) {
    const isOptimistic = item.id.startsWith(OPTIMISTIC_ID_PREFIX);

    return (
        <tr
            className={`
                border-b border-surface-700/30 hover:bg-surface-700/20 transition-colors duration-150
                animate-fade-in
                ${isOptimistic ? "opacity-60" : ""}
            `}
            style={{ animationDelay: `${index * 0.03}s` }}
        >
            <td className="px-5 py-4">
                <span className="font-mono text-sm font-semibold text-primary-400">
                    {item.codigo}
                </span>
            </td>
            <td className="px-5 py-4">
                <span className="text-sm text-surface-200">{item.descripcion}</span>
                {isOptimistic && (
                    <span className="ml-2 text-xs text-surface-500 italic">
                        Guardando...
                    </span>
                )}
            </td>
            <td className="px-5 py-4">
                <span className="text-sm text-surface-300">{item.asignatura}</span>
            </td>
            <td className="px-5 py-4">
                <span className="inline-flex px-2.5 py-1 rounded-lg bg-surface-700/40 text-xs font-semibold text-surface-300">
                    {item.nivel}
                </span>
            </td>
            <td className="px-5 py-4">
                <StatusBadge estado={item.estado} />
            </td>
            <td className="px-5 py-4">
                <span className="text-xs text-surface-500 font-mono">
                    v{item.version}
                </span>
            </td>
            <td className="px-5 py-4">
                <span className="text-xs text-surface-500">
                    {new Date(item.updatedAt).toLocaleDateString("es-CL", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                    })}
                </span>
            </td>
        </tr>
    );
});

function OAListInner({
    items,
    loading,
    initialLoading,
    error,
    hasMore,
    onLoadMore,
    onRetry,
}: OAListProps) {
    if (initialLoading) {
        return (
            <div className="bg-surface-800/40 backdrop-blur-sm border border-surface-700/40 rounded-2xl p-6">
                <LoadingSkeleton />
            </div>
        );
    }

    if (error && items.length === 0) {
        return (
            <div className="bg-surface-800/40 backdrop-blur-sm border border-surface-700/40 rounded-2xl">
                <ErrorState error={error} onRetry={onRetry} />
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="bg-surface-800/40 backdrop-blur-sm border border-surface-700/40 rounded-2xl">
                <EmptyState />
            </div>
        );
    }

    return (
        <div className="bg-surface-800/40 backdrop-blur-sm border border-surface-700/40 rounded-2xl overflow-hidden animate-fade-in">
            
            {error && (
                <div className="px-5 py-3 bg-red-500/10 border-b border-red-500/20 text-sm text-red-300 flex items-center justify-between">
                    <span>{error}</span>
                    <button
                        onClick={onRetry}
                        className="text-red-400 hover:text-red-200 underline text-xs font-medium cursor-pointer"
                    >
                        Reintentar
                    </button>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-surface-700/50 bg-surface-900/30">
                            {[
                                "Codigo",
                                "Descripcion",
                                "Asignatura",
                                "Nivel",
                                "Estado",
                                "Version",
                                "Actualizado",
                            ].map((headerText) => (
                                <th
                                    key={headerText}
                                    className="px-5 py-3.5 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider"
                                >
                                    {headerText}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, index) => (
                            <OARow key={item.id} item={item} index={index} />
                        ))}
                    </tbody>
                </table>
            </div>

            
            <div className="px-5 py-4 border-t border-surface-700/30 flex items-center justify-center">
                {hasMore ? (
                    <button
                        onClick={onLoadMore}
                        disabled={loading}
                        className="
                            px-6 py-2.5 rounded-xl text-sm font-semibold cursor-pointer
                            bg-primary-600/15 text-primary-300 hover:bg-primary-600/25
                            border border-primary-500/30 hover:border-primary-500/50
                            transition-all duration-200
                            disabled:opacity-40 disabled:cursor-not-allowed
                            flex items-center gap-2
                        "
                    >
                        {loading ? (
                            <>
                                <span className="w-4 h-4 border-2 border-primary-400/30 border-t-primary-400 rounded-full animate-spin" />
                                Cargando...
                            </>
                        ) : (
                            "Cargar mas"
                        )}
                    </button>
                ) : (
                    <span className="text-xs text-surface-500">
                        Todos los registros cargados
                    </span>
                )}
            </div>
        </div>
    );
}

export const OAList = memo(OAListInner);
