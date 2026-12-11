/**
 * Valida si una cadena tiene el formato estricto `dd/mm/aaaa` y corresponde
 * a una fecha existente en el calendario (controlando días por mes y años bisiestos).
 *
 * @param cadenaFecha Cadena de texto ingresada para validar.
 * @returns `true` si el formato y la fecha son válidos; `false` en caso contrario.
 */
export const esFechaValida = (cadenaFecha: string): boolean => {
    if (!cadenaFecha || typeof cadenaFecha !== "string") return false;
    const match = cadenaFecha.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return false;

    const dia = parseInt(match[1], 10);
    const mes = parseInt(match[2], 10) - 1;
    const anio = parseInt(match[3], 10);
    const fecha = new Date(anio, mes, dia);

    return (
        fecha.getFullYear() === anio &&
        fecha.getMonth() === mes &&
        fecha.getDate() === dia
    );
};

/**
 * Convierte una fecha en formato `"dd/mm/aaaa"` o `"dd/mm/aaaa a las hh:mm hs"`
 * a su representación numérica en milisegundos (timestamp).
 * Si la fecha es `null` o no coincide con el formato esperado, devuelve `Infinity`
 * para ubicar las tareas sin vencimiento al final de los ordenamientos.
 *
 * @param fechaStr Cadena de fecha a convertir o `null`.
 * @returns Timestamp en milisegundos, o `Infinity` si no hay fecha válida.
 */
export const parsearFechaATimestamp = (fechaStr: string | null): number => {
    if (!fechaStr) return Infinity;
    const match = fechaStr.match(/^(\d{2})\/(\d{2})\/(\d{4})(?: a las (\d{2}):(\d{2}))?/);
    if (!match) return Infinity;

    const [, dia, mes, anio, hora = "00", min = "00"] = match;
    return new Date(
        Number(anio),
        Number(mes) - 1,
        Number(dia),
        Number(hora),
        Number(min)
    ).getTime();
};

/**
 * Obtiene la fecha y hora actual del sistema con el formato`"dd/mm/aaaa a las hh:mm hs"`.
 * Es una función impura controlada (depende del reloj del sistema.
 *
 * @returns Cadena con la fecha y hora actual formateada.
 */
export const obtenerFechaHoraActual = (): string => {
    const ahora = new Date();
    const dia = String(ahora.getDate()).padStart(2, "0");
    const mes = String(ahora.getMonth() + 1).padStart(2, "0");
    const anio = ahora.getFullYear();
    const horas = String(ahora.getHours()).padStart(2, "0");
    const minutos = String(ahora.getMinutes()).padStart(2, "0");
    return `${dia}/${mes}/${anio} a las ${horas}:${minutos} hs`;
};