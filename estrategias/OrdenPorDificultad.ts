import { Tarea } from "../clases/Tarea.js";
import { EstrategiaOrden } from "./EstrategiaOrden.js";
import { PESO_DIFICULTAD } from "../funciones/constantes.js";

/**
 * Estrategia concreta que ordena las tareas de forma ascendente
 * según su nivel de dificultad (Fácil -> Medio -> Difícil).
 */

export class OrdenPorDificultad implements EstrategiaOrden {
    /**
     * Ordena las tareas utilizando el peso numérico asociado a cada nivel de dificultad.
     * @param tareas Lista inmutable de tareas a ordenar.
     * @returns Nuevo arreglo ordenado de menor a mayor dificultad.
     */
    ordenar(tareas: readonly Tarea[]): Tarea[] {
        return [...tareas].sort(
            (a, b) => (PESO_DIFICULTAD[a.dificultad] || 0) - (PESO_DIFICULTAD[b.dificultad] || 0)
        );
    }
}