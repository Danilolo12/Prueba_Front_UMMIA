import { useState, useCallback, useMemo, useRef } from "react";
import { listOA, createOA } from "../mocks/mockOA";
import type { OA, OAFilters, CreateOAInput } from "../types/oa";
import { getLatestActiveByCode, getUniqueValues } from "../utils/oaUtils";
import { OPTIMISTIC_ID_PREFIX } from "../constants";

type UseOAState = {
    rawItems: OA[];
    nextToken: string | null;
    loading: boolean;
    error: string | null;
    initialLoading: boolean;
    filters: OAFilters;
};

const INITIAL_STATE: UseOAState = {
    rawItems: [],
    nextToken: "PAGE_1",
    loading: false,
    error: null,
    initialLoading: true,
    filters: { asignatura: "", nivel: "" },
};

export function useOA(pais: string) {
    const [state, setState] = useState<UseOAState>(INITIAL_STATE);

    const fetchIdRef = useRef(0);

    const fetchInitial = useCallback(async () => {
        fetchIdRef.current += 1;
        const fetchId = fetchIdRef.current;

        setState({
            ...INITIAL_STATE,
            loading: true,
            initialLoading: true,
        });

        try {
            const result = await listOA(pais, null);

            if (fetchId !== fetchIdRef.current) return;

            setState((prev) => ({
                ...prev,
                rawItems: result.items,
                nextToken: result.nextToken,
                loading: false,
                initialLoading: false,
                error: null,
            }));
        } catch (err) {
            if (fetchId !== fetchIdRef.current) return;

            setState((prev) => ({
                ...prev,
                loading: false,
                initialLoading: false,
                error: err instanceof Error ? err.message : "Error al cargar los datos",
            }));
        }
    }, [pais]);

    
    const loadMore = useCallback(async () => {
        if (!state.nextToken || state.loading) return;

        fetchIdRef.current += 1;
        const fetchId = fetchIdRef.current;

        setState((prev) => ({ ...prev, loading: true, error: null }));

        try {
            const result = await listOA(pais, state.nextToken);

            if (fetchId !== fetchIdRef.current) return;

            setState((prev) => ({
                ...prev,
                rawItems: [...prev.rawItems, ...result.items],
                nextToken: result.nextToken,
                loading: false,
                error: null,
            }));
        } catch (err) {
            if (fetchId !== fetchIdRef.current) return;

            setState((prev) => ({
                ...prev,
                loading: false,
                error: err instanceof Error ? err.message : "Error al cargar mas datos",
            }));
        }
    }, [pais, state.nextToken, state.loading]);

    
    const setFilters = useCallback((newFilters: Partial<OAFilters>) => {
        setState((prev) => ({
            ...prev,
            filters: { ...prev.filters, ...newFilters },
        }));
    }, []);

    
    const addOA = useCallback(
        async (input: CreateOAInput): Promise<OA> => {
            const optimisticId = `${OPTIMISTIC_ID_PREFIX}${Date.now()}`;
            const sameCodeItems = state.rawItems.filter(
                (item) => item.codigo === input.codigo && item.pais === input.pais
            );
            const nextVersion = sameCodeItems.length
                ? Math.max(...sameCodeItems.map((item) => item.version)) + 1
                : 1;

            const optimisticOA: OA = {
                id: optimisticId,
                codigo: input.codigo,
                descripcion: input.descripcion,
                nivel: input.nivel,
                asignatura: input.asignatura,
                pais: input.pais,
                estado: input.estado ?? "ACTIVO",
                version: nextVersion,
                updatedAt: new Date().toISOString(),
                createdBy: input.createdBy ?? `user_${input.pais.toLowerCase()}`,
            };

            const previousItems = state.rawItems;

            setState((prev) => ({
                ...prev,
                rawItems: [optimisticOA, ...prev.rawItems],
                error: null,
            }));

            try {
                const created = await createOA(input);

                setState((prev) => ({
                    ...prev,
                    rawItems: prev.rawItems.map((item) =>
                        item.id === optimisticId ? created : item
                    ),
                }));

                return created;
            } catch (err) {
                setState((prev) => ({
                    ...prev,
                    rawItems: previousItems,
                    error:
                        err instanceof Error ? err.message : "Error al crear el objetivo",
                }));

                throw err;
            }
        },
        [state.rawItems]
    );

    const activeItems = useMemo(
        () => getLatestActiveByCode(state.rawItems),
        [state.rawItems]
    );

    const filteredItems = useMemo(() => {
        let result = activeItems;

        if (state.filters.asignatura) {
            result = result.filter(
                (item) => item.asignatura === state.filters.asignatura
            );
        }

        if (state.filters.nivel) {
            result = result.filter((item) => item.nivel === state.filters.nivel);
        }

        return result;
    }, [activeItems, state.filters]);

    const filterOptions = useMemo(
        () => ({
            asignaturas: getUniqueValues(activeItems, "asignatura"),
            niveles: getUniqueValues(activeItems, "nivel"),
        }),
        [activeItems]
    );

    const hasMore = state.nextToken !== null;

    return {
        items: filteredItems,
        totalActive: activeItems.length,
        filterOptions,

        loading: state.loading,
        initialLoading: state.initialLoading,
        error: state.error,
        hasMore,
        filters: state.filters,

        fetchInitial,
        loadMore,
        setFilters,
        addOA,
    } as const;
}

export type UseOAReturn = ReturnType<typeof useOA>;
