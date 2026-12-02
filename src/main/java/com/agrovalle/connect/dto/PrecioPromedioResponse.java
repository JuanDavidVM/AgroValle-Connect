package com.agrovalle.connect.dto;

import java.time.LocalDateTime;

/**
 * HU-03: precio promedio regional de un producto.
 *
 * @param producto       producto consultado, tal como lo escribio el usuario
 * @param unidadMedida   unidad a la que se refieren los precios
 * @param ventanaHoras   horas hacia atras que cubre el calculo de transacciones
 * @param desde          inicio de la ventana de transacciones
 * @param transacciones  precios pactados en ordenes emitidas dentro de la ventana
 * @param ofertasActivas precios de las ofertas publicadas que siguen activas
 */
public record PrecioPromedioResponse(String producto, String unidadMedida, int ventanaHoras,
                                     LocalDateTime desde, ResumenPreciosResponse transacciones,
                                     ResumenPreciosResponse ofertasActivas) {
}
