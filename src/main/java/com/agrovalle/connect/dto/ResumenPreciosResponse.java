package com.agrovalle.connect.dto;

import java.math.BigDecimal;

/**
 * Estadisticas de precio unitario sobre un conjunto de registros (transacciones u ofertas).
 *
 * <p>Si no hay registros, promedio, minimo y maximo son nulos y {@code registros} es 0:
 * el cliente distingue "sin datos" de "precio cero".
 *
 * @param registros  cantidad de precios considerados
 * @param promedioCop media aritmetica del precio unitario, en pesos colombianos
 * @param minimoCop  precio unitario mas bajo
 * @param maximoCop  precio unitario mas alto
 */
public record ResumenPreciosResponse(long registros, BigDecimal promedioCop,
                                     BigDecimal minimoCop, BigDecimal maximoCop) {
}
