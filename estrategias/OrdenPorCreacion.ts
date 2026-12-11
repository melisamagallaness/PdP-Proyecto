import { Tarea } from "../clases/Tarea.js";
import { EstrategiaOrden } from "./EstrategiaOrden.js";
import { parsearFechaATimestamp } from "../funciones/fechas.js";

/**Estrategia concreta que ordena las tareas de forma ascendente según su fecha y hora de creación (de la más antigua a la más reciente).*/

export class OrdenPorCreacion implements EstrategiaOrden {
    /**
     * Ordena las tareas comparando los timestamps de sus fechas de creación.
     * @param tareas Lista inmutable de tareas a ordenar.
     * @returns Nuevo arreglo ordenado cronológicamente por fecha de creación ascendente.
     */
    ordenar(tareas: readonly Tarea[]): Tarea[] {
        return [...tareas].sort(
            (a, b) => parsearFechaATimestamp(a.creacion) - parsearFechaATimestamp(b.creacion)
        );
    }
}