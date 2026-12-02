package com.agrovalle.connect.controller;

import com.agrovalle.connect.dto.DespachoRequest;
import com.agrovalle.connect.dto.DespachoResponse;
import com.agrovalle.connect.dto.FleteResponse;
import com.agrovalle.connect.service.DespachoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/despachos")
@Tag(name = "HU-14 Despachos")
public class DespachoController {

    private final DespachoService despachoService;

    public DespachoController(DespachoService despachoService) {
        this.despachoService = despachoService;
    }

    /**
     * Programa el despacho de una orden alistada.
     *
     * @param authentication agricultor autenticado
     * @param request        datos del despacho
     * @return 201 con el despacho y su flete
     */
    @PostMapping
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Programar la ruta y la fecha de despacho de una orden ALISTADA propia; calcula "
            + "el flete con la estrategia de la zona del municipio de origen (201 Created; 400 datos "
            + "inválidos o fecha pasada; 401 sin token; 403 si no es agricultor o la orden es de otro; "
            + "404 si la orden no existe; 409 si la orden no está ALISTADA o ya tiene despacho)")
    public ResponseEntity<DespachoResponse> programar(Authentication authentication,
                                                      @Valid @RequestBody DespachoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(despachoService.programar(authentication.getName(), request));
    }

    /**
     * Cotiza un flete sin programar nada.
     *
     * @param municipio municipio de origen
     * @param kg        peso de la carga
     * @return el flete con la zona y la estrategia aplicadas
     */
    @GetMapping("/cotizacion")
    @Operation(summary = "Cotizar el flete desde un municipio del Valle para un peso dado; la estrategia "
            + "cambia según la zona (200 OK; 400 municipio fuera del Valle o peso fuera de 0–30000 kg; "
            + "no requiere token)")
    public FleteResponse cotizar(@RequestParam String municipio, @RequestParam BigDecimal kg) {
        return despachoService.cotizar(municipio, kg);
    }
}
