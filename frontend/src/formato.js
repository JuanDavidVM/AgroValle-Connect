const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const numero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 });
const fecha = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
const fechaCorta = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });
const fechaHora = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const cop = (valor) => (valor === null || valor === undefined ? '—' : pesos.format(Number(valor)));
export const kg = (valor) => `${numero.format(Number(valor))} kg`;
// Las fechas LocalDate llegan como "AAAA-MM-DD": se leen al mediodia para que la zona horaria no las corra un dia.
export const dia = (texto) => (texto ? fecha.format(new Date(texto.length === 10 ? `${texto}T12:00:00` : texto)) : '—');
export const diaCorto = (texto) => (texto ? fechaCorta.format(new Date(`${texto}T12:00:00`)) : '—');
export const momento = (texto) => (texto ? fechaHora.format(new Date(texto)) : '—');
export const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
export const enDias = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
