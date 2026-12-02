// Catalogos fijos del sistema. Deben coincidir con CatalogoInicializador del backend.

export const MUNICIPIOS = [
  'Alcalá', 'Andalucía', 'Ansermanuevo', 'Argelia', 'Bolívar', 'Buenaventura', 'Buga', 'Bugalagrande',
  'Caicedonia', 'Cali', 'Calima', 'Candelaria', 'Cartago', 'Dagua', 'El Águila', 'El Cairo', 'El Cerrito',
  'El Dovio', 'Florida', 'Ginebra', 'Guacarí', 'Jamundí', 'La Cumbre', 'La Unión', 'La Victoria', 'Obando',
  'Palmira', 'Pradera', 'Restrepo', 'Riofrío', 'Roldanillo', 'San Pedro', 'Sevilla', 'Toro', 'Trujillo',
  'Tuluá', 'Ulloa', 'Versalles', 'Vijes', 'Yotoco', 'Yumbo', 'Zarzal',
];

export const CATEGORIAS = ['Frutas', 'Verduras', 'Tubérculos', 'Granos', 'Café', 'Hierbas'];

export const ESTADOS_ORDEN = {
  CREADA: { texto: 'Creada', clase: 'chip-gris' },
  ALISTADA: { texto: 'Alistada', clase: 'chip-ambar' },
  EN_DESPACHO: { texto: 'En despacho', clase: 'chip-verde' },
};
