package com.agrovalle.connect.flete;

/**
 * Zona logistica del municipio de origen de un despacho hacia Cali.
 */
public enum ZonaDespacho {

    /** Area de influencia de Cali por via principal: Cali, Jamundi, Yumbo, Palmira, Candelaria. */
    METROPOLITANA,

    /** Resto del valle geografico, conectado por la Panamericana y vias primarias. */
    REGIONAL,

    /** Municipios de ladera de las cordilleras, con tramos de via terciaria. */
    CORDILLERA
}
