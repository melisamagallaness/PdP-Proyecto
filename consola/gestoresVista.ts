import { Interface } from "node:readline/promises";
import { Tarea, DatosTarea } from "../clases/Tarea.js";
import { TareaConPrioridad } from "../clases/TareaConPrioridad.js";
import { ESTADOS, DIFICULTADES, PESO_DIFICULTAD, EstadoTarea, DificultadTarea } from "../funciones/constantes.js";
import { esFechaValida } from "../funciones/fechas.js";
import {
    obtenerActivas,
    filtrarPorEstado,
    buscarActivasPorTexto,
    generarEstadisticas
} from "../funciones/estadisticas.js";
import {
    consultarTareasPrioridadAlta,
    consultarTareasVencidas,
    consultarTareasRelacionadas
} from "../funciones/inferencias.js";
import { EstrategiaOrden } from "../estrategias/EstrategiaOrden.js";
import { OrdenPorTitulo } from "../estrategias/OrdenPorTitulo.js";
import { OrdenPorVencimiento } from "../estrategias/OrdenPorVencimiento.js";
import { OrdenPorCreacion } from "../estrategias/OrdenPorCreacion.js";
import { OrdenPorDificultad } from "../estrategias/OrdenPorDificultad.js";
import { pedirDatoValido, pedirOpcionRango } from "./consolaHelpers.js";

const DIFICULTAD_POR_OPCION: Readonly<Record<number, DificultadTarea>> = Object.freeze({
    1: DIFICULTADES.FACIL,
    2: DIFICULTADES.MEDIO,
    3: DIFICULTADES.DIFICIL
});

// POO: el patrón Strategy permite elegir por número un objeto con el mismo método ordenar.
const ESTRATEGIAS_ORDEN: Readonly<Record<number, EstrategiaOrden>> = Object.freeze({
    1: new OrdenPorTitulo(),
    2: new OrdenPorVencimiento(),
    3: new OrdenPorCreacion(),
    4: new OrdenPorDificultad()
});

/**
 * Función asíncrona exportada. Usa un flujo imperativo para pedir datos por pasos y POO
 * para instanciar Tarea o TareaConPrioridad. Es impura por la E/S, el reloj y el ID aleatorio.
 * Los validadores son predicados puros con la zona horaria fija. El spread agrega la tarea a un arreglo nuevo.
 */
export async function flujoCrearTarea(
    rl: Interface,
    tareas: readonly Tarea[]
): Promise<readonly Tarea[]> {
    console.log("\n--- NUEVA TAREA ---");
    const titulo = await pedirDatoValido(
        rl,
        "1. Título (máx 100 caracteres): ",
        (t) => t.trim().length > 0 && t.trim().length <= 100,
        "El título es obligatorio y debe tener hasta 100 caracteres."
    );

    const descInput = await rl.question("2. Descripción [Opcional]: ");
    const descripcion = descInput.trim() === "" ? null : descInput.trim();

    const difOp = await pedirOpcionRango(rl, "3. Dificultad ([1] Fácil / [2] Media / [3] Difícil): ", 1, 3);

    const vencInput = await pedirDatoValido(
        rl,
        "4. Vencimiento (dd/mm/aaaa) [Enter para omitir]: ",
        (v) => v.trim() === "" || esFechaValida(v),
        "Fecha inválida. Use el formato dd/mm/aaaa."
    );

    const esPrioritaria = await pedirOpcionRango(rl, "5. ¿Es tarea prioritaria? ([1] Sí / [2] No): ", 1, 2);

    const datos: DatosTarea = {
        titulo,
        descripcion,
        dificultad: DIFICULTAD_POR_OPCION[difOp],
        vencimiento: vencInput.trim() === "" ? null : vencInput.trim()
    };

    const nueva = esPrioritaria === 1 ? new TareaConPrioridad(datos) : new Tarea(datos);
    console.log(`\nTarea creada con ID: ${nueva.id}`);
    return [...tareas, nueva];
}

/**
 * Función asíncrona exportada e impura por la E/S. Coordina el menú de forma imperativa,
 * aplica filtros currificados del paradigma funcional y usa polimorfismo para ordenar
 * mediante el método de la estrategia elegida.
 */
