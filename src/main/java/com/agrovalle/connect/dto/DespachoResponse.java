package com.agrovalle.connect.dto;

import com.agrovalle.connect.model.Despacho;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * HU-14: despacho programado.
 *
 * @param idDespacho        identificador del despacho
 * @param numeroOrden       orden despachada
 * @param estado            estado del despacho
 * @param estadoOrden       estado en que queda la orden
 * @param fechaDespacho     fecha de salida
 * @param direccionDestino  direccion de entrega
 * @param flete             flete calculado al programar
 * @param fechaProgramacion momento en que se programo
 */
public record DespachoResponse(Long idDespacho, String numeroOrden, String estado, String estadoOrden,
                               LocalDate fechaDespacho, String direccionDestino, FleteResponse flete,
                               LocalDateTime fechaProgramacion) {

    /**
     * Construye la respuesta desde el despacho persistido.
     *
     * @param d despacho
     * @return la respuesta para la API
     */
    public static DespachoResponse desde(Despacho d) {
        FleteResponse flete = new FleteResponse(d.getMunicipioOrigen().getNombre(), d.getZonaFlete().name(),
                d.getEstrategiaFlete(), d.getPesoKg(), d.getValorFlete());
        return new DespachoResponse(d.getId(), d.getOrden().getNumeroOrden(), d.getEstado().name(),
                d.getOrden().getEstado().name(), d.getFechaDespacho(), d.getDireccionDestino(), flete,
                d.getFechaProgramacion());
    }
}
