import { Tarea } from "../clases/Tarea.js";
import { ESTADOS, DIFICULTADES } from "./constantes.js";
import { parsearFechaATimestamp } from "./fechas.js";
import { obtenerActivas, pipe } from "./estadisticas.js";

// --- PROGRAMACIÓN FUNCIONAL (Funciones puras, combinadores y orden superior) ---

export type CriterioTarea = (tarea: Tarea) => boolean;

// Combinadores puros de funciones booleanas
const y = (...criterios: CriterioTarea[]): CriterioTarea =>
    (tarea: Tarea): boolean => criterios.every((fn) => fn(tarea));

const o = (...criterios: CriterioTarea[]): CriterioTarea =>
    (tarea: Tarea): boolean => criterios.some((fn) => fn(tarea));

// 1. Criterios atómicos puros (una función = una responsabilidad)
const noEstaFinalizada: CriterioTarea = (tarea) =>
    tarea.estado !== ESTADOS.TERMINADA && tarea.estado !== ESTADOS.CANCELADA;

const tieneVencimiento: CriterioTarea = (tarea) => Boolean(tarea.vencimiento);

const esDificil: CriterioTarea = (tarea) => tarea.dificultad === DIFICULTADES.DIFICIL;

const esSubclasePrioritaria: CriterioTarea = (tarea) => tarea.tipo === "Prioritaria";

const extraerPalabrasClave = (tarea: Tarea): ReadonlySet<string> =>
    new Set(
        tarea.titulo
            .toLowerCase()
            .split(/\s+/)
            .filter((palabra) => palabra.length > 3)
    );

// 2. Funciones de criterio compuestas (100% puras)

/**
 * Determina si una tarea es de prioridad alta:
 * debe no estar finalizada y ser de subclase Prioritaria o de dificultad Difícil.
 */
export const esPrioridadAlta: CriterioTarea = y(
    noEstaFinalizada,
    o(esSubclasePrioritaria, esDificil)
);

/**
 * Función currificada pura que evalúa si una tarea venció antes del timestamp inyectado.
 */
export const estaVencida = (ahoraTimestamp: number): CriterioTarea =>
    y(
        tieneVencimiento,
        noEstaFinalizada,
        (tarea) => parsearFechaATimestamp(tarea.vencimiento) < ahoraTimestamp
    );

/**
 * Función currificada pura que determina si dos tareas están relacionadas
 * por compartir dificultad o al menos una palabra clave en su título.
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

export const consultarTareasPrioridadAlta = (tareas: readonly Tarea[]): readonly Tarea[] =>
    pipe(
        obtenerActivas,
        (activas) => Object.freeze(activas.filter(esPrioridadAlta))
    )(tareas);

export const consultarTareasVencidas = (
    tareas: readonly Tarea[],
    ahoraTimestamp: number
): readonly Tarea[] =>
    pipe(
        obtenerActivas,
        (activas) => Object.freeze(activas.filter(estaVencida(ahoraTimestamp)))
    )(tareas);

export const consultarTareasRelacionadas = (
    tareas: readonly Tarea[],
    tareaBase: Tarea
): readonly Tarea[] =>
    pipe(
        obtenerActivas,
        (activas) => Object.freeze(activas.filter(sonTareasRelacionadas(tareaBase)))
    )(tareas);