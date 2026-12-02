package com.agrovalle.connect.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.agrovalle.connect.dto.PrecioPromedioResponse;
import com.agrovalle.connect.dto.ResumenPreciosResponse;
import com.agrovalle.connect.exception.SolicitudInvalidaException;
import com.agrovalle.connect.model.DetalleOrden;
import com.agrovalle.connect.model.EstadoOferta;
import com.agrovalle.connect.model.Producto;
import com.agrovalle.connect.repository.DetalleOrdenRepository;
import com.agrovalle.connect.repository.ProductoRepository;
import com.agrovalle.connect.service.impl.PrecioServiceImpl;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/**
 * HU-03: calculo del precio promedio regional.
 */
@ExtendWith(MockitoExtension.class)
class PrecioServiceTest {

    @Mock
    private DetalleOrdenRepository detalleOrdenRepository;
    @Mock
    private ProductoRepository productoRepository;
    @InjectMocks
    private PrecioServiceImpl precioService;

    private static Producto producto(String nombre, String precio) {
        Producto p = new Producto();
        p.setNombre(nombre);
        p.setPrecioUnitario(new BigDecimal(precio));
        return p;
    }

    private static DetalleOrden linea(String nombre, String precio) {
        DetalleOrden d = new DetalleOrden();
        d.setProducto(producto(nombre, "1"));
        d.setPrecioUnitario(new BigDecimal(precio));
        return d;
    }

    @Test
    void promedio_calculaMediaMinimoYMaximoPorFuente() {
        when(detalleOrdenRepository.findEmitidosDesde(any())).thenReturn(List.of(
                linea("Café", "12000"), linea("Café pergamino", "12500"), linea("Plátano", "2500")));
        when(productoRepository.findByEstadoOrderByFechaPublicacionDesc(EstadoOferta.ACTIVA)).thenReturn(List.of(
                producto("café", "11000"), producto("CAFE", "12000"), producto("Cafeína", "90000")));

        PrecioPromedioResponse r = precioService.promedio("Cafe", 24);

        assertEquals("Cafe", r.producto());
        assertEquals("kg", r.unidadMedida());
        assertEquals(2, r.transacciones().registros());
        assertEquals(new BigDecimal("12250.00"), r.transacciones().promedioCop());
        assertEquals(2, r.ofertasActivas().registros());
        assertEquals(new BigDecimal("11500.00"), r.ofertasActivas().promedioCop());
        assertEquals(new BigDecimal("11000.00"), r.ofertasActivas().minimoCop());
        assertEquals(new BigDecimal("12000.00"), r.ofertasActivas().maximoCop());
    }

    @Test
    void promedio_redondeaAlCentavo() {
        when(detalleOrdenRepository.findEmitidosDesde(any())).thenReturn(List.of(
                linea("Mango", "1000"), linea("Mango", "1000"), linea("Mango", "1001")));
        when(productoRepository.findByEstadoOrderByFechaPublicacionDesc(EstadoOferta.ACTIVA)).thenReturn(List.of());

        assertEquals(new BigDecimal("1000.33"), precioService.promedio("mango", 24).transacciones().promedioCop());
    }

    @Test
    void promedio_sinDatos_respondeCeroRegistrosYValoresNulos() {
        when(detalleOrdenRepository.findEmitidosDesde(any())).thenReturn(List.of());
        when(productoRepository.findByEstadoOrderByFechaPublicacionDesc(EstadoOferta.ACTIVA)).thenReturn(List.of());

        ResumenPreciosResponse t = precioService.promedio("Lulo", 24).transacciones();

        assertEquals(0, t.registros());
        assertNull(t.promedioCop());
        assertNull(t.minimoCop());
        assertNull(t.maximoCop());
    }

    @Test
    void promedio_consultaDesdeElInicioDeLaVentana() {
        when(detalleOrdenRepository.findEmitidosDesde(any())).thenReturn(List.of());
        when(productoRepository.findByEstadoOrderByFechaPublicacionDesc(EstadoOferta.ACTIVA)).thenReturn(List.of());
        LocalDateTime antes = LocalDateTime.now().minusHours(48);

        PrecioPromedioResponse r = precioService.promedio("Cafe", 48);

        ArgumentCaptor<LocalDateTime> desde = ArgumentCaptor.forClass(LocalDateTime.class);
        verify(detalleOrdenRepository).findEmitidosDesde(desde.capture());
        assertFalse(desde.getValue().isBefore(antes));
        assertTrue(desde.getValue().isBefore(LocalDateTime.now().minusHours(47)));
        assertEquals(desde.getValue(), r.desde());
        assertEquals(48, r.ventanaHoras());
    }

    @Test
    void promedio_productoVacio_esSolicitudInvalida() {
        assertThrows(SolicitudInvalidaException.class, () -> precioService.promedio("  ", 24));
        assertThrows(SolicitudInvalidaException.class, () -> precioService.promedio(null, 24));
        verifyNoInteractions(detalleOrdenRepository, productoRepository);
    }

    @Test
    void promedio_ventanaFueraDeRango_esSolicitudInvalida() {
        assertThrows(SolicitudInvalidaException.class, () -> precioService.promedio("Cafe", 0));
        assertThrows(SolicitudInvalidaException.class,
                () -> precioService.promedio("Cafe", PrecioServiceImpl.VENTANA_MAXIMA_HORAS + 1));
        verifyNoInteractions(detalleOrdenRepository, productoRepository);
    }
}
