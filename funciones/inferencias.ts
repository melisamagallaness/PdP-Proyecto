import { Tarea } from "../clases/Tarea.js";
import { ESTADOS, DIFICULTADES } from "./constantes.js";
import { parsearFechaATimestamp } from "./fechas.js";
import { obtenerActivas, pipe } from "./estadisticas.js";

// --- PROGRAMACIÓN FUNCIONAL (Funciones puras, combinadores y orden superior) ---

/**
 * Predicado funcional que evalúa una condición booleana(True o false) sobre una tarea.
 */
export type CriterioTarea = (tarea: Tarea) => boolean;

/**
 * Combinador lógico puro (conjunción / AND) de orden superior.
 * Devuelve un nuevo predicado que es verdadero solo si todos los criterios se cumplen.
 *
 * @param criterios Lista de predicados `CriterioTarea` a evaluar.
 * @returns Predicado compuesto que retorna `true` si todos los criterios son verdaderos.
 */
const y = (...criterios: CriterioTarea[]): CriterioTarea =>
    (tarea: Tarea): boolean => criterios.every((fn) => fn(tarea));

/**
 * Combinador lógico puro (disyunción / OR) de orden superior.
 * Devuelve un nuevo predicado que es verdadero si al menos uno de los criterios se cumple.
 *
 * @param criterios Lista de predicados `CriterioTarea` a evaluar.
 * @returns Predicado compuesto que retorna `true` si algún criterio es verdadero.
 */
const o = (...criterios: CriterioTarea[]): CriterioTarea =>
    (tarea: Tarea): boolean => criterios.some((fn) => fn(tarea));


// 1. Criterios atómicos puros (una función = una responsabilidad)

/**
 * Verifica que la tarea no esté en estado `"Terminada"` ni `"Cancelada"`.
 *
 * @param tarea Tarea a evaluar.
 * @returns `true` si la tarea sigue abierta; `false` si ya finalizó.
 */
const noEstaFinalizada: CriterioTarea = (tarea) =>
    tarea.estado !== ESTADOS.TERMINADA && tarea.estado !== ESTADOS.CANCELADA;

/**
 * Verifica si la tarea posee una fecha de vencimiento asignada.
 *
 * @param tarea Tarea a evaluar.
 * @returns `true` si tiene fecha de vencimiento; `false` si es `null`.
 */
const tieneVencimiento: CriterioTarea = (tarea) => Boolean(tarea.vencimiento);

/**
 * Verifica si la tarea tiene dificultad `"Difícil"`.
 *
 * @param tarea Tarea a evaluar.
 * @returns `true` si su dificultad es `"Difícil"`.
 */
const esDificil: CriterioTarea = (tarea) => tarea.dificultad === DIFICULTADES.DIFICIL;

/**
 * Verifica si la tarea pertenece a la subclase `"Prioritaria"`.
 *
 * @param tarea Tarea a evaluar.
 * @returns `true` si su tipo es `"Prioritaria"`.
 */
const esSubclasePrioritaria: CriterioTarea = (tarea) => tarea.tipo === "Prioritaria";

/**
 * Extrae un conjunto (`ReadonlySet`) de palabras clave en minúsculas
 * a partir del título de una tarea, descartando palabras cortas de 3 o menos caracteres.
 *
 * @param tarea Tarea de la cual extraer palabras clave.
 * @returns Conjunto inmutable de palabras significativas del título.
 */
const extraerPalabrasClave = (tarea: Tarea): ReadonlySet<string> =>
    new Set(
        tarea.titulo
            .toLowerCase()
            .split(/\s+/)
            .filter((palabra) => palabra.length > 3)
    );

// 2. Funciones de criterio compuestas (100% puras)

/**
 * Predicado compuesto que determina si una tarea es de prioridad alta:
 * debe no estar finalizada y además ser de tipo `"Prioritaria"` o tener dificultad `"Difícil"`.
 *
 * @param tarea Tarea a evaluar.
 * @returns `true` si cumple las condiciones de prioridad alta.
 */
export const esPrioridadAlta: CriterioTarea = y(
    noEstaFinalizada,
    o(esSubclasePrioritaria, esDificil)
);

/**
 * Función currificada pura que evalúa si una tarea se encuentra vencida
 * respecto a un timestamp de referencia inyectado por parámetro (evitando efectos secundarios).
 *
 * @param ahoraTimestamp Marca de tiempo de referencia en milisegundos.
 * @returns Predicado `CriterioTarea` que retorna `true` si la tarea tiene vencimiento,
 * no está finalizada y su fecha límite es anterior a `ahoraTimestamp`.
 */
export const estaVencida = (ahoraTimestamp: number): CriterioTarea =>
    y(
        tieneVencimiento,
        noEstaFinalizada,
        (tarea) => parsearFechaATimestamp(tarea.vencimiento) < ahoraTimestamp
    );

/**
 * Función currificada pura que determina si dos tareas distintas están relacionadas,
 * ya sea por compartir el mismo nivel de dificultad o al menos una palabra clave en su título.
 *
 * @param tareaBase Tarea de referencia contra la cual comparar.
 * @returns Predicado `CriterioTarea` que retorna `true` si la tarea candidata está relacionada.
 */
export const sonTareasRelacionadas = (tareaBase: Tarea): CriterioTarea =>
    (candidata) => {
        if (tareaBase.id === candidata.id) return false;
        if (tareaBase.dificultad === candidata.dificultad) return true;

        const palabrasBase = extraerPalabrasClave(tareaBase);
        const palabrasCandidata = extraerPalabrasClave(candidata);
        return [...palabrasBase].some((palabra) => palabrasCandidata.has(palabra));
    };

// 3. Consultas puras mediante composición (pipe + filter)

/**
 * Obtiene el listado inmutable de todas las tareas activas consideradas de prioridad alta.
 *
 * @param tareas Colección completa de tareas del sistema.
 * @returns Nuevo arreglo congelado con las tareas activas de prioridad alta.
 */
export const consultarTareasPrioridadAlta = (tareas: readonly Tarea[]): readonly Tarea[] =>
    pipe(
        obtenerActivas,
        (activas) => Object.freeze(activas.filter(esPrioridadAlta))
    )(tareas);

/**
 * Obtiene el listado inmutable de todas las tareas activas que ya superaron su fecha de vencimiento.
 *
 * @param tareas Colección completa de tareas del sistema.
 * @param ahoraTimestamp Timestamp actual en milisegundos inyectado desde el exterior.
 * @returns Nuevo arreglo congelado con las tareas activas vencidas.
 */
export const consultarTareasVencidas = (
    tareas: readonly Tarea[],
    ahoraTimestamp: number
): readonly Tarea[] =>
    pipe(
        obtenerActivas,
        (activas) => Object.freeze(activas.filter(estaVencida(ahoraTimestamp)))
    )(tareas);

/**
 * Obtiene el listado inmutable de todas las tareas activas relacionadas con una tarea dada.
 *
 * @param tareas Colección completa de tareas del sistema.
 * @param tareaBase Tarea de referencia para buscar relaciones.
 * @returns Nuevo arreglo congelado con las tareas activas relacionadas.
 */
export const consultarTareasRelacionadas = (
    tareas: readonly Tarea[],
    tareaBase: Tarea
): readonly Tarea[] =>
    pipe(
        obtenerActivas,
        (activas) => Object.freeze(activas.filter(sonTareasRelacionadas(tareaBase)))
    )(tareas);
