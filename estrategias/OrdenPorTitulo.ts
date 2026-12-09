import { Tarea } from "../clases/Tarea.js";
import { EstrategiaOrden } from "./EstrategiaOrden.js";

export class OrdenPorTitulo implements EstrategiaOrden {
    ordenar(tareas: readonly Tarea[]): Tarea[] {
        return [...tareas].sort((a, b) => a.titulo.localeCompare(b.titulo));
    }
}