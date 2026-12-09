import { Tarea } from "../clases/Tarea.js";
import { ESTADOS, DIFICULTADES } from "./constantes.js";
import { parsearFechaATimestamp } from "./fechas.js";

// --- PROGRAMACIÓN LÓGICA (Predicados atómicos y reglas declarativas) ---

export type PredicadoTarea = (tarea: Tarea) => boolean;

// 1. Predicados atómicos (un predicado = una idea)
const estaActiva: PredicadoTarea = (tarea) => !tarea.eliminada;

const noEstaFinalizada: PredicadoTarea = (tarea) =>
    tarea.estado !== ESTADOS.TERMINADA && tarea.estado !== ESTADOS.CANCELADA;

const tieneVencimiento: PredicadoTarea = (tarea) => Boolean(tarea.vencimiento);

const esDificil: PredicadoTarea = (tarea) => tarea.dificultad === DIFICULTADES.DIFICIL;

const esSubclasePrioritaria: PredicadoTarea = (tarea) => tarea.tipo === "Prioritaria";

const extraerPalabrasClave = (tarea: Tarea): Set<string> =>
    new Set(
        tarea.titulo
            .toLowerCase()
            .split(/\s+/)
            .filter((palabra) => palabra.length > 3)
    );

// 2. Reglas de inferencia (cláusulas ordenadas de la más restrictiva a la menos restrictiva)

/**
 * Regla: Una tarea es de prioridad alta si está activa, no finalizada,
 * y es de tipo Prioritaria o de dificultad Difícil.
 */
export const esPrioridadAlta: PredicadoTarea = (tarea) =>
    estaActiva(tarea) &&
    noEstaFinalizada(tarea) &&
    (esSubclasePrioritaria(tarea) || esDificil(tarea));

/**
 * Regla: Una tarea está vencida si está activa, tiene vencimiento,
 * no está finalizada y su fecha es anterior al momento actual.
 */
export const estaVencida = (ahoraTimestamp: number): PredicadoTarea =>
    (tarea) =>
        estaActiva(tarea) &&
        tieneVencimiento(tarea) &&
        noEstaFinalizada(tarea) &&
        parsearFechaATimestamp(tarea.vencimiento) < ahoraTimestamp;

/**
 * Regla: Dos tareas están relacionadas si son distintas, ambas están activas,
 * y comparten dificultad o al menos una palabra clave en su título.
 */
export const sonTareasRelacionadas = (tareaBase: Tarea): PredicadoTarea =>
    (candidata) => {
        if (tareaBase.id === candidata.id || !estaActiva(candidata)) return false;
        if (tareaBase.dificultad === candidata.dificultad) return true;

        const palabrasBase = extraerPalabrasClave(tareaBase);
        const palabrasCandidata = extraerPalabrasClave(candidata);
        return [...palabrasBase].some((palabra) => palabrasCandidata.has(palabra));
    };

// 3. Consultas

export const consultarTareasPrioridadAlta = (tareas: readonly Tarea[]): readonly Tarea[] =>
    Object.freeze(tareas.filter(esPrioridadAlta));

export const consultarTareasVencidas = (
    tareas: readonly Tarea[],
    ahoraTimestamp: number = Date.now()
): readonly Tarea[] =>
    Object.freeze(tareas.filter(estaVencida(ahoraTimestamp)));

export const consultarTareasRelacionadas = (
    tareas: readonly Tarea[],
    tareaBase: Tarea
): readonly Tarea[] =>
    Object.freeze(tareas.filter(sonTareasRelacionadas(tareaBase)));