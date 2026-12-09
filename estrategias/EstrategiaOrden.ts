import { Tarea } from "../clases/Tarea.js";

export interface EstrategiaOrden {
    ordenar(tareas: readonly Tarea[]): Tarea[];
}