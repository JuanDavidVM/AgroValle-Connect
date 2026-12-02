import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSesion } from '../sesion.jsx';

export default function Encabezado() {
  const { perfil, esAgricultor, esComprador, cerrar } = useSesion();
  const navegar = useNavigate();
  const [desplazado, setDesplazado] = useState(false);

  // La barra es fija; al bajar gana una sombra para separarse del contenido.
  useEffect(() => {
    const alDesplazar = () => setDesplazado(window.scrollY > 8);
    alDesplazar();
    window.addEventListener('scroll', alDesplazar, { passive: true });
    return () => window.removeEventListener('scroll', alDesplazar);
  }, []);

  const salir = () => {
    cerrar();
    navegar('/');
  };

  return (
    <header className={`encabezado ${desplazado ? 'encabezado-sombra' : ''}`}>
      <div className="contenedor encabezado-fila">
        <Link to="/" className="marca" aria-label="AgroValle Connect, inicio">
          <img src="/logo-agrovalle.webp" alt="AgroValle Connect" width="112" height="62" />
        </Link>
        <nav className="menu" aria-label="Principal">
          <NavLink to="/" end>Catálogo</NavLink>
          <Link to="/#como-funciona" className="menu-ancla">Cómo funciona</Link>
          <NavLink to="/precios">Precios</NavLink>
          {esComprador && <NavLink to="/carrito">Carrito</NavLink>}
          {esAgricultor && <NavLink to="/panel">Mi finca</NavLink>}
          {perfil && <NavLink to="/ordenes">Órdenes</NavLink>}
        </nav>
        <div className="cuenta">
          {perfil ? (
            <>
              <span className="cuenta-correo" title={perfil.correo}>
                <span className={`chip ${esAgricultor ? 'chip-verde' : 'chip-azul'}`}>
                  {esAgricultor ? 'Agricultor' : 'Comprador'}
                </span>
                {perfil.correo}
              </span>
              <button type="button" className="boton boton-borde" onClick={salir}>Salir</button>
            </>
          ) : (
            <>
              <Link to="/ingresar" className="boton boton-borde">Ingresar</Link>
              <Link to="/registro" className="boton boton-primario boton-destacado">Crear cuenta</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
