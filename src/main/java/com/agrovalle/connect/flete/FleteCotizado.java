package com.agrovalle.connect.flete;

import java.math.BigDecimal;

/**
 * Resultado de cotizar un flete.
 *
 * @param municipioOrigen municipio desde donde sale la carga
 * @param zona            zona asignada al municipio
 * @param estrategia      nombre de la estrategia aplicada
 * @param pesoKg          peso cotizado, en kilogramos
 * @param valorCop        valor del flete en pesos colombianos
 */
public record FleteCotizado(String municipioOrigen, ZonaDespacho zona, String estrategia,
                            BigDecimal pesoKg, BigDecimal valorCop) {
}
