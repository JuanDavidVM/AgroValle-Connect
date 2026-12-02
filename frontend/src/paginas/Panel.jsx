import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORIAS, MUNICIPIOS } from '../catalogos.js';
import { Aviso, Campo, Cargando, Vacio } from '../componentes/comunes.jsx';
import ImagenCategoria from '../componentes/ImagenCategoria.jsx';
import { cop, diaCorto, enDias, hoy, kg } from '../formato.js';

const OFERTA_VACIA = { fincaId: '', tipo: '', categoria: '', cantidadKg: '', precioUnitario: '', fechaCosecha: enDias(3), descripcion: '' };

/** HU-08: registro de fincas. */
function NuevaFinca({ alRegistrar }) {
  const [datos, setDatos] = useState({ nombreFinca: '', municipio: '', hectareas: '' });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      alRegistrar(await api.registrarFinca(datos));
      setDatos({ nombreFinca: '', municipio: '', hectareas: '' });
    } catch (e) {
      setError(e);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="formulario">
      <Campo etiqueta="Nombre de la finca">
        <input required maxLength={120} value={datos.nombreFinca} onChange={(e) => setDatos({ ...datos, nombreFinca: e.target.value })} />
      </Campo>
      <div className="rejilla-form">
        <Campo etiqueta="Municipio">
          <select required value={datos.municipio} onChange={(e) => setDatos({ ...datos, municipio: e.target.value })}>
            <option value="">Seleccione…</option>
            {MUNICIPIOS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Hectáreas">
          <input type="number" required min="0.01" step="0.01" value={datos.hectareas}
            onChange={(e) => setDatos({ ...datos, hectareas: e.target.value })} />
        </Campo>
      </div>
      <Aviso error={error} />
      <button className="boton boton-primario" disabled={enviando}>{enviando ? 'Registrando…' : 'Registrar finca'}</button>
    </form>
  );
}

