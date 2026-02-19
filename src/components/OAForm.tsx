import { memo } from "react";
import type { OAEstado } from "../types/oa";
import type { OAFormProps } from "../types/oaForm";
import { useOAForm } from "../hooks/useOAForm";
import { NIVELES, ASIGNATURAS, DESCRIPCION_MAX_LENGTH } from "../constants";

function OAFormInner(props: OAFormProps) {
    const {
        form,
        errors,
        submitting,
        updateField,
        handleBlur,
        handleSubmit,
        getFieldClasses,
        hasFieldError,
    } = useOAForm(props);

    return (
        <div className="bg-surface-800/40 backdrop-blur-sm border border-surface-700/40 rounded-2xl p-6 animate-slide-up">
            <h2 className="text-lg font-bold text-surface-100 mb-5">
                Nuevo Objetivo de Aprendizaje
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>

                <div>
                    <label
                        htmlFor="form-codigo"
                        className="block text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2"
                    >
                        Codigo *
                    </label>
                    <input
                        id="form-codigo"
                        type="text"
                        value={form.codigo}
                        onChange={(e) => updateField("codigo", e.target.value.toUpperCase())}
                        onBlur={() => handleBlur("codigo")}
                        placeholder="MAT-1B-01"
                        className={getFieldClasses("codigo")}
                        disabled={submitting}
                        autoComplete="off"
                    />
                    {hasFieldError("codigo") && (
                        <p className="mt-1.5 text-xs text-red-400">{errors.codigo}</p>
                    )}
                </div>


                <div>
                    <label
                        htmlFor="form-descripcion"
                        className="block text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2"
                    >
                        Descripcion *
                    </label>
                    <textarea
                        id="form-descripcion"
                        value={form.descripcion}
                        onChange={(e) => updateField("descripcion", e.target.value)}
                        onBlur={() => handleBlur("descripcion")}
                        placeholder="Describe el objetivo de aprendizaje..."
                        rows={3}
                        className={`${getFieldClasses("descripcion")} resize-none`}
                        disabled={submitting}
                    />
                    <div className="flex justify-between mt-1.5">
                        {hasFieldError("descripcion") ? (
                            <p className="text-xs text-red-400">{errors.descripcion}</p>
                        ) : (
                            <span />
                        )}
                        <span className="text-xs text-surface-500">
                            {form.descripcion.length}/{DESCRIPCION_MAX_LENGTH}
                        </span>
                    </div>
                </div>


                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                        {
                            id: "nivel" as const,
                            label: "Nivel",
                            value: form.nivel,
                            options: NIVELES,
                            placeholder: "Seleccionar nivel",
                        },
                        {
                            id: "asignatura" as const,
                            label: "Asignatura",
                            value: form.asignatura,
                            options: ASIGNATURAS,
                            placeholder: "Seleccionar asignatura",
                        },
                    ].map((config) => (
                        <div key={config.id}>
                            <label
                                htmlFor={`form-${config.id}`}
                                className="block text-xs font-semibold text-surface-400 uppercase tracking-wider mb-2"
                            >
                                {config.label} *
                            </label>
                            <select
                                id={`form-${config.id}`}
                                value={config.value}
                                onChange={(e) => updateField(config.id, e.target.value)}
                                onBlur={() => handleBlur(config.id)}
                                className={`${getFieldClasses(config.id)} cursor-pointer`}
                                disabled={submitting}
                            >
                                <option value="">{config.placeholder}</option>
                                {config.options.map((opt) => (
                                    <option key={opt} value={opt}>
                                        {opt}
                                    </option>
                                ))}
                            </select>
                            {hasFieldError(config.id) && (
                                <p className="mt-1.5 text-xs text-red-400">{errors[config.id]}</p>
                            )}
                        </div>
                    ))}
                </div>


                <div>
                    <label className="block text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3">
                        Estado
                    </label>
                    <div className="flex gap-3">
                        {(["ACTIVO", "INACTIVO"] as OAEstado[]).map((estado) => (
                            <button
                                key={estado}
                                type="button"
                                onClick={() => updateField("estado", estado)}
                                disabled={submitting}
                                className={`
                                    flex-1 px-4 py-2.5 rounded-xl text-sm font-medium cursor-pointer
                                    border transition-all duration-200
                                    ${form.estado === estado
                                        ? estado === "ACTIVO"
                                            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                                            : "bg-red-500/15 border-red-500/40 text-red-300"
                                        : "bg-surface-800/50 border-surface-600/30 text-surface-400 hover:bg-surface-700/50"
                                    }
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                `}
                            >
                                {estado}
                            </button>
                        ))}
                    </div>
                </div>


                <div className="pt-1">
                    <span className="text-xs text-surface-500">
                        Se creara para el pais:{" "}
                        <strong className="text-surface-300">{props.pais}</strong>
                    </span>
                </div>


                <button
                    type="submit"
                    disabled={submitting}
                    className="
                        w-full py-3 rounded-xl text-sm font-bold cursor-pointer
                        bg-gradient-to-r from-primary-600 to-primary-500
                        hover:from-primary-500 hover:to-primary-400
                        text-white shadow-lg shadow-primary-500/20
                        transition-all duration-200
                        disabled:opacity-50 disabled:cursor-not-allowed
                        flex items-center justify-center gap-2
                    "
                >
                    {submitting ? (
                        <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Creando...
                        </>
                    ) : (
                        "Crear Objetivo de Aprendizaje"
                    )}
                </button>
            </form>
        </div>
    );
}

export const OAForm = memo(OAFormInner);
