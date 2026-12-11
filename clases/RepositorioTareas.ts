import fs from "node:fs";
import { Tarea } from "./Tarea.js";
import { TareaConPrioridad } from "./TareaConPrioridad.js";
import { DIFICULTADES, ESTADOS } from "../funciones/constantes.js";

/**
 * Clase responsable únicamente de la persistencia de tareas en disco (SRP).
 * Aplica encapsulamiento (POO) al guardar la ruta en un campo privado de solo lectura.
 */
export class RepositorioTareas {
    readonly #rutaArchivo: string;

    /**
     * Constructor síncrono que configura la persistencia sin realizar E/S.
     * @param rutaArchivo Ruta al JSON de tareas. Por defecto es tareas.json.
     */
    constructor(rutaArchivo: string = "tareas.json") {
        this.#rutaArchivo = rutaArchivo;
    }

    /**
     * Lee el archivo JSON e hidrata los objetos del dominio.
     * Método síncrono e impuro. Usa control imperativo para leer y validar el contenido
     * del archivo. Delega la transformación a map, un método de orden superior cuyo
     * callback elige el constructor según el tipo y puede activar sus valores por defecto.
     * @returns Las tareas reconstruidas o un arreglo vacío si el archivo no existe.
     * @throws Si falla la lectura, el JSON es inválido o contiene registros inválidos o IDs duplicados.
     */
    cargar(): Tarea[] {
        let contenido: string;
        try {
            contenido = fs.readFileSync(this.#rutaArchivo, "utf-8");
        } catch (error) {
            if (error instanceof Error && "code" in error && error.code === "ENOENT") return [];
            throw new Error(`No se pudo leer "${this.#rutaArchivo}".`, { cause: error });
        }

        let datos: unknown;
        try {
            datos = JSON.parse(contenido);
        } catch (error) {
            throw new Error(`El archivo "${this.#rutaArchivo}" no contiene JSON válido.`, { cause: error });
        }
        if (!Array.isArray(datos)) {
            throw new Error(`El archivo "${this.#rutaArchivo}" debe contener una lista de tareas.`);
        }

        const tareas = datos.map((item, indice) => {
            if (
                item === null || typeof item !== "object" || Array.isArray(item) ||
                typeof item.titulo !== "string" || item.titulo.trim() === "" ||
                (item.id !== undefined && typeof item.id !== "string" && typeof item.id !== "number") ||
                (item.tipo !== undefined && item.tipo !== "Normal" && item.tipo !== "Prioritaria") ||
                (item.estado !== undefined && !Object.values(ESTADOS).includes(item.estado)) ||
                (item.dificultad !== undefined && !Object.values(DIFICULTADES).includes(item.dificultad)) ||
                (item.descripcion != null && typeof item.descripcion !== "string") ||
                (item.vencimiento != null && typeof item.vencimiento !== "string") ||
                (item.creacion !== undefined && typeof item.creacion !== "string") ||
                (item.ultimaEdicion != null && typeof item.ultimaEdicion !== "string") ||
                (item.eliminada !== undefined && typeof item.eliminada !== "boolean") ||
                (item.prioridad !== undefined && typeof item.prioridad !== "string")
            ) {
                throw new Error(`El registro ${indice + 1} de "${this.#rutaArchivo}" contiene datos inválidos.`);
            }
            return item.tipo === "Prioritaria" ? new TareaConPrioridad(item) : new Tarea(item);
        });

        const ids = new Set<Tarea["id"]>();
        for (const tarea of tareas) {
            if (ids.has(tarea.id)) {
                throw new Error(`El archivo "${this.#rutaArchivo}" contiene el ID duplicado ${JSON.stringify(tarea.id)}.`);
            }
            ids.add(tarea.id);
        }
        return tareas;
    }

    /**
     * Guarda la colección de tareas en el archivo JSON.
     * Método síncrono e impuro por la escritura en disco. Usa map con un callback
     * que llama de forma polimórfica a toJSON, puro en las clases del dominio.
     * @param tareas Colección de tareas que se serializará.
     * @returns true si se escribió el archivo o false si falló la operación.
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
