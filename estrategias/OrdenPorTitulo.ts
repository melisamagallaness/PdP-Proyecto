import { Tarea } from "../clases/Tarea.js";
import { EstrategiaOrden } from "./EstrategiaOrden.js";

/**
 * Estrategia concreta que ordena las tareas alfabéticamente
 * de forma ascendente (A - Z) según su título.
 */

export class OrdenPorTitulo implements EstrategiaOrden {
    /**
     * Ordena las tareas comparando sus títulos con soporte para caracteres locales.
     * Método síncrono de instancia (POO, patrón Strategy). Usa sort, un método de orden
     * superior, con un comparador como callback. El comparador es puro con la configuración regional fija, ya que localeCompare usa la del entorno.
     * El ordenamiento es puro bajo esas condiciones. sort modifica solo la copia superficial del arreglo.
     * @param tareas Lista inmutable de tareas a ordenar.
     * @returns Nuevo arreglo ordenado alfabéticamente por título ascendente.
     */
    ordenar(tareas: readonly Tarea[]): Tarea[] {
        return [...tareas].sort((a, b) => a.titulo.localeCompare(b.titulo));
    }
}
