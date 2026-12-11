import { Tarea } from "../clases/Tarea.js";

/**
 * POO y patrón Strategy. La interfaz define un contrato polimórfico para que
 * los consumidores puedan intercambiar criterios con la misma llamada a ordenar.
 */

export interface EstrategiaOrden {
    /**
     * Ordena una colección de tareas según un criterio específico sin mutar la lista original.
     * La firma declara un método síncrono. La pureza depende de cada implementación.
     * @param tareas Colección de solo lectura de tareas a ordenar.
     * @returns Un nuevo arreglo de tareas ordenado según la estrategia concreta.
     */
    ordenar(tareas: readonly Tarea[]): Tarea[];
}
