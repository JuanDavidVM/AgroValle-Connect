package com.agrovalle.connect.controller;

import com.agrovalle.connect.dto.OrdenResponse;
import com.agrovalle.connect.service.OrdenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ordenes")
@Tag(name = "HU-12 Órdenes")
public class OrdenController {

    private static final String ROL_AGRICULTOR = "ROLE_AGRICULTOR";

    private final OrdenService ordenService;

    public OrdenController(OrdenService ordenService) {
        this.ordenService = ordenService;
    }

    @PostMapping
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Emitir las órdenes del carrito del comprador autenticado, una por agricultor "
            + "(201 Created con el numero de orden y el total de cada una; 401 sin token; "
            + "403 si no es comprador; 409 si el carrito está vacío o falta stock reservado)")
    public ResponseEntity<List<OrdenResponse>> emitir(Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ordenService.emitir(authentication.getName()));
    }

    /**
     * Lista las ordenes del usuario autenticado: las que emitio si es comprador, las que le
     * llegaron si es agricultor.
     *
     * @param authentication usuario autenticado
     * @return sus ordenes, de la mas reciente a la mas antigua
     */
    @GetMapping
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Listar mis órdenes: las emitidas si soy comprador, las recibidas si soy agricultor "
            + "(200 OK; 401 sin token)")
    public List<OrdenResponse> listarPropias(Authentication authentication) {
        boolean esAgricultor = authentication.getAuthorities().stream()
                .anyMatch(a -> ROL_AGRICULTOR.equals(a.getAuthority()));
        return esAgricultor
                ? ordenService.listarDelAgricultor(authentication.getName())
                : ordenService.listarDelComprador(authentication.getName());
    }

    @PatchMapping("/{numeroOrden}/alistamiento")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Confirmar que el lote de una orden propia ya está alistado "
            + "(200 OK con el estado ALISTADA y la marca de tiempo; 401 sin token; "
            + "403 si no es agricultor o la orden es de otro; 404 si la orden no existe; "
            + "409 si la orden ya fue alistada)")
    public ResponseEntity<OrdenResponse> alistar(Authentication authentication,
                                                 @PathVariable String numeroOrden) {
        return ResponseEntity.ok(ordenService.alistar(authentication.getName(), numeroOrden));
    }
}
