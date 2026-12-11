import { Interface } from "node:readline/promises";

/**
 * Función asíncrona de orden superior porque recibe un predicado validador.
 * Usa un bucle y variables locales (paradigma imperativo). Es impura porque lee
 * por consola y puede imprimir errores. Devuelve la entrada aceptada.
 */
export async function pedirDatoValido(
    rl: Interface,
    mensaje: string,
    validador: (entrada: string) => boolean,
    mensajeError: string
): Promise<string> {
    let valido = false;
    let entrada = "";

    while (!valido) {
        entrada = await rl.question(mensaje);
        valido = validador(entrada);
        if (!valido) console.log(mensajeError);
    }
    return entrada;
}

/**
 * Función asíncrona e impura por la E/S que delega en pedirDatoValido.
 * Usa un predicado puro como callback. La función flecha captura min y max
 * en una clausura y verifica que la entrada sea un entero decimal dentro del rango.
 */
export async function pedirOpcionRango(
    rl: Interface,
    mensaje: string,
    min: number,
    max: number
): Promise<number> {
    const resp = await pedirDatoValido(
        rl,
        mensaje,
        (val) => {
            const entrada = val.trim();
            const n = Number(entrada);
            return /^[+-]?\d+$/.test(entrada) && Number.isSafeInteger(n) && n >= min && n <= max;
        },
        `Opción inválida. Ingrese un número entre ${min} y ${max}.`
    );
    return Number(resp.trim());
}
