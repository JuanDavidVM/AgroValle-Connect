import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { MUNICIPIOS } from '../catalogos.js';
import { Aviso, Campo } from '../componentes/comunes.jsx';

const VACIO_AGRICULTOR = { nombreCompleto: '', documento: '', correo: '', telefono: '', municipio: '', contrasena: '' };
const VACIO_COMPRADOR = { razonSocial: '', nit: '', correo: '', telefono: '', direccionComercial: '', municipio: 'Cali', contrasena: '' };

/** HU-01 y HU-07: registro de agricultores y de compradores comerciales. */
export default function Registro() {
  const navegar = useNavigate();
  const [parametros] = useSearchParams();
  const inicial = parametros.get('tipo') === 'comprador' ? 'COMPRADOR' : 'AGRICULTOR';
  const [tipo, setTipo] = useState(inicial);
  const [datos, setDatos] = useState(inicial === 'AGRICULTOR' ? VACIO_AGRICULTOR : VACIO_COMPRADOR);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiarTipo = (nuevo) => {
    setTipo(nuevo);
    setDatos(nuevo === 'AGRICULTOR' ? VACIO_AGRICULTOR : VACIO_COMPRADOR);
    setError(null);
  };
  const campo = (nombre) => ({ value: datos[nombre], onChange: (e) => setDatos({ ...datos, [nombre]: e.target.value }) });

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      if (tipo === 'AGRICULTOR') await api.registrarAgricultor(datos);
      else await api.registrarComprador(datos);
      navegar('/ingresar', { state: { registrado: true, correo: datos.correo } });
    } catch (e) {
      setError(e);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="caja-centrada caja-ancha">
      <div className="tarjeta">
        <img className="logo-grande" src="/logo-agrovalle-grande.webp" alt="AgroValle Connect" width="260" height="144" />
        <h1>Crear cuenta</h1>
        <div className="pestanas" role="tablist">
          <button type="button" role="tab" aria-selected={tipo === 'AGRICULTOR'}
            className={tipo === 'AGRICULTOR' ? 'activa' : ''} onClick={() => cambiarTipo('AGRICULTOR')}>
            Soy agricultor
          </button>
          <button type="button" role="tab" aria-selected={tipo === 'COMPRADOR'}
            className={tipo === 'COMPRADOR' ? 'activa' : ''} onClick={() => cambiarTipo('COMPRADOR')}>
            Soy comprador
          </button>
        </div>

        <form onSubmit={enviar} className="formulario rejilla-form">
          {tipo === 'AGRICULTOR' ? (
            <>
              <Campo etiqueta="Nombre completo"><input required maxLength={120} {...campo('nombreCompleto')} /></Campo>
              <Campo etiqueta="Documento" ayuda="Entre 6 y 12 dígitos">
                <input required inputMode="numeric" pattern="\d{6,12}" {...campo('documento')} />
              </Campo>
            </>
          ) : (
            <>
              <Campo etiqueta="Razón social"><input required maxLength={150} {...campo('razonSocial')} /></Campo>
              <Campo etiqueta="NIT" ayuda="9 o 10 dígitos, con dígito de verificación opcional (900123456-7)">
                <input required pattern="\d{9,10}(-\d)?" {...campo('nit')} />
              </Campo>
              <Campo etiqueta="Dirección comercial"><input required maxLength={200} {...campo('direccionComercial')} /></Campo>
            </>
          )}
          <Campo etiqueta="Municipio">
            <select required {...campo('municipio')}>
              <option value="">Seleccione…</option>
              {MUNICIPIOS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Teléfono"><input required inputMode="tel" pattern="\+?\d{7,15}" {...campo('telefono')} /></Campo>
          <Campo etiqueta="Correo"><input type="email" required autoComplete="username" {...campo('correo')} /></Campo>
          <Campo etiqueta="Contraseña" ayuda="Entre 8 y 72 caracteres">
            <input type="password" required minLength={8} maxLength={72} autoComplete="new-password" {...campo('contrasena')} />
          </Campo>
          <div className="formulario-pie">
            <Aviso error={error} />
            <button className="boton boton-primario boton-ancho" disabled={enviando}>
              {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
