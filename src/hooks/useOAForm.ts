import { useState, useCallback } from "react";
import type { OAFormData, OAFormErrors, OAFormProps } from "../types/oaForm";
import { isValidCodigo } from "../utils/oaUtils";
import { DESCRIPCION_MAX_LENGTH, DESCRIPCION_MIN_LENGTH } from "../constants";

const INITIAL_FORM: OAFormData = {
    codigo: "",
    descripcion: "",
    nivel: "",
    asignatura: "",
    estado: "ACTIVO",
};

function validate(form: OAFormData): OAFormErrors {
    const errors: OAFormErrors = {};

    if (!form.codigo.trim()) {
        errors.codigo = "El codigo es obligatorio";
    } else if (!isValidCodigo(form.codigo.trim())) {
        errors.codigo = "Formato invalido. Ejemplo: MAT-1B-01";
    }

    if (!form.descripcion.trim()) {
        errors.descripcion = "La descripcion es obligatoria";
    } else if (form.descripcion.trim().length < DESCRIPCION_MIN_LENGTH) {
        errors.descripcion = `Minimo ${DESCRIPCION_MIN_LENGTH} caracteres`;
    } else if (form.descripcion.trim().length > DESCRIPCION_MAX_LENGTH) {
        errors.descripcion = `Maximo ${DESCRIPCION_MAX_LENGTH} caracteres`;
    }

    if (!form.nivel) {
        errors.nivel = "Selecciona un nivel";
    }

    if (!form.asignatura) {
        errors.asignatura = "Selecciona una asignatura";
    }

    return errors;
}

export function useOAForm({ pais, onSubmit, onSuccess, onError }: OAFormProps) {
    const [form, setForm] = useState<OAFormData>(INITIAL_FORM);
    const [errors, setErrors] = useState<OAFormErrors>({});
    const [submitting, setSubmitting] = useState(false);
    const [touched, setTouched] = useState<Set<string>>(new Set());

    const updateField = useCallback(
        <K extends keyof OAFormData>(field: K, value: OAFormData[K]) => {
            setForm((prev) => ({ ...prev, [field]: value }));
            setTouched((prev) => new Set(prev).add(field));

            setErrors((prev) => {
                if (!prev[field]) return prev;
                const next = { ...prev };
                delete next[field];
                return next;
            });
        },
        []
    );

    const handleBlur = useCallback(
        (field: keyof OAFormData) => {
            setTouched((prev) => new Set(prev).add(field));
            const fieldErrors = validate(form);
            if (fieldErrors[field]) {
                setErrors((prev) => ({ ...prev, [field]: fieldErrors[field] }));
            }
        },
        [form]
    );

    const handleSubmit = useCallback(
        async (e: React.FormEvent) => {
            e.preventDefault();

            const validationErrors = validate(form);
            if (Object.keys(validationErrors).length > 0) {
                setErrors(validationErrors);
                setTouched(new Set(Object.keys(form)));
                return;
            }

            setSubmitting(true);
            setErrors({});

            try {
                await onSubmit({
                    codigo: form.codigo.trim().toUpperCase(),
                    descripcion: form.descripcion.trim(),
                    nivel: form.nivel,
                    asignatura: form.asignatura,
                    pais,
                    estado: form.estado,
                });

                onSuccess();
                setForm(INITIAL_FORM);
                setTouched(new Set());
            } catch (err) {
                onError(
                    err instanceof Error ? err.message : "Error al crear el objetivo"
                );
            } finally {
                setSubmitting(false);
            }
        },
        [form, pais, onSubmit, onSuccess, onError]
    );

    const getFieldClasses = useCallback(
        (field: keyof OAFormData) => {
            const hasError = touched.has(field) && errors[field];
            return `
                w-full bg-surface-900/60 border rounded-xl px-4 py-2.5 text-sm text-surface-200
                focus:outline-none focus:ring-2 transition-all duration-200 appearance-none
                ${hasError
                    ? "border-red-500/60 focus:ring-red-500/30 focus:border-red-500/60"
                    : "border-surface-600/40 focus:ring-primary-500/40 focus:border-primary-500/60"
                }
            `;
        },
        [touched, errors]
    );

    const hasFieldError = useCallback(
        (field: keyof OAFormData): boolean => {
            return touched.has(field) && !!errors[field];
        },
        [touched, errors]
    );

    return {
        form,
        errors,
        submitting,
        touched,
        updateField,
        handleBlur,
        handleSubmit,
        getFieldClasses,
        hasFieldError,
    } as const;
}

export type UseOAFormReturn = ReturnType<typeof useOAForm>;
