package com.agrovalle.connect.flete;

import com.agrovalle.connect.util.TextoNormalizado;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * Asigna a cada municipio del Valle su zona de despacho hacia Cali.
 *
 * <p>Los municipios que no aparecen en las listas son del valle geografico y caen en la zona
 * regional. Los nombres se comparan normalizados, sin tildes ni mayusculas.
 */
@Component
public class ZonificacionValle {

    private static final Set<String> METROPOLITANA = Set.of(
            "cali", "jamundi", "yumbo", "palmira", "candelaria");

    private static final Set<String> CORDILLERA = Set.of(
            "dagua", "la cumbre", "calima", "restrepo", "buenaventura", "el cairo", "el aguila",
            "argelia", "versalles", "el dovio", "trujillo", "sevilla", "caicedonia");

    /**
     * Zona de despacho de un municipio.
     *
     * @param municipio nombre del municipio
     * @return la zona a la que pertenece
     */
    public ZonaDespacho zonaDe(String municipio) {
        String nombre = TextoNormalizado.de(municipio);
        if (METROPOLITANA.contains(nombre)) {
            return ZonaDespacho.METROPOLITANA;
        }
        if (CORDILLERA.contains(nombre)) {
            return ZonaDespacho.CORDILLERA;
        }
        return ZonaDespacho.REGIONAL;
    }
}
