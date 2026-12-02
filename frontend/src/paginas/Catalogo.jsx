import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORIAS, MUNICIPIOS } from '../catalogos.js';
import { Aviso, Campo, Cargando, Vacio } from '../componentes/comunes.jsx';
import ImagenCategoria from '../componentes/ImagenCategoria.jsx';
import { useSesion } from '../sesion.jsx';
import { cop, diaCorto, kg } from '../formato.js';

const PASOS_AGRICULTOR = [
  ['Cree su cuenta', 'Regístrese como agricultor con su documento y municipio.'],
  ['Registre su finca', 'Indique el municipio y las hectáreas de cada finca.'],
  ['Publique la cosecha', 'Producto, cantidad en kg, precio y fecha de cosecha.'],
  ['Aliste y despache', 'Confirme el lote y programe la ruta: el flete se calcula según su zona.'],
];
const PASOS_COMPRADOR = [
  ['Explore el catálogo', 'Filtre las cosechas por municipio de origen y categoría.'],
  ['Compare precios', 'Vea el promedio regional por kilo antes de negociar.'],
  ['Reserve y arme su carrito', 'La reserva aparta el stock para usted mientras completa la compra.'],
  ['Reciba su orden', 'Se emite una orden por agricultor y se le avisa cuando sale el despacho.'],
];

export function TarjetaOferta({ oferta }) {
  return (
    <li className="tarjeta-producto">
      <ImagenCategoria categoria={oferta.categoria} />
      <div className="producto-cuerpo">
        <div className="tarjeta-cabeza">
          <span className="chip chip-verde">{oferta.categoria}</span>
          <span className="lugar">{oferta.municipio}</span>
        </div>
        <h3>{oferta.tipo}</h3>
        <p className="producto-precio">{cop(oferta.precioUnitario)}</p>
        <p className="producto-unidad">Por kilogramo</p>
        <dl className="producto-datos">
          <div><dt>Disponible</dt><dd>{kg(oferta.cantidadKg)}</dd></div>
          <div><dt>Cosecha</dt><dd>{diaCorto(oferta.fechaCosecha)}</dd></div>
        </dl>
        <Link className="boton boton-suave boton-ancho" to={`/oferta/${oferta.id}`}>Ver producto →</Link>
      </div>
    </li>
  );
}

function Pasos({ titulo, pasos, accion }) {
  return (
    <div className="tarjeta pasos">
      <h3>{titulo}</h3>
      <ol>
        {pasos.map(([nombre, texto]) => (
          <li key={nombre}><b>{nombre}</b><span>{texto}</span></li>
        ))}
      </ol>
      {accion}
    </div>
  );
}

/** Pagina principal: banner, catalogo publico filtrado (HU-04) y como funciona la plataforma. */
export default function Catalogo() {
  const { perfil, esAgricultor } = useSesion();
  const ubicacion = useLocation();
  const [parametros, setParametros] = useSearchParams();
  const municipio = parametros.get('municipio') || '';
  const categoria = parametros.get('categoria') || '';
  const [ofertas, setOfertas] = useState(null);
  const [todas, setTodas] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setOfertas(null);
    setError(null);
    api.ofertas(municipio, categoria).then(setOfertas).catch(setError);
  }, [municipio, categoria]);

  // Cifras del banner sobre todo el catalogo, sin filtros.
  useEffect(() => { api.ofertas().then(setTodas).catch(() => {}); }, []);

  // Los enlaces "/#como-funciona" llegan con hash: se desplaza a la seccion.
  useEffect(() => {
    if (!ubicacion.hash) return;
    const destino = document.getElementById(ubicacion.hash.slice(1));
    if (destino) setTimeout(() => destino.scrollIntoView({ behavior: 'smooth' }), 50);
  }, [ubicacion.hash, ofertas]);

  const filtrar = (clave, valor) => {
    const nuevos = new URLSearchParams(parametros);
    if (valor) nuevos.set(clave, valor); else nuevos.delete(clave);
    setParametros(nuevos);
  };

  const cifras = todas && {
    ofertas: todas.length,
    municipios: new Set(todas.map((o) => o.municipio)).size,
    kilos: todas.reduce((s, o) => s + Number(o.cantidadKg), 0),
  };

  return (
    <>
      <section className="banner">
        <div className="banner-texto">
          <p className="banner-etiqueta">Valle del Cauca · Cali</p>
          <h1>Del campo del Valle del Cauca directamente a tu negocio</h1>
          <p>Conecta con productores locales, descubre cosechas disponibles y compra productos agrícolas sin intermediarios.</p>
          <div className="banner-acciones">
            <a href="#catalogo" className="boton boton-claro">Ver cosechas</a>
            {esAgricultor ? (
              <Link to="/panel" className="boton boton-contorno-claro">Publicar mi cosecha</Link>
            ) : !perfil && (
              <Link to="/registro?tipo=agricultor" className="boton boton-contorno-claro">Vender mi cosecha</Link>
            )}
          </div>
        </div>
        {cifras && (
          <dl className="banner-cifras">
            <div><dt>Ofertas activas</dt><dd>{cifras.ofertas}</dd></div>
            <div><dt>Municipios con cosecha</dt><dd>{cifras.municipios}</dd></div>
            <div><dt>Disponibles hoy</dt><dd>{kg(cifras.kilos)}</dd></div>
          </dl>
        )}
      </section>

      <section id="catalogo" className="seccion">
        <div className="seccion-cabeza">
          <div>
            <h2>Cosechas disponibles</h2>
            <p className="nota">{ofertas ? `${ofertas.length} ${ofertas.length === 1 ? 'oferta activa' : 'ofertas activas'}` : ' '}{(municipio || categoria) && ' con los filtros aplicados'}</p>
          </div>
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
        </div>

        <Aviso error={error} />
        {!ofertas && !error && <Cargando texto="Consultando cosechas…" />}
        {ofertas && ofertas.length === 0 && (
          <Vacio titulo="No hay cosechas activas con esos filtros.">Pruebe con otro municipio o categoría.</Vacio>
        )}
        {ofertas && ofertas.length > 0 && (
          <ul className="rejilla">{ofertas.map((o) => <TarjetaOferta key={o.id} oferta={o} />)}</ul>
        )}
      </section>

      <section id="como-funciona" className="seccion">
        <div className="seccion-cabeza">
          <div>
            <h2>Cómo funciona</h2>
            <p className="nota">Dos tipos de cuenta, un mismo recorrido de la finca al negocio.</p>
          </div>
        </div>
        <div className="dos-columnas">
          <Pasos titulo="Si usted produce" pasos={PASOS_AGRICULTOR}
            accion={!perfil && <Link to="/registro?tipo=agricultor" className="boton boton-primario">Registrarme como agricultor</Link>} />
          <Pasos titulo="Si usted compra" pasos={PASOS_COMPRADOR}
            accion={!perfil && <Link to="/registro?tipo=comprador" className="boton boton-borde">Registrarme como comprador</Link>} />
        </div>
      </section>
    </>
  );
}
