import crypto from "node:crypto";
import { ESTADOS, DIFICULTADES, EstadoTarea, DificultadTarea, TipoTarea } from "../funciones/constantes.js";
import { obtenerFechaHoraActual } from "../funciones/fechas.js";

export interface DatosTarea {
    id?: string | number;
    titulo: string;
    descripcion?: string | null;
    estado?: EstadoTarea;
    dificultad?: DificultadTarea;
    vencimiento?: string | null;
    creacion?: string;
    ultimaEdicion?: string | null;
    eliminada?: boolean;
}

export interface TareaSerializada extends Required<Omit<DatosTarea, "ultimaEdicion">> {
    tipo: TipoTarea;
    ultimaEdicion: string;
    prioridad?: string;
}

/**
 * Representa una tarea base dentro del sistema (Programación Orientada a Objetos).
 */
export class Tarea {
    readonly #id: string | number;
    readonly #titulo: string;
    readonly #descripcion: string | null;
    readonly #estado: EstadoTarea;
    readonly #dificultad: DificultadTarea;
    readonly #vencimiento: string | null;
    readonly #creacion: string;
    readonly #ultimaEdicion: string;
    readonly #eliminada: boolean;

    constructor({
        id = crypto.randomUUID(),
        titulo,
        descripcion = null,
        estado = ESTADOS.PENDIENTE,
        dificultad = DIFICULTADES.FACIL,
        vencimiento = null,
        creacion = obtenerFechaHoraActual(),
        ultimaEdicion = null,
        eliminada = false
    }: DatosTarea) {
        if (!titulo || titulo.trim() === "") {
            throw new Error("El título de la tarea es obligatorio.");
        }
        this.#id = id;
        this.#titulo = titulo.trim().slice(0, 100);
        this.#descripcion = descripcion ? descripcion.trim().slice(0, 500) : null;
        this.#estado = estado;
        this.#dificultad = dificultad;
        this.#vencimiento = vencimiento;
        this.#creacion = creacion;
        this.#ultimaEdicion = ultimaEdicion || creacion;
        this.#eliminada = Boolean(eliminada);
    }

    get id(): string | number { return this.#id; }
    get titulo(): string { return this.#titulo; }
    get descripcion(): string | null { return this.#descripcion; }
    get estado(): EstadoTarea { return this.#estado; }
    get dificultad(): DificultadTarea { return this.#dificultad; }
    get vencimiento(): string | null { return this.#vencimiento; }
    get creacion(): string { return this.#creacion; }
    get ultimaEdicion(): string { return this.#ultimaEdicion; }
    get eliminada(): boolean { return this.#eliminada; }
    get tipo(): TipoTarea { return "Normal"; }

    /**
     * Devuelve una nueva instancia actualizada con la fecha de última edición renovada.
     */
    actualizar(cambios: Partial<DatosTarea>): Tarea {
        return new Tarea({
            ...this.toJSON(),
            ...cambios,
            ultimaEdicion: obtenerFechaHoraActual()
        });
    }

    /**
     * Realiza una eliminación lógica (Soft Delete) marcando eliminada = true.
     */
    eliminarLogicamente(): Tarea {
        return this.actualizar({ eliminada: true });
    }

    /**
     * Serializa la entidad a objeto plano para persistencia JSON.
     */
    toJSON(): TareaSerializada {
        return {
            tipo: this.tipo,
            id: this.#id,
            titulo: this.#titulo,
            descripcion: this.#descripcion,
            estado: this.#estado,
            dificultad: this.#dificultad,
            vencimiento: this.#vencimiento,
            creacion: this.#creacion,
            ultimaEdicion: this.#ultimaEdicion,
            eliminada: this.#eliminada
        };
    }
}