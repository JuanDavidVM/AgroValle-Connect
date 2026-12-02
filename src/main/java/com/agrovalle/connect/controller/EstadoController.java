package com.agrovalle.connect.controller;

import com.agrovalle.connect.dto.EstadoResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.Instant;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoint publico de estado. Es la ruta que verifica el pipeline de CD despues
 * de cada despliegue y la que exige la especificacion de entrega final.
 *
 * <p>No consulta la base de datos a proposito: si Flyway o la validacion de
 * Hibernate fallan, la aplicacion no arranca y la ruta no responde, asi que un
 * 200 aqui ya implica que el esquema cuadra. Evitar la consulta tambien impide
 * que una latencia puntual de Supabase convierta la verificacion en un falso fallo.
 */
@RestController
@RequestMapping("/api/v1/estado")
@Tag(name = "Estado del servicio")
public class EstadoController {

    private static final String ESTADO_ACTIVO = "UP";

    private final String servicio;
    private final String version;
    private final Environment entorno;

    /**
     * Crea el controlador con los datos de identificacion del servicio.
     *
     * @param servicio nombre de la aplicacion
     * @param version  version del artefacto, filtrada desde el pom
     * @param entorno  entorno de Spring, para leer los perfiles activos
     */
    public EstadoController(@Value("${spring.application.name}") String servicio,
                            @Value("${app.version:desconocida}") String version,
                            Environment entorno) {
        this.servicio = servicio;
        this.version = version;
        this.entorno = entorno;
    }

    /**
     * Informa que el servicio esta en linea.
     *
     * @return estado, nombre, version, perfiles activos y marca de tiempo
     */
    @GetMapping
    @Operation(summary = "Estado del servicio (200 OK si la aplicacion esta en linea; no requiere token)")
    public EstadoResponse consultar() {
        return new EstadoResponse(ESTADO_ACTIVO, servicio, version,
                List.of(entorno.getActiveProfiles()), Instant.now());
    }
}
