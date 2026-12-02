package com.agrovalle.connect.flete;

import java.math.BigDecimal;

/**
 * Estrategia de calculo del flete de un despacho (patron Strategy).
 *
 * <p>Cada zona del Valle tiene su propia formula. Agregar una zona nueva es escribir otra
 * implementacion anotada con {@code @Component}: {@link CalculadoraFlete} la descubre sola y
 * ningun codigo existente cambia (principio abierto/cerrado).
 */
public interface EstrategiaFlete {

    /**
     * Zona que atiende esta estrategia.
     *
     * @return la zona de despacho
     */
    ZonaDespacho zona();

    /**
     * Calcula el valor del flete.
     *
     * @param pesoKg peso total de la carga, en kilogramos (positivo)
     * @return valor del flete en pesos colombianos, con dos decimales
     */
    BigDecimal calcular(BigDecimal pesoKg);
}
