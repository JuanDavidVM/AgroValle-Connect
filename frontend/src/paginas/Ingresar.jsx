import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Aviso, Campo } from '../componentes/comunes.jsx';
import { useSesion } from '../sesion.jsx';

/** HU-06: inicio de sesion. El JWT se guarda y viaja como Bearer en cada peticion protegida. */
export default function Ingresar() {
  const { iniciar } = useSesion();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [correo, setCorreo] = useState(ubicacion.state?.correo || '');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      const perfil = await iniciar(correo, contrasena);
      const destino = ubicacion.state?.desde || (perfil.rol === 'AGRICULTOR' ? '/panel' : '/');
      navegar(destino, { replace: true });
    } catch (e) {
      setError(e);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="caja-centrada">
      <div className="tarjeta">
        <img className="logo-grande" src="/logo-agrovalle-grande.webp" alt="AgroValle Connect" width="260" height="144" />
        <h1>Ingresar</h1>
        {ubicacion.state?.registrado && (
          <Aviso exito="Cuenta creada. Ingrese con su correo y contraseña." />
        )}
        <form onSubmit={enviar} className="formulario">
          <Campo etiqueta="Correo">
            <input type="email" autoComplete="username" required value={correo}
              onChange={(e) => setCorreo(e.target.value)} />
          </Campo>
          <Campo etiqueta="Contraseña">
            <input type="password" autoComplete="current-password" required value={contrasena}
              onChange={(e) => setContrasena(e.target.value)} />
          </Campo>
          <Aviso error={error} />
          <button className="boton boton-primario boton-ancho" disabled={enviando}>
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>
        <p className="nota centrado">¿No tiene cuenta? <Link to="/registro">Créela aquí</Link></p>
      </div>
    </div>
  );
}
