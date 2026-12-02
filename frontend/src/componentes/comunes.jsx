import { Navigate, useLocation } from 'react-router-dom';
import { useSesion } from '../sesion.jsx';

/** Mensaje de error de la API, con los errores de validacion por campo si los hay. */
export function Aviso({ error, exito }) {
  if (exito) return <div className="aviso aviso-exito" role="status">{exito}</div>;
  if (!error) return null;
  const campos = Object.entries(error.errores || {});
  return (
    <div className="aviso aviso-error" role="alert">
      <strong>{error.message}</strong>
      {campos.length > 0 && (
        <ul>{campos.map(([campo, msg]) => <li key={campo}>{msg}</li>)}</ul>
      )}
    </div>
  );
}

export function Campo({ etiqueta, ayuda, children }) {
  return (
    <label className="campo">
      <span className="campo-etiqueta">{etiqueta}</span>
      {children}
      {ayuda && <span className="campo-ayuda">{ayuda}</span>}
    </label>
  );
}

export function Cargando({ texto = 'Cargando…' }) {
  return <p className="cargando" aria-live="polite"><span className="punto" />{texto}</p>;
}

export function Vacio({ titulo, children }) {
  return (
    <div className="vacio">
      <p className="vacio-titulo">{titulo}</p>
      {children && <div className="vacio-texto">{children}</div>}
    </div>
  );
}

/** Exige sesion (y, si se indica, un rol). Sin sesion lleva a ingresar y vuelve despues. */
export function RutaProtegida({ rol, children }) {
  const { perfil, cargando } = useSesion();
  const ubicacion = useLocation();
  if (cargando) return <Cargando texto="Verificando la sesión…" />;
  if (!perfil) return <Navigate to="/ingresar" replace state={{ desde: ubicacion.pathname }} />;
  if (rol && perfil.rol !== rol) {
    return <Vacio titulo="Esta sección es para otro tipo de cuenta.">Ingresó como {perfil.rol.toLowerCase()}.</Vacio>;
  }
  return children;
}
