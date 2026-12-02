// Catalogos fijos del sistema. Deben coincidir con CatalogoInicializador del backend.

export const MUNICIPIOS = [
  'Alcalá', 'Andalucía', 'Ansermanuevo', 'Argelia', 'Bolívar', 'Buenaventura', 'Buga', 'Bugalagrande',
  'Caicedonia', 'Cali', 'Calima', 'Candelaria', 'Cartago', 'Dagua', 'El Águila', 'El Cairo', 'El Cerrito',
  'El Dovio', 'Florida', 'Ginebra', 'Guacarí', 'Jamundí', 'La Cumbre', 'La Unión', 'La Victoria', 'Obando',
  'Palmira', 'Pradera', 'Restrepo', 'Riofrío', 'Roldanillo', 'San Pedro', 'Sevilla', 'Toro', 'Trujillo',
  'Tuluá', 'Ulloa', 'Versalles', 'Vijes', 'Yotoco', 'Yumbo', 'Zarzal',
];

export const CATEGORIAS = ['Frutas', 'Verduras', 'Tubérculos', 'Granos', 'Café', 'Hierbas'];

// Fotos opcionales por categoria. Para usar una foto real, copie el archivo en
// frontend/public/categorias/ y registrelo aqui, por ejemplo: 'Café': '/categorias/cafe.webp'.
// Las categorias sin foto muestran una ilustracion con su color.
export const FOTOS_CATEGORIA = {};

// Ciclo de vida de la orden, en el orden en que avanza (diagrama de estados 8 del UML).
export const ESTADOS_ORDEN = {
  CREADA: { texto: 'Creada', clase: 'chip-gris', paso: 0 },
  ALISTADA: { texto: 'Alistada', clase: 'chip-ambar', paso: 1 },
  EN_DESPACHO: { texto: 'En despacho', clase: 'chip-verde', paso: 2 },
};
