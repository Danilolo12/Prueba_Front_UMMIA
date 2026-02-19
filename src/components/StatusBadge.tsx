import { memo } from "react";
import type { StatusBadgeProps } from "../types/statusBadge";

function StatusBadgeInner({ estado }: StatusBadgeProps) {
    const isActive = estado === "ACTIVO";

    return (
        <span
            className={`
                inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                tracking-wide uppercase transition-colors duration-200
                ${isActive
                    ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30"
                    : "bg-red-500/15 text-red-400 ring-1 ring-red-500/30"
                }
            `}
        >
            <span
                className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-emerald-400" : "bg-red-400"}`}
            />
            {estado}
        </span>
    );
}

export const StatusBadge = memo(StatusBadgeInner);
