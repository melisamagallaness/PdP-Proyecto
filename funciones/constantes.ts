export type EstadoTarea = "Pendiente" | "En Curso" | "Terminada" | "Cancelada";
export type DificultadTarea = "Fácil" | "Medio" | "Difícil";
export type TipoTarea = "Normal" | "Prioritaria";

export const ESTADOS = Object.freeze({
    PENDIENTE: "Pendiente" as EstadoTarea,
    EN_CURSO: "En Curso" as EstadoTarea,
    TERMINADA: "Terminada" as EstadoTarea,
    CANCELADA: "Cancelada" as EstadoTarea
});

export const DIFICULTADES = Object.freeze({
    FACIL: "Fácil" as DificultadTarea,
    MEDIO: "Medio" as DificultadTarea,
    DIFICIL: "Difícil" as DificultadTarea
});

export const PESO_DIFICULTAD: Readonly<Record<DificultadTarea, number>> = Object.freeze({
    "Fácil": 1,
    "Medio": 2,
    "Difícil": 3
});