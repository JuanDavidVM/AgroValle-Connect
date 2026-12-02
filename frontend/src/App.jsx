import { Route, Routes } from 'react-router-dom';
import Encabezado from './componentes/Encabezado.jsx';
import { RutaProtegida, Vacio } from './componentes/comunes.jsx';
import Catalogo from './paginas/Catalogo.jsx';
import Oferta from './paginas/Oferta.jsx';
import Precios from './paginas/Precios.jsx';
import Ingresar from './paginas/Ingresar.jsx';
import Registro from './paginas/Registro.jsx';
import Carrito from './paginas/Carrito.jsx';
import Ordenes from './paginas/Ordenes.jsx';
import Panel from './paginas/Panel.jsx';
import { API_URL } from './api.js';

export default function App() {
  return (
    <>
      <Encabezado />
      <main className="contenedor contenido">
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/oferta/:id" element={<Oferta />} />
          <Route path="/precios" element={<Precios />} />
          <Route path="/ingresar" element={<Ingresar />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/carrito" element={<RutaProtegida rol="COMPRADOR"><Carrito /></RutaProtegida>} />
          <Route path="/ordenes" element={<RutaProtegida><Ordenes /></RutaProtegida>} />
          <Route path="/panel" element={<RutaProtegida rol="AGRICULTOR"><Panel /></RutaProtegida>} />
          <Route path="*" element={<Vacio titulo="Esta página no existe." />} />
        </Routes>
      </main>
      <footer className="pie">
        <div className="contenedor">
          AgroValle Connect · Ingeniería de Software II · UNIAJC · API: <code>{API_URL.replace(/^https?:\/\//, '')}</code>
        </div>
      </footer>
    </>
  );
}
