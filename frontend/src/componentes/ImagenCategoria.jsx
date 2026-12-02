import { FOTOS_CATEGORIA } from '../catalogos.js';

// El backend no guarda fotos de producto: la imagen de cada tarjeta sale de su categoria.
// Si existe una foto en public/categorias/ y esta registrada en FOTOS_CATEGORIA, se usa la foto;
// si no, una ilustracion vectorial con el color de la categoria.

const TEMAS = {
  'Café': { desde: '#5b3a22', hasta: '#9a6a3c', icono: 'cafe' },
  Frutas: { desde: '#c96f1d', hasta: '#efae45', icono: 'fruta' },
  Verduras: { desde: '#2d6e36', hasta: '#62a84c', icono: 'verdura' },
  'Tubérculos': { desde: '#7a5a33', hasta: '#b89259', icono: 'tuberculo' },
  Granos: { desde: '#a97c24', hasta: '#dcb553', icono: 'grano' },
  Hierbas: { desde: '#2f6a4d', hasta: '#68a982', icono: 'hierba' },
};
const TEMA_POR_DEFECTO = { desde: '#205c35', hasta: '#438b45', icono: 'hierba' };

function Icono({ tipo, ...props }) {
  const trazo = { fill: 'none', stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (tipo) {
    case 'cafe':
      return (
        <svg viewBox="0 0 64 64" {...props}>
          <ellipse cx="32" cy="32" rx="17" ry="24" transform="rotate(-28 32 32)" fill="currentColor" opacity="0.92" />
          <path d="M24 13c9 9 7 29 16 38" stroke="rgba(0,0,0,.35)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'fruta':
      return (
        <svg viewBox="0 0 64 64" {...props}>
          <path d="M32 18c-14-6-24 4-22 18 2 14 12 22 22 18 10 4 20-4 22-18 2-14-8-24-22-18z" fill="currentColor" opacity="0.92" />
          <path d="M32 18c0-6 2-10 6-12" {...trazo} />
          <path d="M34 12c6-5 13-4 15 0-5 4-11 4-15 0z" fill="currentColor" />
        </svg>
      );
    case 'verdura':
      return (
        <svg viewBox="0 0 64 64" {...props}>
          <path d="M22 26l20-4-14 36c-2 4-6 3-6-1z" fill="currentColor" opacity="0.92" />
          <path d="M31 22c-4-8-2-14 2-16M33 22c2-8 8-12 14-11M32 22c-8-4-15-2-18 2" {...trazo} />
          <path d="M27 36l5-1M25 44l5-1" stroke="rgba(0,0,0,.25)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'tuberculo':
      return (
        <svg viewBox="0 0 64 64" {...props}>
          <path d="M14 34c-2-12 10-20 22-18 12 2 18 10 15 20-3 11-14 15-24 13-8-2-12-7-13-15z" fill="currentColor" opacity="0.92" />
          <g fill="rgba(0,0,0,.28)"><circle cx="26" cy="28" r="1.8" /><circle cx="38" cy="25" r="1.8" /><circle cx="33" cy="38" r="1.8" /><circle cx="22" cy="40" r="1.6" /><circle cx="44" cy="36" r="1.6" /></g>
        </svg>
      );
    case 'grano':
      return (
        <svg viewBox="0 0 64 64" {...props}>
          <path d="M32 58V12" {...trazo} />
          {[16, 25, 34, 43].map((y) => (
            <g key={y} fill="currentColor" opacity="0.92">
              <ellipse cx="25" cy={y} rx="5" ry="8" transform={`rotate(-35 25 ${y})`} />
              <ellipse cx="39" cy={y} rx="5" ry="8" transform={`rotate(35 39 ${y})`} />
            </g>
          ))}
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 64" {...props}>
          <path d="M20 58C26 40 30 26 44 10" {...trazo} />
          {[[30, 40, -40], [36, 30, 30], [40, 20, -35], [26, 50, 35]].map(([x, y, r]) => (
            <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="9" ry="4.5" transform={`rotate(${r} ${x} ${y})`} fill="currentColor" opacity="0.92" />
          ))}
        </svg>
      );
  }
}

export default function ImagenCategoria({ categoria, alto = 170, className = '' }) {
  const foto = FOTOS_CATEGORIA[categoria];
  const tema = TEMAS[categoria] || TEMA_POR_DEFECTO;
  if (foto) {
    return (
      <div className={`imagen-categoria ${className}`} style={{ height: alto }}>
        <img src={foto} alt={categoria} loading="lazy" />
      </div>
    );
  }
  return (
    <div className={`imagen-categoria ${className}`} role="img" aria-label={categoria}
      style={{ height: alto, background: `linear-gradient(135deg, ${tema.desde}, ${tema.hasta})` }}>
      <div className="imagen-patron">
        {Array.from({ length: 10 }, (_, i) => <Icono key={i} tipo={tema.icono} className={`semilla semilla-${i}`} />)}
      </div>
      <Icono tipo={tema.icono} className="imagen-icono" />
    </div>
  );
}
