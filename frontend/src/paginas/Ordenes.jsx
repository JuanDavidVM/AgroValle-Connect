import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { ESTADOS_ORDEN, MUNICIPIOS } from '../catalogos.js';
import { Aviso, Campo, Cargando, Vacio } from '../componentes/comunes.jsx';
import { useSesion } from '../sesion.jsx';
import { cop, dia, enDias, hoy, kg, momento } from '../formato.js';

const ZONAS = { METROPOLITANA: 'Metropolitana', REGIONAL: 'Regional', CORDILLERA: 'Cordillera' };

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

/** HU-14: el agricultor programa la ruta de una orden alistada; el flete lo calcula la estrategia de la zona. */
function FormularioDespacho({ orden, alProgramar }) {
  const peso = orden.detalles.reduce((s, d) => s + Number(d.cantidadKg), 0);
  const [datos, setDatos] = useState({ fechaDespacho: enDias(1), municipioOrigen: '', direccionDestino: '' });
  const [cotizacion, setCotizacion] = useState(null);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiarMunicipio = async (municipio) => {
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
      <h3 className="titulo-chico">Programar despacho</h3>
      <div className="rejilla-form">
        <Campo etiqueta="Fecha de salida">
          <input type="date" required min={hoy()} value={datos.fechaDespacho}
            onChange={(e) => setDatos({ ...datos, fechaDespacho: e.target.value })} />
        </Campo>
        <Campo etiqueta="Municipio de origen">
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

function TarjetaOrden({ orden: inicial, esAgricultor, resaltada }) {
  const [orden, setOrden] = useState(inicial);
  const [despacho, setDespacho] = useState(null);
  const [error, setError] = useState(null);
  const [alistando, setAlistando] = useState(false);
  const estado = ESTADOS_ORDEN[orden.estado] || { texto: orden.estado, clase: 'chip-gris' };

  const alistar = async () => {
    setError(null);
    setAlistando(true);
    try {
      setOrden(await api.alistar(orden.numeroOrden));
    } catch (e) {
      setError(e);
    } finally {
      setAlistando(false);
    }
  };

  const programado = (respuesta) => {
    setDespacho(respuesta);
    setOrden({ ...orden, estado: respuesta.estadoOrden });
  };

  return (
    <li className={`tarjeta orden ${resaltada ? 'resaltada' : ''}`}>
      <div className="orden-cabeza">
        <div>
          <code className="numero">{orden.numeroOrden}</code>
          <p className="nota">
            {esAgricultor ? <>Comprador: <b>{orden.comprador}</b></> : <>Agricultor: <b>{orden.agricultor}</b></>}
            {' · '}Emitida {momento(orden.fechaCreacion)}
            {orden.fechaAlistamiento && <> · Alistada {momento(orden.fechaAlistamiento)}</>}
          </p>
        </div>
        <span className={`chip ${estado.clase}`}>{estado.texto}</span>
      </div>
      <table className="tabla tabla-compacta">
        <tbody>
          {orden.detalles.map((d) => (
            <tr key={d.productoId}>
              <td>{d.producto}</td>
              <td className="num">{kg(d.cantidadKg)}</td>
              <td className="num">{cop(d.precioUnitario)}/kg</td>
              <td className="num">{cop(d.subtotal)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><td colSpan="3">Total</td><td className="num"><b>{cop(orden.total)}</b></td></tr></tfoot>
      </table>

      {esAgricultor && orden.estado === 'CREADA' && (
        <button type="button" className="boton boton-primario" onClick={alistar} disabled={alistando}>
          {alistando ? 'Confirmando…' : 'Confirmar alistamiento del lote'}
        </button>
      )}
      {esAgricultor && orden.estado === 'ALISTADA' && !despacho && (
        <FormularioDespacho orden={orden} alProgramar={programado} />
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
  const [error, setError] = useState(null);

  useEffect(() => { api.misOrdenes().then(setOrdenes).catch(setError); }, []);

  return (
    <>
      <h1>{esAgricultor ? 'Órdenes recibidas' : 'Mis órdenes'}</h1>
      {emitidas.length > 0 && (
        <Aviso exito={`Se ${emitidas.length === 1 ? 'emitió la orden' : `emitieron ${emitidas.length} órdenes`} ${emitidas.join(', ')}.`} />
      )}
      <Aviso error={error} />
      {!ordenes && !error && <Cargando texto="Cargando órdenes…" />}
      {ordenes && ordenes.length === 0 && (
        <Vacio titulo={esAgricultor ? 'Aún no le llegan órdenes.' : 'Aún no ha emitido órdenes.'} />
      )}
      {ordenes && ordenes.length > 0 && (
        <ul className="lista-ordenes">
          {ordenes.map((o) => (
            <TarjetaOrden key={o.id} orden={o} esAgricultor={esAgricultor} resaltada={emitidas.includes(o.numeroOrden)} />
          ))}
        </ul>
      )}
    </>
  );
}
