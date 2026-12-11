import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { Tarea } from "./clases/Tarea.js";
import { RepositorioTareas } from "./clases/RepositorioTareas.js";
import { pedirOpcionRango } from "./consola/consolaHelpers.js";
import {
    flujoCrearTarea,
    flujoListarYOrdenar,
    flujoBuscarTarea,
    mostrarEstadisticasConsola,
    mostrarInferenciasConsola
} from "./consola/gestoresVista.js";

/**
 * Punto de entrada principal del sistema (Programación Estructurada).
 */
async function main(): Promise<void> {
    const repositorio = new RepositorioTareas("tareas.json");
    let tareas: readonly Tarea[];
    try {
        tareas = repositorio.cargar();
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
        return;
    }
    const rl = readline.createInterface({ input, output });

    console.log(`\nSistema iniciado. ${tareas.length} registros cargados desde tareas.json.`);

    let opcion = -1;
    while (opcion !== 0) {
        console.log("\n=== MENÚ PRINCIPAL ===");
        console.log("[1] Ver / Ordenar / Gestionar tareas");
        console.log("[2] Buscar tarea por texto");
        console.log("[3] Agregar nueva tarea");
        console.log("[4] Ver estadísticas");
        console.log("[5] Ver inferencias (Prioridad alta y Vencidas)");
        console.log("[0] Guardar y salir");

        opcion = await pedirOpcionRango(rl, "Seleccione una opción: ", 0, 5);

        if (opcion === 1) {
            tareas = await flujoListarYOrdenar(rl, tareas);
        } else if (opcion === 2) {
            tareas = await flujoBuscarTarea(rl, tareas);
        } else if (opcion === 3) {
            tareas = await flujoCrearTarea(rl, tareas);
        } else if (opcion === 4) {
            mostrarEstadisticasConsola(tareas);
        } else if (opcion === 5) {
            mostrarInferenciasConsola(tareas);
        }

        if (opcion <= 3 && !repositorio.guardar(tareas)) {
            console.error("\nNo se pudo guardar en tareas.json. Los cambios siguen en memoria. Podés reintentar con [0] Guardar y salir.");
            opcion = -1;
        }
    }

    console.log("\nDatos guardados en tareas.json. ¡Hasta luego!");
    rl.close();
}

main();
