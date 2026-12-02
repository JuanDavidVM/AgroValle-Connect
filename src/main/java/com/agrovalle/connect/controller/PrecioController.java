package com.agrovalle.connect.controller;

import com.agrovalle.connect.dto.PrecioPromedioResponse;
import com.agrovalle.connect.service.PrecioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/precios")
@Tag(name = "HU-03 Precios regionales")
public class PrecioController {

    private final PrecioService precioService;

    public PrecioController(PrecioService precioService) {
        this.precioService = precioService;
    }

    /**
     * Precio promedio de un producto en el Valle.
     *
     * @param producto nombre del producto, sin importar mayusculas ni tildes
     * @param horas    ventana de transacciones hacia atras, 24 por defecto
     * @return promedio sobre transacciones de la ventana y sobre ofertas activas
     */
    @GetMapping("/promedio")
    @Operation(summary = "Precio promedio por kg de un producto: transacciones de las últimas horas "
            + "y ofertas activas (200 OK, también sin datos; 400 si falta el producto o la ventana "
            + "está fuera de 1–720 horas; no requiere token)")
    public PrecioPromedioResponse promedio(@RequestParam(required = false) String producto,
                                           @RequestParam(defaultValue = "24") int horas) {
        return precioService.promedio(producto, horas);
    }
}
