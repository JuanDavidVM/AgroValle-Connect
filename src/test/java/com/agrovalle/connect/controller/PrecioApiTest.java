package com.agrovalle.connect.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/**
 * HU-03: precio promedio regional. Recorre el ciclo real (publicar, reservar, carrito, orden)
 * para que las transacciones salgan de ordenes emitidas y no de datos sembrados a mano.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class PrecioApiTest {

    private static final String CLAVE = "Clave12345";
    private static final String RUTA = "/api/v1/precios/promedio";

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;
    @Autowired
    private JdbcTemplate jdbcTemplate;

    private String tokenAgricultor;
    private String tokenComprador;
    private long fincaId;

    @BeforeEach
    void datosDePrueba() throws Exception {
        Map<String, Object> agricultor = new HashMap<>();
        agricultor.put("nombreCompleto", "María Gómez");
        agricultor.put("documento", "1144123456");
        agricultor.put("correo", "maria@correo.com");
        agricultor.put("telefono", "3001234567");
        agricultor.put("municipio", "Caicedonia");
        agricultor.put("contrasena", CLAVE);
        enviar("/api/v1/agricultores", null, agricultor);

        Map<String, Object> comprador = new HashMap<>();
        comprador.put("razonSocial", "Tostadora del Valle S.A.S.");
        comprador.put("nit", "900123456-7");
        comprador.put("correo", "compras@tostadora.com");
        comprador.put("telefono", "3109876543");
        comprador.put("direccionComercial", "Calle 10 # 5-20");
        comprador.put("municipio", "Cali");
        comprador.put("contrasena", CLAVE);
        enviar("/api/v1/compradores", null, comprador);

        tokenAgricultor = tokenDe("maria@correo.com");
        tokenComprador = tokenDe("compras@tostadora.com");

        Map<String, Object> finca = new HashMap<>();
        finca.put("nombreFinca", "La Esperanza");
        finca.put("municipio", "Caicedonia");
        finca.put("hectareas", 4);
        fincaId = objectMapper.readTree(enviar("/api/v1/fincas", tokenAgricultor, finca)).get("id").asLong();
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

    private String tokenDe(String correo) throws Exception {
        Map<String, Object> m = new HashMap<>();
        m.put("correo", correo);
        m.put("contrasena", CLAVE);
        return objectMapper.readTree(enviar("/api/v1/auth/login", null, m)).get("token").asText();
    }

    private long publicar(String tipo, int precio) throws Exception {
        Map<String, Object> m = new HashMap<>();
        m.put("fincaId", fincaId);
        m.put("tipo", tipo);
        m.put("categoria", "Café");
        m.put("cantidadKg", 100);
        m.put("precioUnitario", precio);
        m.put("fechaCosecha", LocalDate.now().plusDays(3).toString());
        return objectMapper.readTree(enviar("/api/v1/productos", tokenAgricultor, m)).get("id").asLong();
    }

    private void comprar(long productoId, int kg) throws Exception {
        Map<String, Object> m = new HashMap<>();
        m.put("productoId", productoId);
        m.put("cantidadKg", kg);
        enviar("/api/v1/reservas", tokenComprador, m);
        enviar("/api/v1/carrito/items", tokenComprador, m);
        mockMvc.perform(post("/api/v1/ordenes").header(HttpHeaders.AUTHORIZATION, "Bearer " + tokenComprador))
                .andExpect(status().isCreated());
    }

    @Test
    void promedio_esPublicoYCombinaTransaccionesYOfertasActivas() throws Exception {
        long cafe = publicar("Café", 12000);
        publicar("Café pergamino", 13000);
        publicar("Plátano", 2500);
        comprar(cafe, 10);

        mockMvc.perform(get(RUTA).param("producto", "Cafe"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.producto").value("Cafe"))
                .andExpect(jsonPath("$.unidadMedida").value("kg"))
                .andExpect(jsonPath("$.ventanaHoras").value(24))
                .andExpect(jsonPath("$.transacciones.registros").value(1))
                .andExpect(jsonPath("$.transacciones.promedioCop").value(12000.00))
                .andExpect(jsonPath("$.ofertasActivas.registros").value(2))
                .andExpect(jsonPath("$.ofertasActivas.promedioCop").value(12500.00))
                .andExpect(jsonPath("$.ofertasActivas.minimoCop").value(12000.00))
                .andExpect(jsonPath("$.ofertasActivas.maximoCop").value(13000.00));
    }

    @Test
    void promedio_excluyeOrdenesFueraDeLaVentana() throws Exception {
        comprar(publicar("Café", 12000), 10);
        // La fecha de creacion no es actualizable por JPA: se envejece la orden directamente en la base.
        jdbcTemplate.update("update ordenes set fecha_creacion = ?", LocalDateTime.now().minusHours(30));

        mockMvc.perform(get(RUTA).param("producto", "café"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transacciones.registros").value(0));
        mockMvc.perform(get(RUTA).param("producto", "café").param("horas", "48"))
                .andExpect(jsonPath("$.transacciones.registros").value(1));
    }

    @Test
    void promedio_sinDatos_responde200ConCeroRegistros() throws Exception {
        mockMvc.perform(get(RUTA).param("producto", "Lulo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transacciones.registros").value(0))
                .andExpect(jsonPath("$.ofertasActivas.registros").value(0));
    }

    @Test
    void promedio_sinProducto_responde400() throws Exception {
        mockMvc.perform(get(RUTA)).andExpect(status().isBadRequest());
    }

    @Test
    void promedio_ventanaFueraDeRango_responde400() throws Exception {
        mockMvc.perform(get(RUTA).param("producto", "Cafe").param("horas", "0"))
                .andExpect(status().isBadRequest());
    }
}
