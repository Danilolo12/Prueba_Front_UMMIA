import type { OA } from "./oa";

export type OAListProps = {
    items: OA[];
    loading: boolean;
    initialLoading: boolean;
    error: string | null;
    hasMore: boolean;
    onLoadMore: () => void;
    onRetry: () => void;
};

export type OARowProps = {
    item: OA;
    index: number;
};

export type ErrorStateProps = {
    error: string;
    onRetry: () => void;
};
