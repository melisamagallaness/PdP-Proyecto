import fs from "node:fs";
import { Tarea, TareaSerializada } from "./Tarea.js";
import { TareaConPrioridad } from "./TareaConPrioridad.js";

/**
 * Clase responsable únicamente de la persistencia de tareas en disco (SRP).
 */
export class RepositorioTareas {
    readonly #rutaArchivo: string;

    constructor(rutaArchivo: string = "tareas.json") {
        this.#rutaArchivo = rutaArchivo;
    }

    /**
     * Lee el archivo JSON e hidrata los objetos del dominio.
     */
    cargar(): Tarea[] {
        try {
            if (!fs.existsSync(this.#rutaArchivo)) return [];
            const contenido = fs.readFileSync(this.#rutaArchivo, "utf-8");
            const datos: unknown = JSON.parse(contenido);
            if (!Array.isArray(datos)) return [];

            return datos.map((item: TareaSerializada) =>
                item.tipo === "Prioritaria"
                    ? new TareaConPrioridad(item)
                    : new Tarea(item)
            );
        } catch {
            return [];
        }
    }

    /**
     * Guarda la colección de tareas en el archivo JSON.
     */
    guardar(tareas: readonly Tarea[]): boolean {
        try {
            const serializadas = tareas.map((t) => t.toJSON());
            fs.writeFileSync(this.#rutaArchivo, JSON.stringify(serializadas, null, 2), "utf-8");
            return true;
        } catch {
            return false;
        }
    }
}