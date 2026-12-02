import { useState } from 'react';
import { api } from '../api.js';
import { Aviso, Campo, Vacio } from '../componentes/comunes.jsx';
import { cop, momento } from '../formato.js';

const SUGERENCIAS = ['Café', 'Plátano', 'Mango', 'Lulo', 'Aguacate', 'Tomate'];

function Resumen({ titulo, detalle, datos }) {
  return (
    <div className="tarjeta">
      <h2 className="titulo-chico">{titulo}</h2>
      {datos.registros === 0 ? (
        <p className="nota">Sin registros {detalle}.</p>
      ) : (
        <>
          <p className="cifra">{cop(datos.promedioCop)}<small>/kg</small></p>
          <p className="nota">Media de {datos.registros} {datos.registros === 1 ? 'registro' : 'registros'} {detalle}.</p>
          <div className="rango">
            <span>Mínimo <b>{cop(datos.minimoCop)}</b></span>
            <span>Máximo <b>{cop(datos.maximoCop)}</b></span>
          </div>
        </>
      )}
    </div>
  );
}

/** HU-03: precio promedio regional por producto, sobre transacciones recientes y ofertas activas (publico). */
export default function Precios() {
  const [producto, setProducto] = useState('');
  const [horas, setHoras] = useState(24);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState(null);
  const [consultando, setConsultando] = useState(false);

  const consultar = async (nombre = producto) => {
    setError(null);
    setConsultando(true);
    try {
      setResultado(await api.precioPromedio(nombre, horas));
    } catch (e) {
      setError(e);
      setResultado(null);
    } finally {
      setConsultando(false);
    }
  };

  return (
    <>
      <section className="portada portada-chica">
        <h1>Precios regionales</h1>
        <p>Compare antes de negociar: promedio por kilo en el Valle, con las ventas recientes y las ofertas vigentes.</p>
      </section>

      <form className="filtros" onSubmit={(e) => { e.preventDefault(); consultar(); }}>
        <Campo etiqueta="Producto" ayuda="No importan tildes ni mayúsculas">
          <input value={producto} onChange={(e) => setProducto(e.target.value)} placeholder="Ej.: Café" required />
        </Campo>
        <Campo etiqueta="Ventas de las últimas">
          <select value={horas} onChange={(e) => setHoras(e.target.value)}>
            <option value="24">24 horas</option>
            <option value="168">7 días</option>
            <option value="720">30 días</option>
          </select>
        </Campo>
        <button className="boton boton-primario" disabled={consultando}>{consultando ? 'Consultando…' : 'Consultar'}</button>
      </form>
      <div className="sugerencias">
        {SUGERENCIAS.map((s) => (
          <button type="button" key={s} className="chip chip-boton" onClick={() => { setProducto(s); consultar(s); }}>{s}</button>
        ))}
      </div>

      <Aviso error={error} />
      {!resultado && !error && <Vacio titulo="Escriba un producto para ver su precio promedio." />}
      {resultado && (
        <>
          <p className="resumen">Precios de «{resultado.producto}» por {resultado.unidadMedida}</p>
          <div className="dos-columnas">
            <Resumen titulo="Ventas cerradas" datos={resultado.transacciones}
              detalle={`en órdenes desde ${momento(resultado.desde)}`} />
            <Resumen titulo="Ofertas activas" datos={resultado.ofertasActivas} detalle="publicadas hoy en el catálogo" />
          </div>
        </>
      )}
    </>
  );
}
