package com.agrovalle.connect.dto;

import com.agrovalle.connect.flete.FleteCotizado;
import java.math.BigDecimal;

/**
 * Flete calculado por la estrategia de la zona del municipio de origen.
 *
 * @param municipioOrigen municipio desde donde sale la carga
 * @param zona            zona de despacho asignada
 * @param estrategia      estrategia de calculo aplicada
 * @param pesoKg          peso de la carga, en kilogramos
 * @param valorCop        valor del flete en pesos colombianos
 */
public record FleteResponse(String municipioOrigen, String zona, String estrategia,
                            BigDecimal pesoKg, BigDecimal valorCop) {

    /**
     * Construye la respuesta desde la cotizacion.
     *
     * @param f flete cotizado
     * @return la respuesta para la API
     */
    public static FleteResponse desde(FleteCotizado f) {
        return new FleteResponse(f.municipioOrigen(), f.zona().name(), f.estrategia(), f.pesoKg(), f.valorCop());
    }
}
