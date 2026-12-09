import { Tarea, DatosTarea, TareaSerializada } from "./Tarea.js";
import { TipoTarea } from "../funciones/constantes.js";
import { obtenerFechaHoraActual } from "../funciones/fechas.js";

export interface DatosTareaPrioritaria extends DatosTarea {
    prioridad?: string;
}

/**
 * Especialización de Tarea mediante herencia y polimorfismo.
 */
export class TareaConPrioridad extends Tarea {
    readonly #prioridad: string;

    constructor(datos: DatosTareaPrioritaria) {
        super(datos);
        this.#prioridad = datos.prioridad || "Alta";
    }

    get prioridad(): string { return this.#prioridad; }
    override get tipo(): TipoTarea { return "Prioritaria"; }

    /**
     * Sobreescritura de actualizar manteniendo la clase derivada.
     */
    override actualizar(cambios: Partial<DatosTareaPrioritaria>): TareaConPrioridad {
        return new TareaConPrioridad({
            ...this.toJSON(),
            ...cambios,
            ultimaEdicion: obtenerFechaHoraActual()
        });
    }

    override toJSON(): TareaSerializada {
        return {
            ...super.toJSON(),
            prioridad: this.#prioridad
        };
    }
}