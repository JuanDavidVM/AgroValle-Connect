import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { ESTADOS_ORDEN, MUNICIPIOS } from '../catalogos.js';
import { Aviso, Campo, Cargando, Vacio } from '../componentes/comunes.jsx';
import { useSesion } from '../sesion.jsx';
import { cop, dia, enDias, hoy, kg, momento } from '../formato.js';

const ZONAS = { METROPOLITANA: 'Metropolitana', REGIONAL: 'Regional', CORDILLERA: 'Cordillera' };
const PASOS = ['CREADA', 'ALISTADA', 'EN_DESPACHO'];

function Flete({ flete }) {
  return (
    <div className="flete">
      <span className="chip chip-azul">Zona {ZONAS[flete.zona] || flete.zona}</span>
      <span>Estrategia <code>{flete.estrategia}</code></span>
      <span>{kg(flete.pesoKg)} desde {flete.municipioOrigen}</span>
      <b>{cop(flete.valorCop)}</b>
    </div>
  );
}

/** Linea de progreso del ciclo de vida de la orden. */
function Progreso({ orden }) {
  const actual = ESTADOS_ORDEN[orden.estado]?.paso ?? 0;
  // El ultimo paso alcanzado es el estado final: se muestra completado, no en curso.
  const final = actual === PASOS.length - 1;
  const fechas = [orden.fechaCreacion, orden.fechaAlistamiento, null];
  return (
    <ol className="progreso" aria-label={`Estado: ${ESTADOS_ORDEN[orden.estado]?.texto || orden.estado}`}>
      {PASOS.map((estado, i) => (
        <li key={estado} className={i < actual || (final && i === actual) ? 'hecho' : i === actual ? 'actual' : ''}>
          <span className="progreso-punto">{i < actual || (final && i === actual) ? '✓' : i + 1}</span>
          <span className="progreso-texto">
            <b>{ESTADOS_ORDEN[estado].texto}</b>
            {fechas[i] && i <= actual && <small>{momento(fechas[i])}</small>}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** HU-14: el agricultor programa la ruta de una orden alistada; el flete lo calcula la estrategia de la zona. */
function FormularioDespacho({ orden, alProgramar }) {
  const peso = orden.detalles.reduce((s, d) => s + Number(d.cantidadKg), 0);
  const [datos, setDatos] = useState({ fechaDespacho: enDias(1), municipioOrigen: '', direccionDestino: '' });
  const [cotizacion, setCotizacion] = useState(null);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiarMunicipio = (municipio) => {
    setDatos({ ...datos, municipioOrigen: municipio });
    setCotizacion(null);
    if (municipio) api.cotizarFlete(municipio, peso).then(setCotizacion).catch(setError);
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      alProgramar(await api.programarDespacho({ numeroOrden: orden.numeroOrden, ...datos }));
    } catch (e) {
      setError(e);
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="formulario despacho">
      <h3 className="titulo-chico">Programar despacho · {kg(peso)}</h3>
      <div className="rejilla-form">
        <Campo etiqueta="Fecha de salida">
          <input type="date" required min={hoy()} value={datos.fechaDespacho}
            onChange={(e) => setDatos({ ...datos, fechaDespacho: e.target.value })} />
        </Campo>
        <Campo etiqueta="Municipio de origen" ayuda="El flete cambia según la zona">
          <select required value={datos.municipioOrigen} onChange={(e) => cambiarMunicipio(e.target.value)}>
            <option value="">Seleccione…</option>
            {MUNICIPIOS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Dirección de entrega">
          <input required maxLength={200} value={datos.direccionDestino} placeholder="Calle 10 # 5-20, Cali"
            onChange={(e) => setDatos({ ...datos, direccionDestino: e.target.value })} />
        </Campo>
      </div>
      {cotizacion && <Flete flete={cotizacion} />}
      <Aviso error={error} />
      <button className="boton boton-primario" disabled={enviando}>{enviando ? 'Programando…' : 'Programar despacho'}</button>
    </form>
  );
}

function TarjetaOrden({ orden, esAgricultor, resaltada, alCambiar }) {
  const [despacho, setDespacho] = useState(null);
  const [error, setError] = useState(null);
  const [alistando, setAlistando] = useState(false);
  const [abierta, setAbierta] = useState(resaltada || (esAgricultor && orden.estado !== 'EN_DESPACHO'));
  const estado = ESTADOS_ORDEN[orden.estado] || { texto: orden.estado, clase: 'chip-gris' };
  const peso = orden.detalles.reduce((s, d) => s + Number(d.cantidadKg), 0);

  const alistar = async () => {
    setError(null);
    setAlistando(true);
    try {
      alCambiar(await api.alistar(orden.numeroOrden));
    } catch (e) {
      setError(e);
    } finally {
      setAlistando(false);
    }
  };

  const programado = (respuesta) => {
    setDespacho(respuesta);
    alCambiar({ ...orden, estado: respuesta.estadoOrden });
  };

  return (
    <li className={`tarjeta orden ${resaltada ? 'resaltada' : ''}`}>
      <div className="orden-cabeza">
        <div>
          <div className="orden-titulo">
            <code className="numero">{orden.numeroOrden}</code>
            <span className={`chip ${estado.clase}`}>{estado.texto}</span>
          </div>
          <p className="nota">
            {esAgricultor ? <>Para <b>{orden.comprador}</b></> : <>De <b>{orden.agricultor}</b></>}
            {' · '}{orden.detalles.length} {orden.detalles.length === 1 ? 'producto' : 'productos'} · {kg(peso)}
          </p>
        </div>
        <div className="orden-total">
          <span className="nota">Total</span>
          <b>{cop(orden.total)}</b>
        </div>
      </div>

      <Progreso orden={orden} />

      <button type="button" className="boton boton-texto orden-detalle-boton" onClick={() => setAbierta(!abierta)} aria-expanded={abierta}>
        {abierta ? 'Ocultar detalle' : 'Ver detalle'}
      </button>
      {abierta && (
        <table className="tabla tabla-compacta">
          <thead><tr><th>Producto</th><th className="num">Cantidad</th><th className="num">Precio</th><th className="num">Subtotal</th></tr></thead>
          <tbody>
            {orden.detalles.map((d) => (
              <tr key={d.productoId}>
                <td><Link to={`/oferta/${d.productoId}`}>{d.producto}</Link></td>
                <td className="num">{kg(d.cantidadKg)}</td>
                <td className="num">{cop(d.precioUnitario)}/kg</td>
                <td className="num">{cop(d.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {esAgricultor && orden.estado === 'CREADA' && (
        <div className="orden-accion">
          <p className="nota">Siguiente paso: confirme que el lote está listo para despachar.</p>
          <button type="button" className="boton boton-primario" onClick={alistar} disabled={alistando}>
            {alistando ? 'Confirmando…' : 'Confirmar alistamiento'}
          </button>
        </div>
      )}
      {esAgricultor && orden.estado === 'ALISTADA' && !despacho && (
        <FormularioDespacho orden={orden} alProgramar={programado} />
      )}
      {!esAgricultor && orden.estado !== 'EN_DESPACHO' && (
        <p className="nota">{orden.estado === 'CREADA' ? 'El agricultor está alistando su lote.' : 'Lote listo: pronto se programa el despacho.'}</p>
      )}
      {despacho && (
        <div className="aviso aviso-exito">
          Despacho #{despacho.idDespacho} programado para el {dia(despacho.fechaDespacho)}. Se avisó al comprador.
          <Flete flete={despacho.flete} />
        </div>
      )}
      <Aviso error={error} />
    </li>
  );
}

/** Mis ordenes: el comprador ve las que emitio; el agricultor, las que le llegaron (HU-13 y HU-14). */
export default function Ordenes() {
  const { esAgricultor } = useSesion();
  const ubicacion = useLocation();
  const emitidas = ubicacion.state?.emitidas || [];
  const [ordenes, setOrdenes] = useState(null);
  const [filtro, setFiltro] = useState('TODAS');
  const [error, setError] = useState(null);

  useEffect(() => { api.misOrdenes().then(setOrdenes).catch(setError); }, []);

  const conteo = useMemo(() => {
    const c = { TODAS: ordenes?.length || 0, CREADA: 0, ALISTADA: 0, EN_DESPACHO: 0 };
    (ordenes || []).forEach((o) => { c[o.estado] = (c[o.estado] || 0) + 1; });
    return c;
  }, [ordenes]);
  const monto = (ordenes || []).reduce((s, o) => s + Number(o.total), 0);
  const visibles = (ordenes || []).filter((o) => filtro === 'TODAS' || o.estado === filtro);
  const reemplazar = (nueva) => setOrdenes(ordenes.map((o) => (o.numeroOrden === nueva.numeroOrden ? { ...o, ...nueva } : o)));

  return (
    <>
      <div className="titulo-con-accion">
        <div>
          <p className="saludo">{esAgricultor ? 'Panel del agricultor' : 'Compras'}</p>
          <h1>{esAgricultor ? 'Órdenes recibidas' : 'Mis órdenes'}</h1>
        </div>
        {!esAgricultor && <Link to="/" className="boton boton-borde">Seguir comprando</Link>}
      </div>

      {emitidas.length > 0 && (
        <Aviso exito={`Se ${emitidas.length === 1 ? 'emitió la orden' : `emitieron ${emitidas.length} órdenes`} ${emitidas.join(', ')}.`} />
      )}
      <Aviso error={error} />
      {!ordenes && !error && <Cargando texto="Cargando órdenes…" />}

      {ordenes && ordenes.length === 0 && (
        <Vacio titulo={esAgricultor ? 'Aún no le llegan órdenes.' : 'Aún no ha emitido órdenes.'}>
          {!esAgricultor && <Link to="/" className="boton boton-primario">Ver el catálogo</Link>}
        </Vacio>
      )}

      {ordenes && ordenes.length > 0 && (
        <>
          <dl className="kpis">
            <div><dt>{esAgricultor ? 'Valor recibido' : 'Valor comprado'}</dt><dd>{cop(monto)}</dd></div>
            <div className={esAgricultor && conteo.CREADA ? 'kpi-alerta' : ''}><dt>Creadas</dt><dd>{conteo.CREADA}</dd></div>
            <div className={esAgricultor && conteo.ALISTADA ? 'kpi-alerta' : ''}><dt>Alistadas</dt><dd>{conteo.ALISTADA}</dd></div>
            <div><dt>En despacho</dt><dd>{conteo.EN_DESPACHO}</dd></div>
          </dl>

          <div className="pestanas pestanas-filtro" role="tablist" aria-label="Filtrar por estado">
            {[['TODAS', 'Todas'], ...PASOS.map((e) => [e, ESTADOS_ORDEN[e].texto])].map(([clave, texto]) => (
              <button key={clave} type="button" role="tab" aria-selected={filtro === clave}
                className={filtro === clave ? 'activa' : ''} onClick={() => setFiltro(clave)}>
                {texto} <span className="contador contador-suave">{conteo[clave]}</span>
              </button>
            ))}
          </div>

          {visibles.length === 0 ? <Vacio titulo="No hay órdenes en este estado." /> : (
            <ul className="lista-ordenes">
              {visibles.map((o) => (
                <TarjetaOrden key={o.id} orden={o} esAgricultor={esAgricultor}
                  resaltada={emitidas.includes(o.numeroOrden)} alCambiar={reemplazar} />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
