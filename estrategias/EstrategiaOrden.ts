import { Tarea } from "../clases/Tarea.js";

/*Interfaz que define el contrato polimórfico (Patrón Strategy) para las distintas
 * estrategias de ordenamiento de tareas, evitando el uso de sentencias condicionales.
 */

export interface EstrategiaOrden {
    /**
     * Ordena una colección de tareas según un criterio específico sin mutar la lista original.
     * @param tareas Colección de solo lectura de tareas a ordenar.
     * @returns Un nuevo arreglo de tareas ordenado según la estrategia concreta.
     */
    ordenar(tareas: readonly Tarea[]): Tarea[];
}