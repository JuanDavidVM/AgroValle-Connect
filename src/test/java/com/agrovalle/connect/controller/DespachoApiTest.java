package com.agrovalle.connect.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.agrovalle.connect.event.DespachoProgramadoEvent;
import com.agrovalle.connect.model.EstadoOrden;
import com.agrovalle.connect.repository.OrdenRepository;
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
import org.springframework.test.context.event.ApplicationEvents;
import org.springframework.test.context.event.RecordApplicationEvents;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

/**
 * HU-14: programacion de la ruta de despacho, con flete por estrategia y evento de Observer.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@RecordApplicationEvents
class DespachoApiTest {

    private static final String CLAVE = "Clave12345";
    private static final String RUTA = "/api/v1/despachos";

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;
    @Autowired
    private OrdenRepository ordenRepository;
    @Autowired
    private ApplicationEvents eventos;

    private String tokenMaria;
    private String tokenPedro;
    private String numeroOrden;

    @BeforeEach
    void ordenEmitida() throws Exception {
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
        String tokenComprador = tokenDe("compras@valle.com");

        Map<String, Object> finca = new HashMap<>();
        finca.put("nombreFinca", "La Esperanza");
        finca.put("municipio", "Dagua");
        finca.put("hectareas", 5);
        long fincaId = objectMapper.readTree(enviar("/api/v1/fincas", tokenMaria, finca)).get("id").asLong();

        Map<String, Object> oferta = new HashMap<>();
        oferta.put("fincaId", fincaId);
        oferta.put("tipo", "Plátano");
        oferta.put("categoria", "Frutas");
        oferta.put("cantidadKg", 500);
        oferta.put("precioUnitario", 2500);
        oferta.put("fechaCosecha", LocalDate.now().plusDays(2).toString());
        long productoId = objectMapper.readTree(enviar("/api/v1/productos", tokenMaria, oferta)).get("id").asLong();

        Map<String, Object> pedido = new HashMap<>();
        pedido.put("productoId", productoId);
        pedido.put("cantidadKg", 100);
        enviar("/api/v1/reservas", tokenComprador, pedido);
        enviar("/api/v1/carrito/items", tokenComprador, pedido);
        String emitidas = mockMvc.perform(post("/api/v1/ordenes")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenComprador))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        numeroOrden = objectMapper.readTree(emitidas).get(0).get("numeroOrden").asText();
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

    private void alistar() throws Exception {
        mockMvc.perform(patch("/api/v1/ordenes/" + numeroOrden + "/alistamiento")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenMaria))
                .andExpect(status().isOk());
    }

    private ResultActions programar(String token, String orden, LocalDate fecha) throws Exception {
        Map<String, Object> m = new HashMap<>();
        m.put("numeroOrden", orden);
        m.put("fechaDespacho", fecha.toString());
        m.put("municipioOrigen", "Dagua");
        m.put("direccionDestino", "Calle 10 # 5-20, Cali");
        var peticion = post(RUTA).contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(m));
        if (token != null) {
            peticion = peticion.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        }
        return mockMvc.perform(peticion);
    }

    @Test
    void programar_ordenAlistada_creaElDespachoConFleteDeCordilleraYPasaLaOrdenAEnDespacho() throws Exception {
        alistar();

        programar(tokenMaria, numeroOrden, LocalDate.now().plusDays(1))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.idDespacho").isNumber())
                .andExpect(jsonPath("$.estado").value("PROGRAMADO"))
                .andExpect(jsonPath("$.estadoOrden").value("EN_DESPACHO"))
                .andExpect(jsonPath("$.flete.zona").value("CORDILLERA"))
                .andExpect(jsonPath("$.flete.estrategia").value("TarifaCordillera"))
                .andExpect(jsonPath("$.flete.pesoKg").value(100.00))
                .andExpect(jsonPath("$.flete.valorCop").value(270000.00));

        assertEquals(EstadoOrden.EN_DESPACHO, ordenRepository.findByNumeroOrden(numeroOrden).orElseThrow().getEstado());
        assertEquals(1, eventos.stream(DespachoProgramadoEvent.class)
                .filter(e -> e.numeroOrden().equals(numeroOrden)).count());
    }

    @Test
    void programar_ordenSinAlistar_devuelve409() throws Exception {
        programar(tokenMaria, numeroOrden, LocalDate.now().plusDays(1)).andExpect(status().isConflict());
        assertEquals(0, eventos.stream(DespachoProgramadoEvent.class).count());
    }

    @Test
    void programar_dosVeces_devuelve409() throws Exception {
        alistar();
        programar(tokenMaria, numeroOrden, LocalDate.now().plusDays(1)).andExpect(status().isCreated());
        programar(tokenMaria, numeroOrden, LocalDate.now().plusDays(2)).andExpect(status().isConflict());
    }

    @Test
    void programar_fechaPasada_devuelve400() throws Exception {
        alistar();
        programar(tokenMaria, numeroOrden, LocalDate.now().minusDays(2)).andExpect(status().isBadRequest());
    }

    @Test
    void programar_ordenDeOtroAgricultor_devuelve403() throws Exception {
        alistar();
        programar(tokenPedro, numeroOrden, LocalDate.now().plusDays(1)).andExpect(status().isForbidden());
    }

    @Test
    void programar_ordenInexistente_devuelve404() throws Exception {
        programar(tokenMaria, "AV-00000000-XXXXXXXX", LocalDate.now().plusDays(1)).andExpect(status().isNotFound());
    }

    @Test
    void programar_sinToken_devuelve401() throws Exception {
        programar(null, numeroOrden, LocalDate.now().plusDays(1)).andExpect(status().isUnauthorized());
    }

    @Test
    void cotizar_esPublicaYCambiaDeEstrategiaSegunElMunicipio() throws Exception {
        mockMvc.perform(get(RUTA + "/cotizacion").param("municipio", "Palmira").param("kg", "100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.zona").value("METROPOLITANA"))
                .andExpect(jsonPath("$.valorCop").value(90000.00));
        mockMvc.perform(get(RUTA + "/cotizacion").param("municipio", "Tulua").param("kg", "100"))
                .andExpect(jsonPath("$.zona").value("REGIONAL"))
                .andExpect(jsonPath("$.estrategia").value("TarifaPorPesoRegional"))
                .andExpect(jsonPath("$.valorCop").value(168000.00));
    }

    @Test
    void cotizar_municipioFueraDelValle_devuelve400() throws Exception {
        mockMvc.perform(get(RUTA + "/cotizacion").param("municipio", "Medellín").param("kg", "100"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void cotizar_pesoFueraDeRango_devuelve400() throws Exception {
        mockMvc.perform(get(RUTA + "/cotizacion").param("municipio", "Cali").param("kg", "0"))
                .andExpect(status().isBadRequest());
    }
}
