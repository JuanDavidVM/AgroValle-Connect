package com.agrovalle.connect.service;

import com.agrovalle.connect.dto.DespachoRequest;
import com.agrovalle.connect.dto.DespachoResponse;
import com.agrovalle.connect.dto.FleteResponse;
import java.math.BigDecimal;

/**
 * HU-14: programacion de la ruta de despacho y cotizacion de fletes.
 */
public interface DespachoService {

    /**
     * Programa el despacho de una orden alistada del agricultor autenticado.
     *
     * @param correoAgricultor correo del agricultor autenticado
     * @param request          datos del despacho
     * @return el despacho programado con su flete
     * @throws com.agrovalle.connect.exception.RecursoNoEncontradoException si la orden no existe
     * @throws org.springframework.security.access.AccessDeniedException   si la orden es de otro agricultor
     * @throws com.agrovalle.connect.exception.ConflictoException           si la orden no esta ALISTADA
     * @throws com.agrovalle.connect.exception.SolicitudInvalidaException   si la fecha ya paso
     */
    DespachoResponse programar(String correoAgricultor, DespachoRequest request);

    /**
     * Cotiza el flete de una carga sin programar nada.
     *
     * @param municipioOrigen municipio del Valle desde donde sale la carga
     * @param pesoKg          peso en kilogramos
     * @return el flete con la zona y la estrategia aplicadas
     * @throws com.agrovalle.connect.exception.SolicitudInvalidaException si el municipio no es del Valle
     *                                                                    o el peso esta fuera de rango
     */
    FleteResponse cotizar(String municipioOrigen, BigDecimal pesoKg);
}
