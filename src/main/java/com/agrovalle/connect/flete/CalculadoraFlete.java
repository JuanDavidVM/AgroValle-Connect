package com.agrovalle.connect.flete;

import java.math.BigDecimal;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * Contexto del patron Strategy: elige en tiempo de ejecucion la estrategia de flete segun la zona
 * del municipio de origen y le delega el calculo.
 *
 * <p>Spring inyecta todas las implementaciones de {@link EstrategiaFlete}. Si alguna zona queda sin
 * estrategia, o dos estrategias reclaman la misma, la aplicacion no arranca: el error aparece al
 * desplegar y no en medio de un despacho.
 */
@Component
public class CalculadoraFlete {

    private final ZonificacionValle zonificacion;
    private final Map<ZonaDespacho, EstrategiaFlete> estrategias = new EnumMap<>(ZonaDespacho.class);

    /**
     * Registra las estrategias disponibles por zona.
     *
     * @param zonificacion asignacion de municipios a zonas
     * @param disponibles  todas las estrategias de flete del contexto de Spring
     */
    public CalculadoraFlete(ZonificacionValle zonificacion, List<EstrategiaFlete> disponibles) {
        this.zonificacion = zonificacion;
        for (EstrategiaFlete estrategia : disponibles) {
            EstrategiaFlete previa = estrategias.put(estrategia.zona(), estrategia);
            if (previa != null) {
                throw new IllegalStateException("Dos estrategias de flete para la zona " + estrategia.zona());
            }
        }
        for (ZonaDespacho zona : ZonaDespacho.values()) {
            if (!estrategias.containsKey(zona)) {
                throw new IllegalStateException("No hay estrategia de flete para la zona " + zona);
            }
        }
    }

    /**
     * Cotiza el flete de una carga.
     *
     * @param municipioOrigen municipio desde donde sale la carga
     * @param pesoKg          peso de la carga, en kilogramos (positivo)
     * @return el flete con la zona y la estrategia aplicadas
     */
    public FleteCotizado cotizar(String municipioOrigen, BigDecimal pesoKg) {
        ZonaDespacho zona = zonificacion.zonaDe(municipioOrigen);
        EstrategiaFlete estrategia = estrategias.get(zona);
        return new FleteCotizado(municipioOrigen, zona, estrategia.getClass().getSimpleName(),
                pesoKg, estrategia.calcular(pesoKg));
    }
}
