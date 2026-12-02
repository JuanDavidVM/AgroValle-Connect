package com.agrovalle.connect.model;

/**
 * Estado de un despacho. El seguimiento en ruta (HU-15) queda fuera del alcance, asi que por
 * ahora un despacho solo se programa.
 */
public enum EstadoDespacho {

    /** Ruta y fecha acordadas; la carga aun no sale. */
    PROGRAMADO
}
