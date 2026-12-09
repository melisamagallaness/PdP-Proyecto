import { Tarea } from "../clases/Tarea.js";
import { EstrategiaOrden } from "./EstrategiaOrden.js";
import { parsearFechaATimestamp } from "../funciones/fechas.js";

export class OrdenPorCreacion implements EstrategiaOrden {
    ordenar(tareas: readonly Tarea[]): Tarea[] {
        return [...tareas].sort(
            (a, b) => parsearFechaATimestamp(a.creacion) - parsearFechaATimestamp(b.creacion)
        );
    }
}