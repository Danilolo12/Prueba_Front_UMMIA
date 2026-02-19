import type { OA } from "../types/oa";

export function getLatestActiveByCode(items: OA[]): OA[] {
    const map = new Map<string, OA>();

    for (const item of items) {
        if (item.estado !== "ACTIVO") continue;

        const existing = map.get(item.codigo);
        if (!existing || item.version > existing.version) {
            map.set(item.codigo, item);
        }
    }

    return Array.from(map.values());
}

export function getUniqueValues(items: OA[], field: keyof OA): string[] {
    const set = new Set<string>();
    for (const item of items) {
        const value = String(item[field]);
        if (value) set.add(value);
    }
    return Array.from(set).sort();
}

export function isValidCodigo(codigo: string): boolean {
    return /^[A-Z]{2,4}-[A-Z0-9]{1,3}-\d{2}$/.test(codigo);
}
