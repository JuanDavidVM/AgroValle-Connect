import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORIAS, MUNICIPIOS } from '../catalogos.js';
import { Aviso, Campo, Cargando, Vacio } from '../componentes/comunes.jsx';
import { cop, dia, enDias, hoy, kg } from '../formato.js';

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
      <button className="boton boton-secundario" disabled={enviando}>{enviando ? 'Registrando…' : 'Registrar finca'}</button>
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

/** Panel del agricultor: sus fincas, sus ofertas y la publicacion de nuevas cosechas. */
export default function Panel() {
  const [fincas, setFincas] = useState(null);
  const [ofertas, setOfertas] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api.misFincas(), api.misOfertas()])
      .then(([f, o]) => { setFincas(f); setOfertas(o); })
      .catch(setError);
  }, []);

  if (error) return <Aviso error={error} />;
  if (!fincas || !ofertas) return <Cargando texto="Cargando su finca…" />;

  return (
    <>
      <div className="titulo-con-accion">
        <h1>Mi finca</h1>
        <Link to="/ordenes" className="boton boton-secundario">Ver órdenes recibidas</Link>
      </div>

      <div className="dos-columnas">
        <section className="tarjeta">
          <h2>Publicar cosecha</h2>
          <NuevaOferta fincas={fincas} alPublicar={(o) => setOfertas([o, ...ofertas])} />
        </section>
        <section className="tarjeta">
          <h2>Mis fincas</h2>
          {fincas.length === 0 ? <p className="nota">Aún no registra fincas.</p> : (
            <ul className="lista-montos">
              {fincas.map((f) => <li key={f.id}><span>{f.nombreFinca}</span><span>{f.municipio} · {f.hectareas} ha</span></li>)}
            </ul>
          )}
          <h3 className="titulo-chico">Registrar otra finca</h3>
          <NuevaFinca alRegistrar={(f) => setFincas([f, ...fincas])} />
        </section>
      </div>

      <section>
        <h2>Mis ofertas</h2>
        {ofertas.length === 0 ? <Vacio titulo="Aún no publica cosechas." /> : (
          <div className="tarjeta sin-relleno">
            <table className="tabla">
              <thead><tr><th>Producto</th><th>Categoría</th><th>Origen</th><th className="num">Disponible</th><th className="num">Precio/kg</th><th>Cosecha</th><th>Estado</th></tr></thead>
              <tbody>
                {ofertas.map((o) => (
                  <tr key={o.id}>
                    <td><Link to={`/oferta/${o.id}`}>{o.tipo}</Link></td>
                    <td>{o.categoria}</td>
                    <td>{o.municipio}</td>
                    <td className="num">{kg(o.cantidadKg)}</td>
                    <td className="num">{cop(o.precioUnitario)}</td>
                    <td>{dia(o.fechaCosecha)}</td>
                    <td><span className={`chip ${o.estado === 'ACTIVA' ? 'chip-verde' : 'chip-gris'}`}>{o.estado}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
