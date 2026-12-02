package com.agrovalle.connect.dto;

import java.time.Instant;
import java.util.List;

/**
 * Respuesta del endpoint de estado del servicio.
 *
 * @param estado      "UP" cuando la aplicacion termino de arrancar y atiende peticiones
 * @param servicio    nombre de la aplicacion
 * @param version     version del artefacto desplegado, tomada del pom en tiempo de construccion
 * @param perfiles    perfiles de Spring activos en el entorno
 * @param marcaTiempo instante en que se genero la respuesta, en UTC
 */
public record EstadoResponse(String estado, String servicio, String version,
                             List<String> perfiles, Instant marcaTiempo) {
}
