import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, borrarToken, guardarToken, tokenGuardado } from './api.js';

const ContextoSesion = createContext(null);

/** Sesion del usuario: token JWT en localStorage y perfil (correo y rol) leido de /auth/me. */
export function ProveedorSesion({ children }) {
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(Boolean(tokenGuardado()));

  useEffect(() => {
    if (!tokenGuardado()) return;
    api.perfil()
      .then(setPerfil)
      .catch(() => borrarToken())
      .finally(() => setCargando(false));
  }, []);

  const iniciar = useCallback(async (correo, contrasena) => {
    const { token } = await api.login(correo, contrasena);
    guardarToken(token);
    const datos = await api.perfil();
    setPerfil(datos);
    return datos;
  }, []);

  const cerrar = useCallback(() => {
    borrarToken();
    setPerfil(null);
  }, []);

  const valor = useMemo(() => ({
    perfil, cargando, iniciar, cerrar,
    esAgricultor: perfil?.rol === 'AGRICULTOR',
    esComprador: perfil?.rol === 'COMPRADOR',
  }), [perfil, cargando, iniciar, cerrar]);

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>;
}

export const useSesion = () => useContext(ContextoSesion);
