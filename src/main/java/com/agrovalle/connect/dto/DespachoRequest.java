package com.agrovalle.connect.dto;

import com.agrovalle.connect.validation.MunicipioDelValle;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/**
 * HU-14: datos para programar el despacho de una orden alistada.
 *
 * @param numeroOrden      numero de la orden en estado ALISTADA
 * @param fechaDespacho    fecha de salida, hoy o posterior
 * @param municipioOrigen  municipio del Valle desde donde sale la carga
 * @param direccionDestino direccion de entrega
 */
public record DespachoRequest(
        @NotBlank(message = "El número de orden es obligatorio")
        String numeroOrden,

        @NotNull(message = "La fecha de despacho es obligatoria")
        LocalDate fechaDespacho,

        @NotBlank(message = "El municipio de origen es obligatorio")
        @MunicipioDelValle
        String municipioOrigen,

        @NotBlank(message = "La dirección de destino es obligatoria")
        @Size(max = 200, message = "La dirección de destino no puede superar 200 caracteres")
        String direccionDestino) {
}
