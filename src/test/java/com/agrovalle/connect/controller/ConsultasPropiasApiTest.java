package com.agrovalle.connect.controller;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

/**
 * Consultas de lo propio que necesita el frontend: mis fincas, mis ofertas y mis ordenes.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ConsultasPropiasApiTest {

    private static final String CLAVE = "Clave12345";

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;

    private String tokenMaria;
    private String tokenPedro;
    private String tokenComprador;
    private long productoId;

    @BeforeEach
    void datos() throws Exception {
        registrarAgricultor("María Gómez", "1144123456", "maria@correo.com");
        registrarAgricultor("Pedro Ruiz", "1144987654", "pedro@correo.com");
        Map<String, Object> comprador = new HashMap<>();
        comprador.put("razonSocial", "Supermercados del Valle S.A.S.");
        comprador.put("nit", "900123456-7");
        comprador.put("correo", "compras@valle.com");
        comprador.put("telefono", "3109876543");
        comprador.put("direccionComercial", "Calle 10 # 5-20");
        comprador.put("municipio", "Cali");
        comprador.put("contrasena", CLAVE);
        enviar("/api/v1/compradores", null, comprador);

        tokenMaria = tokenDe("maria@correo.com");
        tokenPedro = tokenDe("pedro@correo.com");
        tokenComprador = tokenDe("compras@valle.com");

        Map<String, Object> finca = new HashMap<>();
        finca.put("nombreFinca", "La Esperanza");
        finca.put("municipio", "Dagua");
        finca.put("hectareas", 5);
        long fincaId = objectMapper.readTree(enviar("/api/v1/fincas", tokenMaria, finca)).get("id").asLong();

        Map<String, Object> oferta = new HashMap<>();
        oferta.put("fincaId", fincaId);
        oferta.put("tipo", "Plátano");
        oferta.put("categoria", "Frutas");
        oferta.put("cantidadKg", 200);
        oferta.put("precioUnitario", 2500);
        oferta.put("fechaCosecha", LocalDate.now().plusDays(2).toString());
        productoId = objectMapper.readTree(enviar("/api/v1/productos", tokenMaria, oferta)).get("id").asLong();

        Map<String, Object> pedido = new HashMap<>();
        pedido.put("productoId", productoId);
        pedido.put("cantidadKg", 10);
        enviar("/api/v1/reservas", tokenComprador, pedido);
        enviar("/api/v1/carrito/items", tokenComprador, pedido);
        mockMvc.perform(post("/api/v1/ordenes").header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenComprador))
                .andExpect(status().isCreated());
    }

    private void registrarAgricultor(String nombre, String documento, String correo) throws Exception {
        Map<String, Object> m = new HashMap<>();
        m.put("nombreCompleto", nombre);
        m.put("documento", documento);
        m.put("correo", correo);
        m.put("telefono", "3001234567");
        m.put("municipio", "Dagua");
        m.put("contrasena", CLAVE);
        enviar("/api/v1/agricultores", null, m);
    }

    private String tokenDe(String correo) throws Exception {
        Map<String, Object> m = new HashMap<>();
        m.put("correo", correo);
        m.put("contrasena", CLAVE);
        return objectMapper.readTree(enviar("/api/v1/auth/login", null, m)).get("token").asText();
    }

    private String enviar(String ruta, String token, Map<String, Object> cuerpo) throws Exception {
        var peticion = post(ruta).contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(cuerpo));
        if (token != null) {
            peticion = peticion.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        }
        return mockMvc.perform(peticion)
                .andExpect(status().is2xxSuccessful())
                .andReturn().getResponse().getContentAsString();
    }

    private ResultActions consultar(String ruta, String token) throws Exception {
        var peticion = get(ruta);
        if (token != null) {
            peticion = peticion.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        }
        return mockMvc.perform(peticion);
    }

    @Test
    void misFincas_devuelveSoloLasDelAgricultor() throws Exception {
        consultar("/api/v1/fincas", tokenMaria)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].nombreFinca").value("La Esperanza"));
        consultar("/api/v1/fincas", tokenPedro).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void misFincas_compradorOSinToken_seRechaza() throws Exception {
        consultar("/api/v1/fincas", tokenComprador).andExpect(status().isForbidden());
        consultar("/api/v1/fincas", null).andExpect(status().isUnauthorized());
    }

    @Test
    void misOfertas_devuelveSoloLasDelAgricultor() throws Exception {
        consultar("/api/v1/productos/mios", tokenMaria)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].tipo").value("Plátano"))
                .andExpect(jsonPath("$[0].cantidadKg").value(190.00));
        consultar("/api/v1/productos/mios", tokenPedro).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void misOfertas_noQuedaPublicaPorLaReglaDelDetalle() throws Exception {
        consultar("/api/v1/productos/mios", null).andExpect(status().isUnauthorized());
        consultar("/api/v1/productos/mios", tokenComprador).andExpect(status().isForbidden());
        consultar("/api/v1/productos/" + productoId, null).andExpect(status().isOk());
    }

    @Test
    void misOrdenes_comprador_veLasQueEmitioConElAgricultor() throws Exception {
        consultar("/api/v1/ordenes", tokenComprador)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].agricultor").value("María Gómez"))
                .andExpect(jsonPath("$[0].comprador").value("Supermercados del Valle S.A.S."))
                .andExpect(jsonPath("$[0].estado").value("CREADA"));
    }

    @Test
    void misOrdenes_agricultor_veLasQueLeLlegaron() throws Exception {
        consultar("/api/v1/ordenes", tokenMaria)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].comprador").value("Supermercados del Valle S.A.S."));
        consultar("/api/v1/ordenes", tokenPedro).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void misOrdenes_sinToken_devuelve401() throws Exception {
        consultar("/api/v1/ordenes", null).andExpect(status().isUnauthorized());
    }
}
