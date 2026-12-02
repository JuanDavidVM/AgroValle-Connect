import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSesion } from '../sesion.jsx';

export default function Encabezado() {
  const { perfil, esAgricultor, esComprador, cerrar } = useSesion();
  const navegar = useNavigate();

  const salir = () => {
    cerrar();
    navegar('/');
  };

  return (
    <header className="encabezado">
      <div className="contenedor encabezado-fila">
        <Link to="/" className="marca" aria-label="AgroValle Connect, inicio">
          <img src="/logo-agrovalle.webp" alt="AgroValle Connect" width="94" height="52" />
        </Link>
        <nav className="menu" aria-label="Principal">
          <NavLink to="/" end>Catálogo</NavLink>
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
              <button type="button" className="boton boton-texto" onClick={salir}>Salir</button>
            </>
          ) : (
            <>
              <Link to="/ingresar" className="boton boton-texto">Ingresar</Link>
              <Link to="/registro" className="boton boton-primario">Crear cuenta</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
