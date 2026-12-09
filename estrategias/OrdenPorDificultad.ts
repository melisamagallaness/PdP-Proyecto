import { Tarea } from "../clases/Tarea.js";
import { EstrategiaOrden } from "./EstrategiaOrden.js";
import { PESO_DIFICULTAD } from "../funciones/constantes.js";

export class OrdenPorDificultad implements EstrategiaOrden {
    ordenar(tareas: readonly Tarea[]): Tarea[] {
        return [...tareas].sort(
            (a, b) => (PESO_DIFICULTAD[a.dificultad] || 0) - (PESO_DIFICULTAD[b.dificultad] || 0)
        );
    }
}