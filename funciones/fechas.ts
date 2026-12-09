/**
 * Valida si una cadena tiene el formato dd/mm/aaaa y corresponde a una fecha real.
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
 * Convierte "dd/mm/aaaa" o "dd/mm/aaaa a las hh:mm hs" en milisegundos (timestamp).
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
 * Devuelve la fecha y hora actual formateada.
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