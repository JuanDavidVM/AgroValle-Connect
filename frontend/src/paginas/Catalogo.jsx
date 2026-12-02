import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORIAS, MUNICIPIOS } from '../catalogos.js';
import { Aviso, Campo, Cargando, Vacio } from '../componentes/comunes.jsx';
import { cop, diaCorto, kg } from '../formato.js';

/** HU-04: catalogo de ofertas activas filtrado por municipio y categoria (publico). */
export default function Catalogo() {
  const [parametros, setParametros] = useSearchParams();
  const municipio = parametros.get('municipio') || '';
  const categoria = parametros.get('categoria') || '';
  const [ofertas, setOfertas] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setOfertas(null);
    setError(null);
    api.ofertas(municipio, categoria).then(setOfertas).catch(setError);
  }, [municipio, categoria]);

  const filtrar = (clave, valor) => {
    const nuevos = new URLSearchParams(parametros);
    if (valor) nuevos.set(clave, valor); else nuevos.delete(clave);
    setParametros(nuevos);
  };

  return (
    <>
      <section className="portada">
        <h1>Cosechas del Valle, directo a su negocio</h1>
        <p>Ofertas publicadas por productores de los municipios del Valle del Cauca, sin intermediarios.</p>
      </section>

      <div className="filtros" role="search">
        <Campo etiqueta="Municipio de origen">
          <select value={municipio} onChange={(e) => filtrar('municipio', e.target.value)}>
            <option value="">Todos</option>
            {MUNICIPIOS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </Campo>
        <Campo etiqueta="Categoría">
          <select value={categoria} onChange={(e) => filtrar('categoria', e.target.value)}>
            <option value="">Todas</option>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Campo>
        {(municipio || categoria) && (
          <button type="button" className="boton boton-texto" onClick={() => setParametros({})}>Quitar filtros</button>
        )}
      </div>

      <Aviso error={error} />
      {!ofertas && !error && <Cargando texto="Consultando ofertas…" />}
      {ofertas && ofertas.length === 0 && (
        <Vacio titulo="No hay ofertas activas con esos filtros.">Pruebe con otro municipio o categoría.</Vacio>
      )}
      {ofertas && ofertas.length > 0 && (
        <>
          <p className="resumen">{ofertas.length} {ofertas.length === 1 ? 'oferta activa' : 'ofertas activas'}</p>
          <ul className="rejilla">
            {ofertas.map((o) => (
              <li key={o.id} className="tarjeta tarjeta-oferta">
                <div className="tarjeta-cabeza">
                  <span className="chip chip-verde">{o.categoria}</span>
                  <span className="lugar">{o.municipio}</span>
                </div>
                <h3>{o.tipo}</h3>
                {o.descripcion && <p className="descripcion">{o.descripcion}</p>}
                <dl className="datos">
                  <div><dt>Precio</dt><dd className="precio">{cop(o.precioUnitario)}<small>/kg</small></dd></div>
                  <div><dt>Disponible</dt><dd>{kg(o.cantidadKg)}</dd></div>
                  <div><dt>Cosecha</dt><dd>{diaCorto(o.fechaCosecha)}</dd></div>
                </dl>
                <Link className="boton boton-secundario boton-ancho" to={`/oferta/${o.id}`}>Ver oferta</Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
