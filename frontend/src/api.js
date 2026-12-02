// Cliente HTTP de la API de AgroValle Connect.
// Cada funcion corresponde 1:1 a un endpoint y devuelve el JSON tal como lo entrega el DTO del backend.

export const API_URL = (import.meta.env.VITE_API_URL || 'https://agrovalle-connect-1.onrender.com').replace(/\/$/, '');

const CLAVE_TOKEN = 'agrovalle.token';

export const tokenGuardado = () => localStorage.getItem(CLAVE_TOKEN);
export const guardarToken = (token) => localStorage.setItem(CLAVE_TOKEN, token);
export const borrarToken = () => localStorage.removeItem(CLAVE_TOKEN);

/** Error de la API con el codigo HTTP y el cuerpo ApiError (message y errores por campo). */
export class ErrorApi extends Error {
  constructor(status, cuerpo) {
    super(cuerpo?.message || `La API respondió ${status}`);
    this.status = status;
    this.errores = cuerpo?.errores || {};
  }
}

async function pedir(ruta, { metodo = 'GET', cuerpo, consulta } = {}) {
  const url = new URL(API_URL + ruta);
  Object.entries(consulta || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });
  const cabeceras = {};
  const token = tokenGuardado();
  if (token) cabeceras.Authorization = `Bearer ${token}`;
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';

  let respuesta;
  try {
    respuesta = await fetch(url, { method: metodo, headers: cabeceras,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined });
  } catch {
    throw new ErrorApi(0, { message: 'No hay conexión con el servidor. Si es la primera petición, el servicio puede estar despertando: intente de nuevo en un minuto.' });
  }
  const texto = await respuesta.text();
  const json = texto ? JSON.parse(texto) : null;
  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) borrarToken();
    throw new ErrorApi(respuesta.status, json);
  }
  return json;
}

export const api = {
  estado: () => pedir('/api/v1/estado'),

  // HU-01, HU-07, HU-06
  registrarAgricultor: (datos) => pedir('/api/v1/agricultores', { metodo: 'POST', cuerpo: datos }),
  registrarComprador: (datos) => pedir('/api/v1/compradores', { metodo: 'POST', cuerpo: datos }),
  login: (correo, contrasena) => pedir('/api/v1/auth/login', { metodo: 'POST', cuerpo: { correo, contrasena } }),
  perfil: () => pedir('/api/v1/auth/me'),

  // HU-04, HU-09, HU-03
  ofertas: (municipio, categoria) => pedir('/api/v1/productos', { consulta: { municipio, categoria } }),
  oferta: (id) => pedir(`/api/v1/productos/${id}`),
  precioPromedio: (producto, horas) => pedir('/api/v1/precios/promedio', { consulta: { producto, horas } }),

  // HU-08, HU-02 (agricultor)
  misFincas: () => pedir('/api/v1/fincas'),
  registrarFinca: (datos) => pedir('/api/v1/fincas', { metodo: 'POST', cuerpo: datos }),
  misOfertas: () => pedir('/api/v1/productos/mios'),
  publicarOferta: (datos) => pedir('/api/v1/productos', { metodo: 'POST', cuerpo: datos }),

  // HU-10, HU-11, HU-12 (comprador)
  reservar: (productoId, cantidadKg) => pedir('/api/v1/reservas', { metodo: 'POST', cuerpo: { productoId, cantidadKg } }),
  agregarAlCarrito: (productoId, cantidadKg) => pedir('/api/v1/carrito/items', { metodo: 'POST', cuerpo: { productoId, cantidadKg } }),
  carrito: () => pedir('/api/v1/carrito'),
  emitirOrdenes: () => pedir('/api/v1/ordenes', { metodo: 'POST' }),

  // Ordenes de ambos roles, HU-13 y HU-14
  misOrdenes: () => pedir('/api/v1/ordenes'),
  alistar: (numeroOrden) => pedir(`/api/v1/ordenes/${encodeURIComponent(numeroOrden)}/alistamiento`, { metodo: 'PATCH' }),
  cotizarFlete: (municipio, kg) => pedir('/api/v1/despachos/cotizacion', { consulta: { municipio, kg } }),
  programarDespacho: (datos) => pedir('/api/v1/despachos', { metodo: 'POST', cuerpo: datos }),
};
