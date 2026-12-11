import { Tarea } from "../clases/Tarea.js";
import { ESTADOS, DIFICULTADES } from "./constantes.js";

// --- PROGRAMACIÓN FUNCIONAL (Funciones puras, composición y orden superior) ---

/**
 * Tipo genérico que representa una función que recibe un argumento de tipo `A` y devuelve un valor de tipo `B`.
 */
export type Fn<A, B> = (arg: A) => B;

/**
 * Combina múltiples funciones unarias en una sola ejecutandolas de izquierda a derecha mediante composición funcional.
 * El resultado de cada función se pasa como argumento de entrada a la siguiente.
 *
 * @param fns Secuencia de funciones a componer.
 * @returns Una nueva función compuesta que aplica todas las transformaciones en orden.
 */
export const pipe = <T>(...fns: Array<Fn<T, T>>): Fn<T, T> =>
    (valor: T): T => fns.reduce((acc, fn) => fn(acc), valor);

/**
 * Filtra las tareas que no fueron eliminadas lógicamente (`eliminada === false`),
 * sin mutar la colección original. Funcion pura.
 *
 * @param tareas Colección inmutable de tareas.
 * @returns Nuevo arreglo congelado únicamente con las tareas activas.
 */
export const obtenerActivas = (tareas: readonly Tarea[]): readonly Tarea[] =>
    Object.freeze(tareas.filter((t) => !t.eliminada));

/**
 * Función de orden superior (currificada) que genera un filtro de tareas según su estado.
 *
 * @param estado Estado por el cual se desea filtrar.
 * @returns Función pura que recibe una lista de tareas y devuelve solo las que coinciden con el estado.
 */
export const filtrarPorEstado = (estado: string) =>
    (tareas: readonly Tarea[]): readonly Tarea[] =>
        Object.freeze(tareas.filter((t) => t.estado === estado));

/**
 * Función de orden superior (currificada) que filtra tareas buscando una subcadena
 * (sin distinguir mayúsculas/minúsculas) dentro de su título o descripción.
 *
 * @param texto Texto o palabra clave a buscar.
 * @returns Función pura que recibe una lista de tareas y devuelve las coincidencias.
 */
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

/**
 * Consulta compuesta mediante `pipe` que obtiene primero las tareas activas
 * y luego aplica el filtro de búsqueda por texto.
 *
 * @param texto Texto a buscar en título o descripción.
 * @returns Función pura que recibe todas las tareas y retorna las activas coincidentes.
 */
export const buscarActivasPorTexto = (texto: string) =>
    pipe(obtenerActivas, filtrarPorTexto(texto));

/**
 * Guarda la cantidad de tareas de una categoría y qué porcentaje del total representan.
 */
export interface MetricaCategoria {
    readonly cantidad: number;
    readonly porcentaje: number;
}

/**
 * Estructura inmutable con el resumen estadístico completo de las tareas activas activas.
 */
export interface EstadisticasTareas {
    readonly total: number;
    readonly porEstado: Readonly<Record<string, MetricaCategoria>>;
    readonly porDificultad: Readonly<Record<string, MetricaCategoria>>;
}

/**
 * Función auxiliar pura que calcula la cantidad de tareas de cada categoría y calcula su porcentaje.
 * utilizando funciones de orden superior (`reduce` y `filter`) sin bucles imperativos.
 *
 * @param tareas Lista de tareas sobre la cual calcular las métricas.
 * @param categorias Diccionario de categorías válidas a evaluar.
 * @param extractor Función que extrae de cada tarea el atributo a agrupar.
 * @returns Mapa con la cantidad y el porcentaje (redondeado a 2 decimales) por cada categoría.
 */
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
 * Calcula las estadísticas globales del sistema (total, desglose por estado y por dificultad)
 * considerando exclusivamente las tareas activas.
 *
 * @param tareas Colección completa de tareas del repositorio.
 * @returns Objeto inmutable con el total de tareas activas y sus métricas porcentuales.
 */
export const generarEstadisticas = (tareas: readonly Tarea[]): EstadisticasTareas => {
    const activas = obtenerActivas(tareas);
    return Object.freeze({
        total: activas.length,
        porEstado: calcularDesglose(activas, ESTADOS, (t) => t.estado),
        porDificultad: calcularDesglose(activas, DIFICULTADES, (t) => t.dificultad)
    });
};