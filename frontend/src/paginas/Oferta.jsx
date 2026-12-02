import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { Aviso, Campo, Cargando } from '../componentes/comunes.jsx';
import ImagenCategoria from '../componentes/ImagenCategoria.jsx';
import { useSesion } from '../sesion.jsx';
import { cop, dia, kg, momento } from '../formato.js';

/** HU-09: detalle de una oferta. El comprador reserva el stock (HU-10) y lo agrega al carrito (HU-11). */
export default function Oferta() {
  const { id } = useParams();
  const { perfil, esComprador } = useSesion();
  const navegar = useNavigate();
  const [oferta, setOferta] = useState(null);
  const [promedio, setPromedio] = useState(null);
  const [cantidad, setCantidad] = useState('');
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    api.oferta(id).then((o) => {
      setOferta(o);
      api.precioPromedio(o.tipo.split(' ')[0]).then(setPromedio).catch(() => {});
    }).catch(setError);
  }, [id]);

  const comprar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setExito(null);
    setEnviando(true);
    try {
      // La reserva bloquea el stock con bloqueo optimista; luego el renglon entra al carrito.
      const reserva = await api.reservar(oferta.id, cantidad);
      await api.agregarAlCarrito(oferta.id, cantidad);
      setOferta({ ...oferta, cantidadKg: reserva.stockRestante });
      setExito(`Se reservaron ${kg(cantidad)} y quedaron en su carrito.`);
      setCantidad('');
    } catch (e) {
      setError(e);
    } finally {
      setEnviando(false);
    }
  };

  if (!oferta) return error ? <Aviso error={error} /> : <Cargando />;

  const ofertas = promedio?.ofertasActivas;
  const diferencia = ofertas?.promedioCop
    ? Math.round(((oferta.precioUnitario - ofertas.promedioCop) / ofertas.promedioCop) * 100) : null;

  return (
    <div className="detalle">
      <Link to="/" className="volver">← Volver al catálogo</Link>
      <div className="detalle-columnas">
        <article className="tarjeta sin-relleno-arriba">
          <ImagenCategoria categoria={oferta.categoria} alto={240} className="detalle-imagen" />
          <div className="tarjeta-cabeza">
            <span className="chip chip-verde">{oferta.categoria}</span>
            <span className={`chip ${oferta.estado === 'ACTIVA' ? 'chip-gris' : 'chip-ambar'}`}>{oferta.estado}</span>
          </div>
          <h1>{oferta.tipo}</h1>
          <p className="producto-precio grande">{cop(oferta.precioUnitario)} <small>por kilogramo</small></p>
          {oferta.descripcion && <p className="descripcion">{oferta.descripcion}</p>}
          <dl className="datos datos-grandes">
            <div><dt>Disponible</dt><dd>{kg(oferta.cantidadKg)}</dd></div>
            <div><dt>Municipio de origen</dt><dd>{oferta.municipio}</dd></div>
            <div><dt>Fecha de cosecha</dt><dd>{dia(oferta.fechaCosecha)}</dd></div>
            <div><dt>Publicada</dt><dd>{momento(oferta.fechaPublicacion)}</dd></div>
          </dl>
        </article>

        <aside className="lateral">
          {ofertas?.registros > 0 && (
            <div className="tarjeta tarjeta-suave">
              <h2 className="titulo-chico">Referencia de precio en el Valle</h2>
              <p className="cifra">{cop(ofertas.promedioCop)}<small>/kg</small></p>
              <p className="nota">
                Promedio de {ofertas.registros} {ofertas.registros === 1 ? 'oferta activa' : 'ofertas activas'} de
                «{promedio.producto}».{' '}
                {diferencia !== null && diferencia !== 0 && (
                  <>Esta oferta está {Math.abs(diferencia)} % {diferencia > 0 ? 'por encima' : 'por debajo'}.</>
                )}
              </p>
            </div>
          )}

          <div className="tarjeta">
            <h2 className="titulo-chico">Comprar</h2>
            {!perfil && (
              <p className="nota">
                <Link to="/ingresar" state={{ desde: `/oferta/${id}` }}>Ingrese</Link> con una cuenta de comprador para reservar.
              </p>
            )}
            {perfil && !esComprador && <p className="nota">Solo las cuentas de comprador pueden reservar ofertas.</p>}
            {esComprador && (
              <form onSubmit={comprar} className="formulario">
                <Campo etiqueta="Cantidad (kg)" ayuda={`Máximo ${kg(oferta.cantidadKg)}`}>
                  <input type="number" min="0.01" step="0.01" max={oferta.cantidadKg} required
                    value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
                </Campo>
                {cantidad > 0 && <p className="nota">Subtotal: <b>{cop(cantidad * oferta.precioUnitario)}</b></p>}
                <button className="boton boton-primario boton-ancho" disabled={enviando}>
                  {enviando ? 'Reservando…' : 'Reservar y agregar al carrito'}
                </button>
              </form>
            )}
            <Aviso error={error} exito={exito} />
            {exito && <button type="button" className="boton boton-secundario boton-ancho" onClick={() => navegar('/carrito')}>Ir al carrito</button>}
          </div>
        </aside>
      </div>
    </div>
  );
}
