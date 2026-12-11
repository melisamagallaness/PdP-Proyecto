import crypto from "node:crypto";
import { ESTADOS, DIFICULTADES, EstadoTarea, DificultadTarea, TipoTarea } from "../funciones/constantes.js";
import { obtenerFechaHoraActual } from "../funciones/fechas.js";

/** Contrato de TypeScript para los datos de entrada del constructor. */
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

/** Contrato de TypeScript para el objeto plano que devuelve toJSON. */
export interface TareaSerializada extends Required<Omit<DatosTarea, "ultimaEdicion">> {
    tipo: TipoTarea;
    ultimaEdicion: string;
    prioridad?: string;
}

/**
 * Entidad del dominio (POO). Encapsula su estado en campos privados de solo lectura.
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

    /**
     * Constructor síncrono. Valida y normaliza los datos e inicializa la instancia de
     * forma imperativa. Si faltan el ID o la fecha de creación, depende respectivamente
     * de la aleatoriedad o del reloj, por lo que en esos casos es impuro.
     * @param datos Datos de la tarea. Los campos omitidos toman sus valores por defecto.
     * @throws Si el título está vacío o contiene solo espacios.
     */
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

    // Getters síncronos y puros. Exponen valores primitivos sin modificar la instancia.
    get id(): string | number { return this.#id; }
    get titulo(): string { return this.#titulo; }
    get descripcion(): string | null { return this.#descripcion; }
    get estado(): EstadoTarea { return this.#estado; }
    get dificultad(): DificultadTarea { return this.#dificultad; }
    get vencimiento(): string | null { return this.#vencimiento; }
    get creacion(): string { return this.#creacion; }
    get ultimaEdicion(): string { return this.#ultimaEdicion; }
    get eliminada(): boolean { return this.#eliminada; }
    // Getter puro y polimórfico. La clase derivada redefine el tipo.
    get tipo(): TipoTarea { return "Normal"; }

    /**
     * Devuelve una nueva instancia actualizada con la fecha de última edición renovada.
     * Método síncrono de instancia. Combina la instancia serializada y los cambios
     * con spread, conservando el objeto original. Es impuro porque consulta el reloj.
     * @param cambios Campos que se reemplazarán en la tarea.
     * @returns Una nueva tarea con los cambios y la fecha de edición actualizada.
     * @throws Si el título resultante está vacío o contiene solo espacios.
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
     * Método síncrono de instancia. Delega en actualizar de forma polimórfica
     * y devuelve una nueva tarea. Es impuro por la lectura indirecta del reloj.
     * @returns Una nueva tarea marcada como eliminada.
     */
    eliminarLogicamente(): Tarea {
        return this.actualizar({ eliminada: true });
    }

    /**
     * Serializa la entidad a objeto plano para persistencia JSON.
     * Método síncrono y puro en estas clases. Transforma el estado en un objeto nuevo
     * y obtiene el tipo mediante el getter polimórfico.
     * @returns Los datos de la tarea en un objeto plano.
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