export async function flujoListarYOrdenar(
    rl: Interface,
    tareas: readonly Tarea[]
): Promise<readonly Tarea[]> {
    const activas = obtenerActivas(tareas);
    if (activas.length === 0) {
        console.log("\nNo hay tareas activas registradas.");
        return tareas;
    }

    console.log("\nFiltrar por: [1] Todas | [2] Pendientes | [3] En Curso | [4] Terminadas");
    const filtroOp = await pedirOpcionRango(rl, "Elija filtro: ", 1, 4);

    const mapaFiltro: Record<number, (t: readonly Tarea[]) => readonly Tarea[]> = {
        2: filtrarPorEstado(ESTADOS.PENDIENTE),
        3: filtrarPorEstado(ESTADOS.EN_CURSO),
        4: filtrarPorEstado(ESTADOS.TERMINADA)
    };
    const filtradas = mapaFiltro[filtroOp] ? mapaFiltro[filtroOp](activas) : activas;

    if (filtradas.length === 0) {
        console.log("\nNo hay tareas en ese estado.");
        return tareas;
    }

    console.log("\nOrdenar por: [1] Título (A-Z) | [2] Vencimiento | [3] Creación | [4] Dificultad");
    const ordenOp = await pedirOpcionRango(rl, "Elija criterio de orden: ", 1, 4);
    const ordenadas = ESTRATEGIAS_ORDEN[ordenOp].ordenar(filtradas);

    return await seleccionarYGestionarLista(rl, ordenadas, tareas);
}

/**
 * Función asíncrona exportada e impura por la E/S. El flujo imperativo delega la búsqueda
 * a una composición funcional pura. Primero pasa el texto y luego aplica el filtro resultante a las tareas.
 */
export async function flujoBuscarTarea(
    rl: Interface,
    tareas: readonly Tarea[]
): Promise<readonly Tarea[]> {
    const query = await rl.question("\nIngrese texto a buscar en título o descripción: ");
    const coincidencias = buscarActivasPorTexto(query)(tareas);

    if (coincidencias.length === 0) {
        console.log("No se encontraron tareas coincidentes.");
        return tareas;
    }

    return await seleccionarYGestionarLista(rl, coincidencias, tareas);
}

/**
 * Función auxiliar asíncrona e impura. Usa forEach, un método de orden superior,
 * con un callback impuro que imprime cada tarea. Después pide una selección y delega la acción.
 */
async function seleccionarYGestionarLista(
    rl: Interface,
    listaVisible: readonly Tarea[],
    todasLasTareas: readonly Tarea[]
): Promise<readonly Tarea[]> {
    console.log("\n--- LISTADO DE TAREAS ---");
    listaVisible.forEach((t, idx) => {
        console.log(`[${idx + 1}] ${t.titulo} | Estado: ${t.estado} | Dif: ${t.dificultad} | Vence: ${t.vencimiento || "N/A"}`);
    });

    const sel = await pedirOpcionRango(rl, "\nSeleccione número para ver/editar/eliminar (0 para volver): ", 0, listaVisible.length);
    if (sel === 0) return todasLasTareas;

    return await gestionarDetalleTarea(rl, listaVisible[sel - 1], todasLasTareas);
}

/**
 * Función auxiliar asíncrona. Usa control imperativo para elegir la acción y métodos del objeto Tarea.
 * Es impura por la E/S. El callback de map que elimina lógicamente también es impuro porque
 * la tarea nueva recibe una fecha de edición del reloj. La consulta de relacionadas es pura.
 */
async function gestionarDetalleTarea(
    rl: Interface,
    tarea: Tarea,
    tareas: readonly Tarea[]
): Promise<readonly Tarea[]> {
    console.log("\n--- DETALLE DE TAREA ---");
    console.log(`ID:             ${tarea.id}`);
    console.log(`Tipo:           ${tarea.tipo}`);
    console.log(`Título:         ${tarea.titulo}`);
    console.log(`Descripción:    ${tarea.descripcion || "(Sin descripción)"}`);
    console.log(`Estado:         ${tarea.estado}`);
    const nivel = PESO_DIFICULTAD[tarea.dificultad] ?? 0;
    const estrellas = "★".repeat(nivel) + "☆".repeat(3 - nivel);
    console.log(`Dificultad:     ${estrellas} ${tarea.dificultad}`);
    console.log(`Vencimiento:    ${tarea.vencimiento || "(Sin fecha)"}`);
    console.log(`Creación:       ${tarea.creacion}`);
    console.log(`Última edición: ${tarea.ultimaEdicion}`);

    console.log("\nOpciones: [1] Editar | [2] Eliminar (Soft Delete) | [3] Ver relacionadas | [0] Volver");
    const accion = await pedirOpcionRango(rl, "Elija acción: ", 0, 3);

    if (accion === 1) return await editarTareaInteractivo(rl, tarea, tareas);
    if (accion === 2) {
        console.log("Tarea marcada como eliminada (Soft Delete).");
        return tareas.map((t) => (t.id === tarea.id ? t.eliminarLogicamente() : t));
    }
    if (accion === 3) {
        const relacionadas = consultarTareasRelacionadas(tareas, tarea);
        console.log(`\nTareas relacionadas (${relacionadas.length}):`);
        relacionadas.forEach((r) => console.log(`- ${r.titulo} (Dif: ${r.dificultad} | Estado: ${r.estado})`));
    }
    return tareas;
}

