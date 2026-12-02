package com.agrovalle.connect.service.impl;

import com.agrovalle.connect.dto.PrecioPromedioResponse;
import com.agrovalle.connect.dto.ResumenPreciosResponse;
import com.agrovalle.connect.exception.SolicitudInvalidaException;
import com.agrovalle.connect.model.DetalleOrden;
import com.agrovalle.connect.model.EstadoOferta;
import com.agrovalle.connect.model.Producto;
import com.agrovalle.connect.repository.DetalleOrdenRepository;
import com.agrovalle.connect.repository.ProductoRepository;
import com.agrovalle.connect.service.PrecioService;
import com.agrovalle.connect.util.TextoNormalizado;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PrecioServiceImpl implements PrecioService {

    /** Ventana maxima: 30 dias. Mas atras el promedio deja de describir el mercado actual. */
    public static final int VENTANA_MAXIMA_HORAS = 720;

    private static final String UNIDAD_KILOGRAMOS = "kg";
    private static final int DECIMALES_COP = 2;

    private final DetalleOrdenRepository detalleOrdenRepository;
    private final ProductoRepository productoRepository;

    public PrecioServiceImpl(DetalleOrdenRepository detalleOrdenRepository,
                             ProductoRepository productoRepository) {
        this.detalleOrdenRepository = detalleOrdenRepository;
        this.productoRepository = productoRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public PrecioPromedioResponse promedio(String producto, int ventanaHoras) {
        if (producto == null || producto.isBlank()) {
            throw new SolicitudInvalidaException("Indique el producto a consultar, por ejemplo ?producto=Cafe");
        }
        if (ventanaHoras < 1 || ventanaHoras > VENTANA_MAXIMA_HORAS) {
            throw new SolicitudInvalidaException(
                    "La ventana debe estar entre 1 y " + VENTANA_MAXIMA_HORAS + " horas");
        }
        String buscado = TextoNormalizado.de(producto);
        LocalDateTime desde = LocalDateTime.now().minusHours(ventanaHoras);

        List<BigDecimal> transacciones = detalleOrdenRepository.findEmitidosDesde(desde).stream()
                .filter(d -> coincide(d.getProducto().getNombre(), buscado))
                .map(DetalleOrden::getPrecioUnitario)
                .toList();
        List<BigDecimal> ofertas = productoRepository
                .findByEstadoOrderByFechaPublicacionDesc(EstadoOferta.ACTIVA).stream()
                .filter(p -> coincide(p.getNombre(), buscado))
                .map(Producto::getPrecioUnitario)
                .toList();

        return new PrecioPromedioResponse(producto.trim(), UNIDAD_KILOGRAMOS, ventanaHoras, desde,
                resumir(transacciones), resumir(ofertas));
    }

    /**
     * Un producto coincide si su nombre normalizado es el buscado o empieza por el como
     * palabra completa: "cafe" coincide con "cafe pergamino" pero no con "cafeina".
     */
    static boolean coincide(String nombre, String buscado) {
        String normalizado = TextoNormalizado.de(nombre);
        return normalizado.equals(buscado) || normalizado.startsWith(buscado + " ");
    }

    static ResumenPreciosResponse resumir(List<BigDecimal> precios) {
        if (precios.isEmpty()) {
            return new ResumenPreciosResponse(0, null, null, null);
        }
        BigDecimal suma = precios.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        // Se fija la escala en lugar de quitar ceros: Jackson serializa con toString()
        // y 100 sin escala saldria como 1E+2.
        BigDecimal promedio = suma.divide(BigDecimal.valueOf(precios.size()), DECIMALES_COP, RoundingMode.HALF_UP);
        BigDecimal minimo = precios.stream().min(BigDecimal::compareTo).orElseThrow();
        BigDecimal maximo = precios.stream().max(BigDecimal::compareTo).orElseThrow();
        return new ResumenPreciosResponse(precios.size(), promedio,
                minimo.setScale(DECIMALES_COP, RoundingMode.HALF_UP),
                maximo.setScale(DECIMALES_COP, RoundingMode.HALF_UP));
    }
}
