import { Interface } from "node:readline/promises";

/**
 * Solicita un dato por consola hasta que cumpla con la función validadora.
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
 * Solicita una opción numérica entera dentro de un rango [min, max].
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
            const n = Number(val);
            return Number.isInteger(n) && n >= min && n <= max;
        },
        `Opción inválida. Ingrese un número entre ${min} y ${max}.`
    );
    return parseInt(resp, 10);
}