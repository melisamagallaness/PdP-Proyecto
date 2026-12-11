import { Tarea } from "../clases/Tarea.js";
import { EstrategiaOrden } from "./EstrategiaOrden.js";
import { parsearFechaATimestamp } from "../funciones/fechas.js";

/**
 * Estrategia concreta que ordena las tareas de forma ascendente
 * según su fecha de vencimiento (de la más próxima a vencer a la más lejana).
 */

export class OrdenPorVencimiento implements EstrategiaOrden {
    /**
     * Ordena las tareas comparando los timestamps de sus fechas de vencimiento.
     * Las tareas sin fecha de vencimiento quedan ubicadas al final del listado.
     * Método síncrono de instancia (POO, patrón Strategy). Usa sort, un método de orden
     * superior, con un comparador como callback. El comparador es puro con la zona horaria fija. El parser representa las fechas ausentes con Infinity.
     * El ordenamiento es puro bajo esas condiciones. sort modifica solo la copia superficial del arreglo.
     * @param tareas Lista inmutable de tareas a ordenar.
     * @returns Nuevo arreglo ordenado por fecha de vencimiento ascendente.
     */
    ordenar(tareas: readonly Tarea[]): Tarea[] {
        return [...tareas].sort(
            (a, b) => parsearFechaATimestamp(a.vencimiento) - parsearFechaATimestamp(b.vencimiento)
        );
    }
}
