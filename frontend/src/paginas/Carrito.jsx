import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { Aviso, Cargando, Vacio } from '../componentes/comunes.jsx';
import { cop, kg } from '../formato.js';

/** HU-11: carrito consolidado con subtotal por agricultor; HU-12: emision de una orden por agricultor. */
export default function Carrito() {
  const navegar = useNavigate();
  const [carrito, setCarrito] = useState(null);
  const [error, setError] = useState(null);
  const [emitiendo, setEmitiendo] = useState(false);

  useEffect(() => { api.carrito().then(setCarrito).catch(setError); }, []);

  const emitir = async () => {
    setError(null);
    setEmitiendo(true);
    try {
      const ordenes = await api.emitirOrdenes();
      navegar('/ordenes', { state: { emitidas: ordenes.map((o) => o.numeroOrden) } });
    } catch (e) {
      setError(e);
      setEmitiendo(false);
    }
  };

  if (!carrito) return error ? <Aviso error={error} /> : <Cargando texto="Cargando el carrito…" />;
  if (carrito.items.length === 0) {
    return (
      <Vacio titulo="Su carrito está vacío.">
        <Link to="/" className="boton boton-primario">Ver el catálogo</Link>
      </Vacio>
    );
  }

  return (
    <>
      <h1>Carrito</h1>
      <div className="detalle-columnas">
        <div className="tarjeta sin-relleno">
          <table className="tabla">
            <thead>
              <tr><th>Producto</th><th>Agricultor</th><th className="num">Cantidad</th><th className="num">Precio/kg</th><th className="num">Subtotal</th></tr>
            </thead>
            <tbody>
              {carrito.items.map((i) => (
                <tr key={i.id}>
                  <td><Link to={`/oferta/${i.productoId}`}>{i.producto}</Link></td>
                  <td>{i.agricultor}</td>
                  <td className="num">{kg(i.cantidadKg)}</td>
                  <td className="num">{cop(i.precioUnitario)}</td>
                  <td className="num">{cop(i.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <aside className="lateral">
          <div className="tarjeta">
            <h2 className="titulo-chico">Resumen por agricultor</h2>
            <ul className="lista-montos">
              {carrito.subtotalesPorAgricultor.map((s) => (
                <li key={s.agricultorId}><span>{s.agricultor}</span><b>{cop(s.subtotal)}</b></li>
              ))}
            </ul>
            <div className="total"><span>Total</span><b>{cop(carrito.total)}</b></div>
            <p className="nota">Se emitirá una orden por cada agricultor.</p>
            <Aviso error={error} />
            <button type="button" className="boton boton-primario boton-ancho" onClick={emitir} disabled={emitiendo}>
              {emitiendo ? 'Emitiendo…' : 'Emitir orden de compra'}
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
