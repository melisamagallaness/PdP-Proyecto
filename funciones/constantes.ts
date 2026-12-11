/**
 * Los estados que puede tener una tarea.
 */
export type EstadoTarea = "Pendiente" | "En Curso" | "Terminada" | "Cancelada";

/**
 * Los niveles de dificultad que puede tener una tarea.
 */
export type DificultadTarea = "Fácil" | "Medio" | "Difícil";

/**
 * Los tipos de tarea que existen.
 */
export type TipoTarea = "Normal" | "Prioritaria";

/**
 * Lista fija de estados válidos para cada tarea.
 * Se usa para no escribir los textos a mano en cada archivo y evitar errores de tipeo.
 */
export const ESTADOS = Object.freeze({
    PENDIENTE: "Pendiente" as EstadoTarea,
    EN_CURSO: "En Curso" as EstadoTarea,
    TERMINADA: "Terminada" as EstadoTarea,
    CANCELADA: "Cancelada" as EstadoTarea
});

/**
 * Lista fija de dificultades. No se puede modificar.
 */
export const DIFICULTADES = Object.freeze({
    FACIL: "Fácil" as DificultadTarea,
    MEDIO: "Medio" as DificultadTarea,
    DIFICIL: "Difícil" as DificultadTarea
});

/**
 * Le asigna un número a cada dificultad (1 = fácil, 3 = difícil)
 * para poder compararlas y ordenar las tareas.
 */
export const PESO_DIFICULTAD: Readonly<Record<DificultadTarea, number>> = Object.freeze({
    "Fácil": 1,
    "Medio": 2,
    "Difícil": 3
});