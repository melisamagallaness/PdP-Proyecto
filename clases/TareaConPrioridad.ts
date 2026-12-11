import { Tarea, DatosTarea, TareaSerializada } from "./Tarea.js";
import { TipoTarea } from "../funciones/constantes.js";
import { obtenerFechaHoraActual } from "../funciones/fechas.js";

/** Extiende el contrato de entrada para admitir una prioridad opcional. */
export interface DatosTareaPrioritaria extends DatosTarea {
    prioridad?: string;
}

/**
 * Especialización de Tarea mediante herencia y polimorfismo.
 */
export class TareaConPrioridad extends Tarea {
    readonly #prioridad: string;

    /**
     * Constructor síncrono de la subclase (POO). Delega en super la inicialización
     * de los campos comunes y asigna la prioridad. Es impuro si super genera
     * un ID aleatorio o lee el reloj para completar la fecha de creación.
     * @param datos Datos de la tarea y prioridad opcional, cuyo valor por defecto es Alta.
     * @throws Si el título está vacío o contiene solo espacios.
     */
    constructor(datos: DatosTareaPrioritaria) {
        super(datos);
        this.#prioridad = datos.prioridad || "Alta";
    }

    // Getters síncronos y puros. tipo sobrescribe el getter de la clase base.
    get prioridad(): string { return this.#prioridad; }
    override get tipo(): TipoTarea { return "Prioritaria"; }

    /**
     * Sobreescritura de actualizar manteniendo la clase derivada.
     * Método síncrono y polimórfico. Devuelve una instancia nueva que conserva
     * la prioridad salvo que se indique un cambio. Es impuro porque consulta el reloj.
     * @param cambios Campos que se reemplazarán, incluida la prioridad si se proporciona.
     * @returns Una nueva tarea prioritaria con la fecha de edición actualizada.
     * @throws Si el título resultante está vacío o contiene solo espacios.
     */
    override actualizar(cambios: Partial<DatosTareaPrioritaria>): TareaConPrioridad {
        return new TareaConPrioridad({
            ...this.toJSON(),
            ...cambios,
            ultimaEdicion: obtenerFechaHoraActual()
        });
    }

    /**
     * Método síncrono y puro. Reutiliza la serialización de la clase base
     * y añade la prioridad a un objeto nuevo mediante spread.
     * @returns Los datos de la tarea junto con su prioridad.
     */
    override toJSON(): TareaSerializada {
        return {
            ...super.toJSON(),
            prioridad: this.#prioridad
        };
    }
}
