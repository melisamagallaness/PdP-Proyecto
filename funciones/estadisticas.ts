import { Tarea } from "../clases/Tarea.js";
import { ESTADOS, DIFICULTADES } from "./constantes.js";

// --- PROGRAMACIÓN FUNCIONAL (Funciones puras, composición y orden superior) ---

export type Fn<A, B> = (arg: A) => B;

export const pipe = <T>(...fns: Array<Fn<T, T>>): Fn<T, T> =>
    (valor: T): T => fns.reduce((acc, fn) => fn(acc), valor);

export const obtenerActivas = (tareas: readonly Tarea[]): readonly Tarea[] =>
    Object.freeze(tareas.filter((t) => !t.eliminada));

export const filtrarPorEstado = (estado: string) =>
    (tareas: readonly Tarea[]): readonly Tarea[] =>
        Object.freeze(tareas.filter((t) => t.estado === estado));

export const filtrarPorTexto = (texto: string) =>
    (tareas: readonly Tarea[]): readonly Tarea[] => {
        const q = texto.toLowerCase().trim();
        return Object.freeze(
            tareas.filter(
                (t) =>
                    t.titulo.toLowerCase().includes(q) ||
                    (t.descripcion !== null && t.descripcion.toLowerCase().includes(q))
            )
        );
    };

export const buscarActivasPorTexto = (texto: string) =>
    pipe(obtenerActivas, filtrarPorTexto(texto));

export interface MetricaCategoria {
    readonly cantidad: number;
    readonly porcentaje: number;
}

export interface EstadisticasTareas {
    readonly total: number;
    readonly porEstado: Readonly<Record<string, MetricaCategoria>>;
    readonly porDificultad: Readonly<Record<string, MetricaCategoria>>;
}

const calcularDesglose = (
    tareas: readonly Tarea[],
    categorias: Readonly<Record<string, string>>,
    extractor: (t: Tarea) => string
): Readonly<Record<string, MetricaCategoria>> => {
    const total = tareas.length;
    return Object.values(categorias).reduce<Record<string, MetricaCategoria>>((acc, categoria) => {
        const cantidad = tareas.filter((t) => extractor(t) === categoria).length;
        const porcentaje = total === 0 ? 0 : Number(((cantidad / total) * 100).toFixed(2));
        return { ...acc, [categoria]: { cantidad, porcentaje } };
    }, {});
};

/**
 * Calcula estadísticas globales sobre las tareas activas.
 */
export const generarEstadisticas = (tareas: readonly Tarea[]): EstadisticasTareas => {
    const activas = obtenerActivas(tareas);
    return Object.freeze({
        total: activas.length,
        porEstado: calcularDesglose(activas, ESTADOS, (t) => t.estado),
        porDificultad: calcularDesglose(activas, DIFICULTADES, (t) => t.dificultad)
    });
};