/** HU-02: publicacion de una cosecha. El backend emite CosechaPublicadaEvent (Observer). */
function NuevaOferta({ fincas, alPublicar }) {
  const [datos, setDatos] = useState({ ...OFERTA_VACIA, fincaId: fincas[0]?.id || '' });
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const campo = (nombre) => ({ value: datos[nombre], onChange: (e) => setDatos({ ...datos, [nombre]: e.target.value }) });

  useEffect(() => {
    if (!datos.fincaId && fincas[0]) setDatos((d) => ({ ...d, fincaId: fincas[0].id }));
  }, [fincas, datos.fincaId]);

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setExito(null);
    setEnviando(true);
    try {
      const publicada = await api.publicarOferta({ ...datos, descripcion: datos.descripcion || null });
      alPublicar(publicada);
      setExito(`«${publicada.tipo}» quedó publicada en el catálogo.`);
      setDatos({ ...OFERTA_VACIA, fincaId: datos.fincaId });
    } catch (e) {
      setError(e);
    } finally {
      setEnviando(false);
    }
  };

  if (fincas.length === 0) return <p className="nota">Registre primero una finca para poder publicar cosechas.</p>;

  return (
    <form onSubmit={enviar} className="formulario">
      <div className="rejilla-form">
        <Campo etiqueta="Finca">
          <select required {...campo('fincaId')}>
            {fincas.map((f) => <option key={f.id} value={f.id}>{f.nombreFinca} ({f.municipio})</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Producto"><input required maxLength={80} placeholder="Café pergamino" {...campo('tipo')} /></Campo>
        <Campo etiqueta="Categoría">
          <select required {...campo('categoria')}>
            <option value="">Seleccione…</option>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Cantidad (kg)"><input type="number" required min="0.01" step="0.01" {...campo('cantidadKg')} /></Campo>
        <Campo etiqueta="Precio por kg (COP)"><input type="number" required min="1" step="1" {...campo('precioUnitario')} /></Campo>
        <Campo etiqueta="Fecha de cosecha"><input type="date" required min={hoy()} {...campo('fechaCosecha')} /></Campo>
      </div>
      <Campo etiqueta="Descripción (opcional)"><input maxLength={255} {...campo('descripcion')} /></Campo>
      <Aviso error={error} exito={exito} />
      <button className="boton boton-primario" disabled={enviando}>{enviando ? 'Publicando…' : 'Publicar cosecha'}</button>
    </form>
  );
}

function Plegable({ titulo, abierto, alCambiar, children }) {
  return (
    <section className={`tarjeta plegable ${abierto ? 'abierto' : ''}`}>
      <button type="button" className="plegable-cabeza" aria-expanded={abierto} onClick={alCambiar}>
        <span>{titulo}</span><span className="plegable-signo" aria-hidden="true">{abierto ? '−' : '+'}</span>
      </button>
      {abierto && <div className="plegable-cuerpo">{children}</div>}
    </section>
  );
}

/** Panel del agricultor: resumen, sus ofertas, sus fincas y la publicacion de nuevas cosechas. */
export default function Panel() {
  const [fincas, setFincas] = useState(null);
  const [ofertas, setOfertas] = useState(null);
  const [ordenes, setOrdenes] = useState([]);
  const [error, setError] = useState(null);
  const [publicando, setPublicando] = useState(false);
  const [nuevaFinca, setNuevaFinca] = useState(false);

  useEffect(() => {
    Promise.all([api.misFincas(), api.misOfertas()])
      .then(([f, o]) => {
        setFincas(f);
        setOfertas(o);
        setNuevaFinca(f.length === 0);
        setPublicando(f.length > 0 && o.length === 0);
      })
      .catch(setError);
    api.misOrdenes().then(setOrdenes).catch(() => {});
  }, []);

  const resumen = useMemo(() => {
    if (!ofertas) return null;
    const activas = ofertas.filter((o) => o.estado === 'ACTIVA');
    return {
      activas: activas.length,
      kilos: activas.reduce((s, o) => s + Number(o.cantidadKg), 0),
      porAlistar: ordenes.filter((o) => o.estado === 'CREADA').length,
      porDespachar: ordenes.filter((o) => o.estado === 'ALISTADA').length,
    };
  }, [ofertas, ordenes]);

  if (error) return <Aviso error={error} />;
  if (!fincas || !ofertas) return <Cargando texto="Cargando su finca…" />;

  const ofertasPorFinca = (id) => ofertas.filter((o) => o.fincaId === id).length;
  const pendientes = resumen.porAlistar + resumen.porDespachar;

  return (
    <>
      <div className="titulo-con-accion">
        <div>
          <p className="saludo">Panel del agricultor</p>
          <h1>Mi finca</h1>
        </div>
        <div className="acciones">
          <Link to="/ordenes" className="boton boton-borde">
            Órdenes recibidas{pendientes > 0 && <span className="contador">{pendientes}</span>}
          </Link>
          {fincas.length > 0 && (
            <button type="button" className="boton boton-primario" onClick={() => setPublicando(true)}>+ Publicar cosecha</button>
          )}
        </div>
      </div>

      <dl className="kpis">
        <div><dt>Fincas</dt><dd>{fincas.length}</dd></div>
        <div><dt>Ofertas activas</dt><dd>{resumen.activas}</dd></div>
        <div><dt>Kilos disponibles</dt><dd>{kg(resumen.kilos)}</dd></div>
        <div className={resumen.porAlistar ? 'kpi-alerta' : ''}><dt>Órdenes por alistar</dt><dd>{resumen.porAlistar}</dd></div>
        <div className={resumen.porDespachar ? 'kpi-alerta' : ''}><dt>Por despachar</dt><dd>{resumen.porDespachar}</dd></div>
      </dl>

      <div className="panel-columnas">
        <div className="panel-principal">
          <Plegable titulo="Publicar una cosecha" abierto={publicando} alCambiar={() => setPublicando(!publicando)}>
            <NuevaOferta fincas={fincas} alPublicar={(o) => setOfertas([o, ...ofertas])} />
          </Plegable>

          <section>
            <div className="seccion-cabeza seccion-cabeza-chica">
              <h2>Mis ofertas</h2>
              <span className="nota">{ofertas.length} en total</span>
            </div>
            {ofertas.length === 0 ? <Vacio titulo="Aún no publica cosechas." /> : (
              <ul className="lista-ofertas">
                {ofertas.map((o) => (
                  <li key={o.id} className="oferta-fila">
                    <ImagenCategoria categoria={o.categoria} alto={84} className="miniatura" />
                    <div className="oferta-fila-texto">
                      <Link to={`/oferta/${o.id}`} className="oferta-fila-titulo">{o.tipo}</Link>
                      <span className="nota">{o.categoria} · {o.municipio} · cosecha {diaCorto(o.fechaCosecha)}</span>
                    </div>
                    <div className="oferta-fila-cifra"><b>{cop(o.precioUnitario)}</b><span className="nota">por kg</span></div>
                    <div className="oferta-fila-cifra"><b>{kg(o.cantidadKg)}</b><span className="nota">disponible</span></div>
                    <span className={`chip ${o.estado === 'ACTIVA' ? 'chip-verde' : 'chip-gris'}`}>{o.estado === 'ACTIVA' ? 'Activa' : 'Inactiva'}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lateral">
          <section className="tarjeta">
            <h2 className="titulo-chico">Mis fincas</h2>
            {fincas.length === 0 ? <p className="nota">Aún no registra fincas.</p> : (
              <ul className="lista-fincas">
                {fincas.map((f) => (
                  <li key={f.id}>
                    <span className="finca-icono" aria-hidden="true">⌂</span>
                    <div>
                      <b>{f.nombreFinca}</b>
                      <span className="nota">{f.municipio} · {f.hectareas} ha · {ofertasPorFinca(f.id)} {ofertasPorFinca(f.id) === 1 ? 'oferta' : 'ofertas'}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <Plegable titulo="Registrar otra finca" abierto={nuevaFinca} alCambiar={() => setNuevaFinca(!nuevaFinca)}>
            <NuevaFinca alRegistrar={(f) => { setFincas([f, ...fincas]); setNuevaFinca(false); }} />
          </Plegable>
        </aside>
      </div>
    </>
  );
}
