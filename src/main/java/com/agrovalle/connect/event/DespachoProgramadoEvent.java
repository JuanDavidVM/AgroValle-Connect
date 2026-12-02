package com.agrovalle.connect.event;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Evento de dominio que se emite cuando un agricultor programa el despacho de una orden (HU-14).
 *
 * <p>Sujeto del patron Observer para las notificaciones de despacho: el caso de uso lo publica sin
 * saber quien lo escucha. Transporta datos simples, no entidades.
 *
 * @param despachoId      identificador del despacho
 * @param numeroOrden     numero de la orden despachada
 * @param compradorId     comprador que recibe la carga
 * @param municipioOrigen municipio desde donde sale
 * @param fechaDespacho   fecha programada de salida
 * @param valorFlete      flete calculado, en pesos colombianos
 * @param ocurridoEn      momento de la programacion
 */
public record DespachoProgramadoEvent(
        Long despachoId,
        String numeroOrden,
        Long compradorId,
        String municipioOrigen,
        LocalDate fechaDespacho,
        BigDecimal valorFlete,
        LocalDateTime ocurridoEn) {
}
