package com.agrovalle.connect.controller;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Endpoint de estado: es la ruta que verifica el CD y la que la especificacion
 * de entrega exige que responda HTTP 200 en produccion.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EstadoApiTest {

    private static final String RUTA = "/api/v1/estado";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void respondeSinToken() throws Exception {
        mockMvc.perform(get(RUTA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("UP"))
                .andExpect(jsonPath("$.servicio").value("agrovalle-connect"))
                .andExpect(jsonPath("$.marcaTiempo").value(notNullValue()))
                .andExpect(jsonPath("$.perfiles").value(hasItem("test")));
    }

    @Test
    void laVersionSeTomaDelPom() throws Exception {
        // Si el filtrado de recursos no corriera, llegaria el marcador literal.
        mockMvc.perform(get(RUTA))
                .andExpect(jsonPath("$.version").value(not("@project.version@")))
                .andExpect(jsonPath("$.version").value(not("desconocida")));
    }

    @Test
    void soloSeAbreLaLectura() throws Exception {
        mockMvc.perform(post(RUTA))
                .andExpect(status().isUnauthorized());
    }
}
