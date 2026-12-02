package com.agrovalle.connect.service;

import com.agrovalle.connect.dto.PrecioPromedioResponse;

/**
 * HU-03: precios regionales promedio por producto.
 */
public interface PrecioService {

    /**
     * Calcula el precio promedio de un producto en el Valle.
     *
     * <p>El nombre se compara sin distinguir mayusculas, tildes ni espacios: "Cafe" encuentra
     * ofertas publicadas como "Café" y tambien variedades como "Café pergamino".
     *
     * @param producto     nombre del producto
     * @param ventanaHoras horas hacia atras que cubre el calculo sobre transacciones
     * @return promedio sobre transacciones de la ventana y sobre ofertas activas
     * @throws com.agrovalle.connect.exception.SolicitudInvalidaException si el producto esta vacio
     *                                                                    o la ventana esta fuera de rango
     */
    PrecioPromedioResponse promedio(String producto, int ventanaHoras);
}