/**
 * Función auxiliar asíncrona e impura por la E/S y la lectura del reloj en actualizar.
 * Construye los cambios de forma imperativa. El callback puro de map devuelve la tarea ya
 * actualizada o la original. El arreglo recibido se conserva y map devuelve uno nuevo.
 */
async function editarTareaInteractivo(
    rl: Interface,
    tarea: Tarea,
    tareas: readonly Tarea[]
): Promise<readonly Tarea[]> {
    console.log("\n(Presione Enter para mantener el valor actual, o escriba un espacio ' ' para vaciar campos opcionales)");

    const nuevoTitulo = await rl.question(`1. Título [${tarea.titulo}]: `);
    const nuevaDesc = await rl.question(`2. Descripción [${tarea.descripcion || "Sin descripción"}]: `);

    const nuevoEstadoOp = await pedirOpcionRango(
        rl,
        `3. Estado [${tarea.estado}] ([0] Mantener / [1] Pendiente / [2] En Curso / [3] Terminada / [4] Cancelada): `,
        0,
        4
    );
    const mapaEstados: Record<number, EstadoTarea> = {
        1: ESTADOS.PENDIENTE,
        2: ESTADOS.EN_CURSO,
        3: ESTADOS.TERMINADA,
        4: ESTADOS.CANCELADA
    };

    const nuevaDifOp = await pedirOpcionRango(
        rl,
        `4. Dificultad [${tarea.dificultad}] ([0] Mantener / [1] Fácil / [2] Media / [3] Difícil): `,
        0,
        3
    );

    const nuevoVenc = await pedirDatoValido(
        rl,
        `5. Vencimiento [${tarea.vencimiento || "Sin fecha"}] (dd/mm/aaaa): `,
        (v) => v === "" || v === " " || esFechaValida(v),
        "Fecha inválida. Use dd/mm/aaaa."
    );

    const cambios: Partial<DatosTarea> = {};
    if (nuevoTitulo.trim() !== "") cambios.titulo = nuevoTitulo.trim();
    if (nuevaDesc === " ") cambios.descripcion = null;
    else if (nuevaDesc.trim() !== "") cambios.descripcion = nuevaDesc.trim();
    if (nuevoEstadoOp !== 0) cambios.estado = mapaEstados[nuevoEstadoOp];
    if (nuevaDifOp !== 0) cambios.dificultad = DIFICULTAD_POR_OPCION[nuevaDifOp];
    if (nuevoVenc === " ") cambios.vencimiento = null;
    else if (nuevoVenc.trim() !== "") cambios.vencimiento = nuevoVenc.trim();

    const actualizada = tarea.actualizar(cambios);
    console.log(`\nTarea actualizada. Última edición: ${actualizada.ultimaEdicion}`);
    return tareas.map((t) => (t.id === tarea.id ? actualizada : t));
}

/**
 * Procedimiento síncrono exportado (void). Delega el cálculo a una función pura.
 * Es impuro porque imprime los resultados con callbacks de forEach que también hacen salida.
 */
export function mostrarEstadisticasConsola(tareas: readonly Tarea[]): void {
    const stats = generarEstadisticas(tareas);
    console.log("\n--- ESTADÍSTICAS DEL SISTEMA ---");
    console.log(`Total de tareas activas: ${stats.total}`);
    console.log("\nPor Estado:");
    Object.entries(stats.porEstado).forEach(([estado, data]) => {
        console.log(`  - ${estado}: ${data.cantidad} (${data.porcentaje}%)`);
    });
    console.log("\nPor Dificultad:");
    Object.entries(stats.porDificultad).forEach(([dif, data]) => {
        console.log(`  - ${dif}: ${data.cantidad} (${data.porcentaje}%)`);
    });
}

/**
 * Procedimiento síncrono exportado (void) e impuro por la salida y la lectura de Date.now().
 * Usa consultas funcionales sobre reglas de inferencia. Pasar la hora como argumento
 * permite evaluar los vencimientos como una consulta pura con la zona horaria fija.
 */
export function mostrarInferenciasConsola(tareas: readonly Tarea[]): void {
    const altas = consultarTareasPrioridadAlta(tareas);
    const vencidas = consultarTareasVencidas(tareas,Date.now());

    console.log("\n--- INFERENCIAS LÓGICAS ---");
    console.log(`Tareas de Prioridad Alta (${altas.length}):`);
    altas.forEach((t) => console.log(`  * [${t.tipo}] ${t.titulo} (Dif: ${t.dificultad})`));

    console.log(`\nTareas Vencidas (${vencidas.length}):`);
    vencidas.forEach((t) => console.log(`  * ${t.titulo} (Venció el ${t.vencimiento})`));
}
